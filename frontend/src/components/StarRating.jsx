import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, totalReviews = null, interactive = false, onRate }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="inline-flex items-center gap-1">
      {stars.map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRate && onRate(star)}
            className={interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'}
          >
            <Star
              className={`h-4 w-4 ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-300'
              }`}
            />
          </button>
        );
      })}
      {totalReviews !== null && (
        <span className="ml-1 text-xs font-medium text-slate-600">
          {Number(rating || 0).toFixed(1)} ({totalReviews})
        </span>
      )}
    </div>
  );
}