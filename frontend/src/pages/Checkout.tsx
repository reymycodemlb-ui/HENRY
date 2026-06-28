import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../context/useCartStore';
import { useAuthStore } from '../context/useAuthStore';
import api from '../services/api';

export const Checkout: React.FC = () => {
  const { items, totalPrice, clearCart, fetchCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [isAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.post('/orders/', {
        shipping_address: address,
        shipping_city: city,
        shipping_phone: phone,
        notes: notes || undefined,
      });

      // Vider le panier dans le store Zustand
      await clearCart();

      // Rediriger vers l'historique des commandes
      navigate('/orders');
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
        "Une erreur s'est produite lors de la validation. Veuillez vérifier vos informations."
      );
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Aucun article à commander</h2>
        <Link to="/gallery" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Retourner à la galerie
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="animate-fade-in">
      <h1 style={{ fontSize: '2rem' }}>Validation de Commande</h1>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-danger)', color: 'var(--status-danger)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        {/* Checkout Form */}
        <div style={{ flex: '1 1 500px' }}>
          <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.3rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>Coordonnées de Livraison</h3>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Adresse de livraison</label>
              <textarea
                required
                className="form-input"
                rows={3}
                placeholder="12 Ruelle des artistes..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Ville</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="Paris"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Numéro de téléphone</label>
              <input
                type="tel"
                required
                className="form-input"
                placeholder="+33 6 12 34 56 78"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Notes de livraison (facultatif)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Code porte, étage..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
              {loading ? 'Traitement en cours...' : 'Confirmer et Payer (Simulation)'}
            </button>
          </form>
        </div>

        {/* Order Summary Panel */}
        <div style={{ flex: '1 1 350px' }}>
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.3rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>Votre Panier</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '250px', overflowY: 'auto' }}>
              {items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <strong>{item.work.title}</strong>
                    <span style={{ color: 'var(--text-secondary)' }}>Qté: {item.quantity}</span>
                  </div>
                  <strong>{(item.work.price * item.quantity).toFixed(2)} CDF</strong>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 700 }}>
              <span>Total à régler</span>
              <span style={{ color: 'var(--accent-primary)' }}>{totalPrice.toFixed(2)} CDF</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
