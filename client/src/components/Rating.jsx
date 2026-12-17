import React from 'react';
import { Star } from 'lucide-react';

export default function Rating({ value = 0, count, size = 13, showValue = true }) {
  return (
    <span className="rating" title={`${value} out of 5 stars`}>
      <span className="rating-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} fill={n <= Math.round(value) ? '#ff9900' : 'none'} color={n <= Math.round(value) ? '#ff9900' : '#b8b8b8'} />
        ))}
      </span>
      {showValue && <span className="rating-value">{Number(value).toFixed(1)}</span>}
      {count !== undefined && <span className="rating-count">({Number(count).toLocaleString()})</span>}
    </span>
  );
}
