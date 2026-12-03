import { useState } from 'react';
import { Star } from 'lucide-react';

export function StarRating({
  value,
  interactive = false,
  disabled = false,
  size = 18,
  onChange,
}) {
  const [hoverValue, setHoverValue] = useState(null);
  const displayValue = hoverValue ?? value;

  return (
    <div
      className="star-row"
      onMouseLeave={() => interactive && setHoverValue(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(displayValue);
        if (!interactive) {
          return (
            <Star
              key={star}
              size={size}
              fill={star <= value ? '#f59e0b' : 'none'}
              stroke={star <= value ? '#f59e0b' : '#cbd5e1'}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            className="star-btn"
            disabled={disabled}
            aria-label={`Rate ${star} out of 5`}
            onMouseEnter={() => setHoverValue(star)}
            onClick={() => onChange?.(star)}
          >
            <Star
              size={size}
              fill={filled ? '#f59e0b' : 'none'}
              stroke={filled ? '#f59e0b' : '#94a3b8'}
            />
          </button>
        );
      })}
    </div>
  );
}
