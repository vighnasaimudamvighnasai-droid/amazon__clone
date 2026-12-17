import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container empty-state page-empty">
      <Compass size={52} />
      <h1>We can't find that page</h1>
      <p>The link may be broken or the page may have moved.</p>
      <Link className="btn btn-orange btn-lg" to="/">Back to home</Link>
    </div>
  );
}
