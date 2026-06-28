import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../context/useAuthStore';
import api from '../services/api';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const loginStore = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Envoyer les données en JSON (format attendu par le backend)
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      const { access_token, user_id, role, full_name } = response.data;

      // Stocker dans Zustand
      loginStore(access_token, {
        id: user_id,
        email,
        full_name,
        role,
        is_active: true,
      });

      // Rediriger vers la galerie
      navigate('/gallery');
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
        "Une erreur s'est produite lors de la connexion. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh', padding: '24px' }} className="animate-fade-in">
      <div className="glass-panel" style={{ padding: '48px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 className="gradient-text" style={{ fontSize: '2.2rem', marginBottom: '12px' }}>Bon Retour</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>Connectez-vous pour accéder à votre galerie et vos messages.</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-danger)', color: 'var(--status-danger)', padding: '14px 16px', borderRadius: '12px', fontSize: '0.9rem', fontWeight: 500 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Adresse E-mail</label>
            <input
              type="email"
              required
              className="form-input"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Mot de Passe</label>
            <input
              type="password"
              required
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '14px 24px', fontSize: '1rem', marginTop: '8px' }}>
            {loading ? 'Connexion en cours...' : 'Se Connecter'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-secondary)', paddingTop: '8px' }}>
          Nouveau sur la plateforme ?{' '}
          <Link to="/register" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600, transition: 'all 0.3s ease' }} onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'} onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}>
            Créer un compte
          </Link>
        </div>
      </div>
    </div>
  );
};
