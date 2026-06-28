import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../context/useAuthStore';
import api from '../services/api';

export const Register: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const loginStore = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      // 1. Inscription de l'utilisateur
      console.log('Tentative d\'inscription...', { email, fullName, role });
      await api.post('/auth/register', {
        email,
        password,
        full_name: fullName,
        role,
      });
      console.log('Inscription réussie');

      // 2. Authentification automatique immédiate
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      const { access_token, user_id, role: userRole, full_name } = response.data;
      console.log('Login réussi', { user_id, userRole, full_name });

      loginStore(access_token, {
        id: user_id,
        email,
        full_name,
        role: userRole,
        is_active: true,
      });

      setSuccess('Inscription réussie ! Redirection vers la galerie...');
      
      // Redirection avec un petit délai pour s'assurer que l'état est mis à jour
      setTimeout(() => {
        navigate('/gallery');
      }, 1000);
    } catch (err: any) {
      console.error('Erreur d\'inscription:', err);
      setError(
        err.response?.data?.detail ||
        "Erreur lors de l'inscription. Veuillez vérifier vos informations."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '70vh',
        padding: '24px',
      }}
      className="animate-fade-in"
    >
      <div
        className="glass-panel"
        style={{
          padding: '48px',
          width: '100%',
          maxWidth: '520px',
          display: 'flex',
          flexDirection: 'column',
          gap: '28px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2 className="gradient-text" style={{ fontSize: '2.2rem', marginBottom: '12px' }}>
            Rejoignez Artisanat
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
            Créez un compte pour acheter ou vendre des œuvres uniques.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--status-danger)',
              color: 'var(--status-danger)',
              padding: '14px 16px',
              borderRadius: '12px',
              fontSize: '0.9rem',
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}
        {success && (
          <div
            style={{
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid var(--status-success)',
              color: 'var(--status-success)',
              padding: '14px 16px',
              borderRadius: '12px',
              fontSize: '0.9rem',
              fontWeight: 500,
            }}
          >
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Nom Complet</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Marie Martin"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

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
            <label className="form-label">
              Mot de Passe (min. 6 caractères)
            </label>
            <input
              type="password"
              required
              minLength={6}
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Rôle</label>
            <select
              className="form-input"
              style={{
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
              }}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="client">Client (Acheteur / Collectionneur)</option>
              <option value="artisan">Artiste / Artisan (Vendeur)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px 24px', fontSize: '1rem', marginTop: '8px' }}
          >
            {loading ? 'Inscription...' : "S'inscrire"}
          </button>
        </form>

        <div
          style={{
            textAlign: 'center',
            fontSize: '0.95rem',
            color: 'var(--text-secondary)',
            paddingTop: '8px',
          }}
        >
          Vous possédez déjà un compte ?{' '}
          <Link
            to="/login"
            style={{
              color: 'var(--accent-primary)',
              textDecoration: 'none',
              fontWeight: 600,
              transition: 'all 0.3s ease',
            }}
            onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
            onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
          >
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
};
