import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronRight, SearchX } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { endpoints } from '../api/client';
import { useStore } from '../context/StoreContext';

const RATINGS = [4, 3, 2];

export default function Listing({ mode }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { categories } = useStore();
  const query = params.get('q') || '';
  const isSearch = mode === 'search';
  const categoryId = isSearch ? 'all' : (id || 'all');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('recommended');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);

  const category = categories.find((c) => c.id === categoryId);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    const request = isSearch ? endpoints.products({ search: query }) : endpoints.products({ category: categoryId });
    request.then(({ data }) => {
      if (!alive) return;
      setProducts(data.products || []);
      setLoading(false);
    }).catch((err) => {
      if (!alive) return;
      setError(err.message);
      setLoading(false);
    });
    return () => { alive = false; };
  }, [categoryId, isSearch, query]);

  useEffect(() => { setMinPrice(''); setMaxPrice(''); setRating(''); setDealsOnly(false); setInStockOnly(false); setSort('recommended'); }, [categoryId, query]);

  const filtered = useMemo(() => {
    let list = products.slice();
    if (minPrice !== '') list = list.filter((p) => p.price >= Number(minPrice));
    if (maxPrice !== '') list = list.filter((p) => p.price <= Number(maxPrice));
    if (rating) list = list.filter((p) => p.rating >= Number(rating));
    if (dealsOnly) list = list.filter((p) => p.discount > 0 || p.deal);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    switch (sort) {
      case 'price-low': list.sort((a, b) => a.price - b.price); break;
      case 'price-high': list.sort((a, b) => b.price - a.price); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      case 'discount': list.sort((a, b) => b.discount - a.discount); break;
      case 'newest': list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
      default: break;
    }
    return list;
  }, [products, minPrice, maxPrice, rating, dealsOnly, inStockOnly, sort]);

  const clearFilters = () => { setMinPrice(''); setMaxPrice(''); setRating(''); setDealsOnly(false); setInStockOnly(false); };
  const hasFilters = minPrice !== '' || maxPrice !== '' || rating || dealsOnly || inStockOnly;
  const title = isSearch ? `Results for “${query}”` : (category?.name || (categoryId === 'all' ? 'All Products' : 'Products'));
  const breadcrumb = isSearch ? 'Search' : (category?.name || 'All Products');

  const filterPanel = (
    <aside className={`filter-panel ${mobileFilters ? 'open' : ''}`}>
      <div className="filter-head">
        <h3><SlidersHorizontal size={17} /> Filters</h3>
        <div>
          {hasFilters && <button type="button" className="clear-filters" onClick={clearFilters}>Clear all</button>}
          <button type="button" className="filter-close" onClick={() => setMobileFilters(false)} aria-label="Close filters"><X size={18} /></button>
        </div>
      </div>

      <div className="filter-group">
        <h4>Category</h4>
        <Link className={`filter-cat ${categoryId === 'all' ? 'active' : ''}`} to="/category/all">All products <ChevronRight size={13} /></Link>
        {categories.map((c) => (
          <Link key={c.id} className={`filter-cat ${c.id === categoryId ? 'active' : ''}`} to={`/category/${c.id}`}>
            <span>{c.icon}</span> {c.name} <ChevronRight size={13} />
          </Link>
        ))}
      </div>

      <div className="filter-group">
        <h4>Price range</h4>
        <div className="price-inputs">
          <input type="number" min="0" placeholder="Min ₹" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} aria-label="Minimum price" />
          <span>—</span>
          <input type="number" min="0" placeholder="Max ₹" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Maximum price" />
        </div>
        <div className="quick-prices">
          {[['Under ₹500', '', '500'], ['₹500 – ₹5,000', '500', '5000'], ['₹5,000 – ₹20,000', '5000', '20000'], ['Over ₹20,000', '20000', '']].map(([label, lo, hi]) => (
            <button key={label} type="button" className={minPrice === lo && maxPrice === hi ? 'active' : ''} onClick={() => { setMinPrice(lo); setMaxPrice(hi); }}>{label}</button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Customer rating</h4>
        {RATINGS.map((r) => (
          <label key={r} className="check-row">
            <input type="radio" name="rating" checked={rating === String(r)} onChange={() => setRating(String(r))} />
            <span className="stars">{'★'.repeat(r)}{'☆'.repeat(5 - r)}</span> {r}★ & above
          </label>
        ))}
        {rating && <button type="button" className="mini-clear" onClick={() => setRating('')}>Any rating</button>}
      </div>

      <div className="filter-group">
        <h4>More options</h4>
        <label className="check-row"><input type="checkbox" checked={dealsOnly} onChange={(e) => setDealsOnly(e.target.checked)} /> Discounted deals only</label>
        <label className="check-row"><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /> In stock only</label>
      </div>

      <button type="button" className="btn btn-primary full" onClick={() => setMobileFilters(false)}>Show {filtered.length} results</button>
    </aside>
  );

  return (
    <div className="listing-page container">
      <nav className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13} /> <span>{breadcrumb}</span></nav>

      <header className="listing-header" style={category?.color ? { background: category.color } : undefined}>
        <div>
          <span className="listing-emoji">{category?.icon || (isSearch ? '🔍' : '🛍️')}</span>
          <div><h1>{title}</h1><p>{isSearch ? `${filtered.length} products match your search` : (category?.description || 'Browse our complete collection of quality products.')}</p></div>
        </div>
        {!isSearch && categoryId === 'all' && <span className="listing-pill">{products.length} products</span>}
      </header>

      <div className="listing-layout">
        {filterPanel}
        <div className="listing-results">
          <div className="results-toolbar">
            <span><strong>{filtered.length}</strong> result{filtered.length !== 1 ? 's' : ''} found</span>
            <div className="toolbar-right">
              <button type="button" className="mobile-filter-btn" onClick={() => setMobileFilters(true)}><SlidersHorizontal size={16} /> Filters {hasFilters && '•'}</button>
              <label>Sort by:
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="recommended">Recommended</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                  <option value="discount">Biggest Discount</option>
                  <option value="newest">Newest First</option>
                </select>
              </label>
            </div>
          </div>

          {hasFilters && <div className="active-filters">
            {minPrice !== '' && <span>Min ₹{minPrice} <button type="button" onClick={() => setMinPrice('')}>×</button></span>}
            {maxPrice !== '' && <span>Max ₹{maxPrice} <button type="button" onClick={() => setMaxPrice('')}>×</button></span>}
            {rating && <span>{rating}★+ <button type="button" onClick={() => setRating('')}>×</button></span>}
            {dealsOnly && <span>Deals <button type="button" onClick={() => setDealsOnly(false)}>×</button></span>}
            {inStockOnly && <span>In stock <button type="button" onClick={() => setInStockOnly(false)}>×</button></span>}
          </div>}

          {loading && <div className="grid-loading"><div /><div /><div /><div /><div /><div /></div>}
          {!loading && error && <div className="empty-state"><SearchX size={40} /><h3>Couldn't load products</h3><p>{error}</p></div>}
          {!loading && !error && filtered.length === 0 && (
            <div className="empty-state">
              <SearchX size={44} />
              <h3>No products found</h3>
              <p>{hasFilters ? 'Try removing some filters to see more results.' : 'Try a different search term or browse a category.'}</p>
              <div className="empty-actions">
                {hasFilters && <button type="button" className="btn btn-outline" onClick={clearFilters}>Clear filters</button>}
                <Link className="btn btn-primary" to="/category/all">Browse all products</Link>
              </div>
            </div>
          )}
          {!loading && !error && filtered.length > 0 && (
            <div className="product-grid">
              {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
