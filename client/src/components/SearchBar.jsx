import React, { useEffect, useRef, useState } from 'react';
import { Search, X, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { endpoints } from '../api/client';

export default function SearchBar({ compact = false }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDown = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await endpoints.products({ search: q });
        setSuggestions((data.products || []).slice(0, 6));
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const submit = (event) => {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className={`searchbar ${compact ? 'searchbar-compact' : ''}`} ref={boxRef}>
      <form className="searchbar-form" onSubmit={submit}>
        <button type="button" className="searchbar-category" onClick={() => navigate('/category/all')} aria-label="Browse all categories">
          All <span className="caret">▾</span>
        </button>
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
          placeholder="Search for products, brands and more"
          aria-label="Search products"
          autoComplete="off"
        />
        {query && <button type="button" className="searchbar-clear" onClick={() => { setQuery(''); setSuggestions([]); }} aria-label="Clear search"><X size={16} /></button>}
        <button type="submit" className="searchbar-submit" aria-label="Search"><Search size={21} /></button>
      </form>
      {open && query.trim().length >= 2 && (
        <div className="suggestions">
          <div className="suggestions-head">
            <TrendingUp size={14} /> Suggestions for “{query.trim()}”
          </div>
          {loading && <div className="suggestion-empty">Searching…</div>}
          {!loading && suggestions.length === 0 && <div className="suggestion-empty">No matches. Press Enter to search all products.</div>}
          {!loading && suggestions.map((product) => (
            <button
              key={product.id}
              type="button"
              className="suggestion"
              onClick={() => { setOpen(false); navigate(`/product/${product.id}`); }}
            >
              <img src={product.image} alt="" />
              <span className="suggestion-text">
                <strong>{product.name}</strong>
                <small>{product.category} · ₹{product.price.toLocaleString('en-IN')}</small>
              </span>
            </button>
          ))}
          <button type="button" className="suggestion-all" onClick={() => { setOpen(false); navigate(`/search?q=${encodeURIComponent(query.trim())}`); }}>
            See all results for “{query.trim()}” →
          </button>
        </div>
      )}
    </div>
  );
}
