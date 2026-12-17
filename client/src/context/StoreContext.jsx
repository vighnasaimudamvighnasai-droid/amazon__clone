import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api, { endpoints, setAuthToken } from '../api/client';

const StoreContext = createContext(null);

const KEYS = { token: 'sz_token', cart: 'sz_cart', wishlist: 'sz_wishlist' };
const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(KEYS.token));
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState(() => read(KEYS.cart, []));
  const [wishlist, setWishlist] = useState(() => read(KEYS.wishlist, []));
  const [categories, setCategories] = useState([]);
  const [toasts, setToasts] = useState([]);
  const hydrated = useRef(false);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3800);
  }, []);

  const dismissToast = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  /* Load session, cart and wishlist on first render */
  useEffect(() => {
    let alive = true;
    const boot = async () => {
      try {
        const catResponse = await endpoints.categories();
        if (alive) setCategories(catResponse.data.categories || []);
      } catch {
        /* handled when a page needs categories */
      }

      if (token) {
        try {
          setAuthToken(token);
          const { data } = await endpoints.me();
          if (!alive) return;
          setUser(data.user);
          try {
            const [remoteCart, remoteWishlist] = await Promise.all([endpoints.cart(), endpoints.wishlist()]);
            if (!alive) return;
            if (remoteCart.data.items?.length) {
              setCart(remoteCart.data.items);
              write(KEYS.cart, remoteCart.data.items);
            } else if (read(KEYS.cart, []).length) {
              endpoints.saveCart(read(KEYS.cart, [])).catch(() => {});
            }
            if (remoteWishlist.data.ids?.length) {
              setWishlist(remoteWishlist.data.ids);
              write(KEYS.wishlist, remoteWishlist.data.ids);
            } else if (read(KEYS.wishlist, []).length) {
              endpoints.saveWishlist(read(KEYS.wishlist, [])).catch(() => {});
            }
          } catch {
            /* cart endpoints are optional for public browsing */
          }
        } catch {
          if (alive) {
            localStorage.removeItem(KEYS.token);
            setToken(null);
            setUser(null);
            setAuthToken(null);
          }
        }
      }
      if (alive) {
        hydrated.current = true;
        setReady(true);
      }
    };
    boot();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Persist cart locally (and remotely for signed-in users) */
  useEffect(() => {
    write(KEYS.cart, cart);
    if (hydrated.current && user) endpoints.saveCart(cart).catch(() => {});
  }, [cart, user]);

  useEffect(() => {
    write(KEYS.wishlist, wishlist);
    if (hydrated.current && user) endpoints.saveWishlist(wishlist).catch(() => {});
  }, [wishlist, user]);

  /* Expired session -> sign out gracefully */
  useEffect(() => {
    const handler = (event) => {
      notify(event.detail || 'Please sign in again.', 'error');
      setUser(null);
      setToken(null);
      localStorage.removeItem(KEYS.token);
      setAuthToken(null);
    };
    window.addEventListener('shopzone:unauthorized', handler);
    return () => window.removeEventListener('shopzone:unauthorized', handler);
  }, [notify]);

  const finishAuth = useCallback(async (data) => {
    setAuthToken(data.token);
    localStorage.setItem(KEYS.token, data.token);
    setToken(data.token);
    setUser(data.user);
    try {
      const [remoteCart, remoteWishlist] = await Promise.all([endpoints.cart(), endpoints.wishlist()]);
      const mergedCart = remoteCart.data.items?.length ? remoteCart.data.items : cart;
      const mergedWishlist = remoteWishlist.data.ids?.length ? remoteWishlist.data.ids : wishlist;
      setCart(mergedCart);
      setWishlist(mergedWishlist);
      write(KEYS.cart, mergedCart);
      write(KEYS.wishlist, mergedWishlist);
    } catch {
      /* local cart remains available */
    }
    return data.user;
  }, [cart, wishlist]);

  const login = useCallback(async (credentials) => {
    const { data } = await endpoints.login(credentials);
    return finishAuth(data);
  }, [finishAuth]);

  const register = useCallback(async (details) => {
    const { data } = await endpoints.register(details);
    return finishAuth(data);
  }, [finishAuth]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(KEYS.token);
    setAuthToken(null);
    notify('You have been signed out.');
  }, [notify]);

  const refreshUser = useCallback(async () => {
    if (!token) return null;
    const { data } = await endpoints.me();
    setUser(data.user);
    return data.user;
  }, [token]);

  const addToCart = useCallback((product, qty = 1) => {
    if (!product) return;
    if (product.stock <= 0) {
      notify('Sorry, this product is out of stock.', 'error');
      return;
    }
    const max = Math.min(product.stock, 10);
    const found = cart.find((i) => i.productId === product.id);
    if (found && found.qty + qty > max) {
      notify('Maximum available quantity reached.', 'error');
      return;
    }
    setCart((items) => {
      const existing = items.find((i) => i.productId === product.id);
      if (existing) {
        return items.map((i) => (i.productId === product.id ? { ...i, qty: Math.min(i.qty + qty, max), stock: product.stock } : i));
      }
      return [...items, {
        productId: product.id,
        qty: Math.min(qty, max),
        name: product.name,
        image: product.image,
        price: product.price,
        mrp: product.mrp,
        stock: product.stock
      }];
    });
    notify(`“${product.name.slice(0, 34)}${product.name.length > 34 ? '…' : ''}” added to cart.`);
  }, [cart, notify]);

  const updateQty = useCallback((productId, qty) => {
    setCart((items) => items.map((item) => {
      if (item.productId !== productId) return item;
      const max = Math.max(1, Math.min(item.stock ?? 10, 10));
      return { ...item, qty: Math.max(1, Math.min(Number(qty) || 1, max)) };
    }));
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((items) => items.filter((item) => item.productId !== productId));
    notify('Item removed from cart.');
  }, [notify]);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((product) => {
    if (!product) return;
    const id = typeof product === 'string' ? product : product.id;
    const has = wishlist.includes(id);
    setWishlist((ids) => (has ? ids.filter((x) => x !== id) : [...ids, id]));
    notify(has ? 'Removed from your wishlist.' : 'Added to your wishlist.');
  }, [wishlist, notify]);

  const isWishlisted = useCallback((id) => wishlist.includes(id), [wishlist]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartMrp = cart.reduce((sum, item) => sum + (item.mrp || item.price) * item.qty, 0);

  const value = {
    user, token, ready, categories, cart, wishlist, toasts, cartCount, cartSubtotal, cartMrp,
    notify, dismissToast, login, register, logout, refreshUser,
    addToCart, updateQty, removeFromCart, clearCart, toggleWishlist, isWishlisted,
    setCategories
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider');
  return context;
}

export { api, endpoints };
