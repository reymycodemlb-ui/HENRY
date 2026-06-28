import React from 'react';
import { Link } from 'react-router-dom';

export interface Work {
  id: number;
  title: string;
  price: number;
  images: string[];
  stock: number;
  average_rating: number | null;
  review_count: number;
  artisan?: {
    id: number;
    full_name: string;
  };
  category?: {
    id: number;
    name: string;
  };
}

interface WorkCardProps {
  work: Work;
}

export const WorkCard: React.FC<WorkCardProps> = ({ work }) => {
  const mainImage =
    work.images && work.images.length > 0
      ? work.images[0]
      : null;

  return (
    <div
      className="glass-panel glass-panel-hover card-3d animate-fade-in"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          paddingBottom: '80%',
          overflow: 'hidden',
        }}
      >
        {mainImage ? (
          <img
            src={mainImage}
            alt={work.title}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.5s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          />
        ) : (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--bg-secondary)',
              color: 'var(--text-muted)',
              fontSize: '0.9rem',
            }}
          >
            Pas d'image
          </div>
        )}
        {work.stock === 0 && (
          <div
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              background: 'var(--status-danger)',
              color: '#fff',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            Vendu
          </div>
        )}
        {work.category && (
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              background: 'rgba(7, 7, 10, 0.7)',
              backdropFilter: 'blur(4px)',
              color: 'var(--accent-secondary)',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              fontWeight: 500,
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            {work.category.name}
          </div>
        )}
      </div>

      <div
        style={{
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          justifyContent: 'space-between',
        }}
      >
        <div>
          <h3
            style={{
              fontSize: '1.15rem',
              marginBottom: '4px',
              color: 'var(--text-primary)',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            {work.title}
          </h3>
          {work.artisan && (
            <p
              style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                marginBottom: '12px',
              }}
            >
              Par{' '}
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                {work.artisan.full_name}
              </span>
            </p>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 'auto',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '1.2rem',
                fontWeight: 700,
                color: 'var(--accent-primary)',
              }}
            >
              {work.price.toFixed(2)} CDF
            </span>
          </div>
          <Link
            to={`/works/${work.id}`}
            className="btn btn-primary"
            style={{ padding: '8px 12px', fontSize: '0.85rem', borderRadius: '6px' }}
          >
            Découvrir
          </Link>
        </div>
      </div>
    </div>
  );
};
