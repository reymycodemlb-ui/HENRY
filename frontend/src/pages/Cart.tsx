import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../context/useCartStore';
import type { CartItem } from '../context/useCartStore';
import { useAuthStore } from '../context/useAuthStore';

export const Cart: React.FC = () => {
  const { items, totalPrice, fetchCart, updateQuantity, removeFromCart, clearCart, loading } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated]);

  const handleIncrease = async (item: CartItem) => {
    if (item.quantity < item.work.stock) {
      await updateQuantity(item.id, item.quantity + 1);
    }
  };

  const handleDecrease = async (item: CartItem) => {
    if (item.quantity > 1) {
      await updateQuantity(item.id, item.quantity - 1);
    } else {
      await removeFromCart(item.id);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Panier d'achat</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>Veuillez vous connecter pour voir votre panier.</p>
        <Link to="/login" className="btn btn-primary">Se Connecter</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="animate-fade-in">
      <h1 style={{ fontSize: '2rem' }}>Mon Panier</h1>

      {loading && items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Mise à jour du panier...</div>
      ) : items.length > 0 ? (
        <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
          {/* Item List */}
          <div style={{ flex: '1 1 600px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {items.map((item) => (
              <div key={item.id} className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                {item.work.images?.[0] ? (
                  <img
                    src={item.work.images[0]}
                    alt={item.work.title}
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                ) : (
                  <div style={{ width: '80px', height: '80px', background: 'var(--bg-secondary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                    Pas d'image
                  </div>
                )}
                <div style={{ flexGrow: 1, minWidth: '150px' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{item.work.title}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Prix unitaire : {item.work.price.toFixed(2)} CDF
                  </span>
                </div>

                {/* Quantity adjuster */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button onClick={() => handleDecrease(item)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.9rem' }}>
                    -
                  </button>
                  <span style={{ fontWeight: 600, fontSize: '1rem' }}>{item.quantity}</span>
                  <button
                    onClick={() => handleIncrease(item)}
                    disabled={item.quantity >= item.work.stock}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.9rem', cursor: item.quantity >= item.work.stock ? 'not-allowed' : 'pointer' }}
                  >
                    +
                  </button>
                </div>

                <div style={{ minWidth: '100px', textAlign: 'right' }}>
                  <strong style={{ color: 'var(--accent-primary)', fontSize: '1.1rem' }}>
                    {(item.work.price * item.quantity).toFixed(2)} CDF
                  </strong>
                </div>

                <button onClick={() => removeFromCart(item.id)} className="btn" style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>
                  🗑️
                </button>
              </div>
            ))}

            <button onClick={clearCart} className="btn" style={{ alignSelf: 'flex-start', background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-glass)', fontSize: '0.85rem' }}>
              Vider le panier
            </button>
          </div>

          {/* Cart Summary */}
          <div className="glass-panel" style={{ padding: '24px', width: '350px', flexShrink: 0, height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.3rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>Résumé</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Sous-total</span>
              <span>{totalPrice.toFixed(2)} CDF</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Livraison</span>
              <span style={{ color: 'var(--status-success)', fontWeight: 600 }}>Offerte</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 700, borderTop: '1px solid var(--border-glass)', paddingTop: '12px' }}>
              <span>Total</span>
              <span style={{ color: 'var(--accent-primary)' }}>{totalPrice.toFixed(2)} CDF</span>
            </div>

            <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', padding: '12px', textAlign: 'center', marginTop: '10px' }}>
              Valider la commande
            </Link>

            <Link to="/gallery" style={{ textAlign: 'center', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.85rem' }}>
              ← Continuer mes achats
            </Link>
          </div>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
          <span style={{ fontSize: '3rem' }}>🛒</span>
          <h2>Votre panier est vide</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
            Découvrez nos œuvres uniques et ajoutez-les à votre panier pour passer commande.
          </p>
          <Link to="/gallery" className="btn btn-primary" style={{ marginTop: '10px' }}>
            Visiter la Galerie
          </Link>
        </div>
      )}
    </div>
  );
};
