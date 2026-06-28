import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../context/useAuthStore';
import { useCartStore } from '../context/useCartStore';
import api from '../services/api';

export const Layout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAuthenticated, logout, fetchUser } = useAuthStore();
  const { itemCount, fetchCart } = useCartStore();
  const [unreadMessages, setUnreadMessages] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      fetchUser();
      fetchCart();

      const getUnread = async () => {
        try {
          const res = await api.get('/messages/unread-count');
          setUnreadMessages(res.data.count);
        } catch (e) {
          console.error(e);
        }
      };
      getUnread();
      const interval = setInterval(getUnread, 8000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      {/* En-tête de navigation */}
      <header
        className="glass-panel"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          borderRadius: '0 0 16px 16px',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          padding: '0 24px',
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(7, 7, 10, 0.85)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <Link
            to="/"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span
              style={{
                fontSize: '1.6rem',
                fontWeight: 800,
                fontFamily: 'var(--font-title)',
              }}
              className="gradient-text"
            >
              Artisanat.
            </span>
          </Link>

          <nav style={{ display: 'flex', gap: '20px' }}>
            <Link
              to="/gallery"
              style={{
                color:
                  location.pathname === '/gallery'
                    ? 'var(--accent-primary)'
                    : 'var(--text-secondary)',
                textDecoration: 'none',
                fontSize: '0.95rem',
                fontWeight: 500,
                transition: 'var(--transition-smooth)',
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.color = 'var(--text-primary)')
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.color =
                  location.pathname === '/gallery'
                    ? 'var(--accent-primary)'
                    : 'var(--text-secondary)')
              }
            >
              Galerie
            </Link>
            <Link
              to="/artisans"
              style={{
                color:
                  location.pathname === '/artisans'
                    ? 'var(--accent-primary)'
                    : 'var(--text-secondary)',
                textDecoration: 'none',
                fontSize: '0.95rem',
                fontWeight: 500,
                transition: 'var(--transition-smooth)',
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.color = 'var(--text-primary)')
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.color =
                  location.pathname === '/artisans'
                    ? 'var(--accent-primary)'
                    : 'var(--text-secondary)')
              }
            >
              Artistes
            </Link>
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {isAuthenticated ? (
            <>
              {/* Messagerie */}
              <Link
                to="/messages"
                style={{
                  position: 'relative',
                  color: 'var(--text-primary)',
                  textDecoration: 'none',
                  fontSize: '1.25rem',
                }}
              >
                💬
                {unreadMessages > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-8px',
                      background: 'var(--accent-primary)',
                      color: 'white',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      borderRadius: '50%',
                      padding: '2px 6px',
                      lineHeight: 1,
                    }}
                  >
                    {unreadMessages}
                  </span>
                )}
              </Link>

              {/* Panier */}
              <Link
                to="/cart"
                style={{
                  position: 'relative',
                  color: 'var(--text-primary)',
                  textDecoration: 'none',
                  fontSize: '1.25rem',
                }}
              >
                🛒
                {itemCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-8px',
                      background: 'var(--accent-secondary)',
                      color: '#000',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      borderRadius: '50%',
                      padding: '2px 6px',
                      lineHeight: 1,
                    }}
                  >
                    {itemCount}
                  </span>
                )}
              </Link>

              {/* Menu Profil */}
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '16px' }}
              >
                <Link
                  to="/profile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    textDecoration: 'none',
                  }}
                >
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user?.full_name}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid var(--border-glass)',
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: 'var(--bg-secondary)',
                      border: '2px solid var(--border-glass)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)',
                      fontSize: '0.8rem',
                      fontWeight: 600
                    }}>
                      {user?.full_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      lineHeight: 1.2,
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {user?.full_name}
                    </span>
                    <span
                      style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}
                    >
                      {user?.role === 'artisan'
                        ? 'Artiste'
                        : user?.role === 'admin'
                        ? 'Administrateur'
                        : 'Client'}
                    </span>
                  </div>
                </Link>

                {user?.role === 'artisan' && (
                  <Link
                    to="/dashboard"
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  >
                    Atelier
                  </Link>
                )}

                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="btn btn-accent"
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  >
                    Admin
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="btn btn-danger"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  Quitter
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login" className="btn btn-secondary">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary">
                S'inscrire
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Zone de contenu principal */}
      <main
        style={{
          flexGrow: 1,
          padding: '40px 24px',
          maxWidth: '1200px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        {children}
      </main>

      {/* Pied de page */}
      <footer
        className="glass-panel"
        style={{
          marginTop: 'auto',
          borderRadius: '16px 16px 0 0',
          borderBottom: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          padding: '24px',
          background: 'rgba(15, 15, 21, 0.9)',
          textAlign: 'center',
        }}
      >
        <p
          style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}
          className="gradient-text"
        >
          Marché Digital des Œuvres Artistiques
        </p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          © {new Date().getFullYear()} Artisanat. Tous droits réservés.
        </p>
      </footer>
    </div>
  );
};
