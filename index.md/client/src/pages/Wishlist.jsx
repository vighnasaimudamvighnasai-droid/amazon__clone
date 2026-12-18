import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function Wishlist() {
  const { wishlist, user, ready } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    // Signed-in users' wishlists are already loaded into context; fetch all
    // products to resolve IDs into rich cards (guest wishlist works too).
    endpoints.products({}).then(({ data }) => {
      if (!alive) return;
      setProducts((data.products || []).filter((p) => wishlist.includes(p.id)));
      setLoading(false);
    }).catch(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [wishlist, user, ready]);

  return (
    <div className="container wishlist-page">
      <div className="page-title-row"><h1><Heart size={26} fill="#ff4d6d" color="#ff4d6d" /> Your Wishlist</h1><span>{products.length} saved item{products.length !== 1 ? 's' : ''}</span></div>
      {!user && <div className="info-banner">💡 You're browsing as a guest. Sign in to sync your wishlist across devices. <Link to="/login">Sign in</Link></div>}
      {loading ? <div className="grid-loading"><div /><div /><div /><div /></div> : products.length === 0 ? (
        <div className="empty-state"><Heart size={46} /><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it for later.</p><Link className="btn btn-orange" to="/category/all">Discover products <ShoppingBag size={15} /></Link></div>
      ) : <div className="product-grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </div>
  );
}
