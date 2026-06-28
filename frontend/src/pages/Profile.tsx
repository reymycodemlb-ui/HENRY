import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../context/useAuthStore';
import api from '../services/api';

export const Profile: React.FC = () => {
  const { user, updateUser, isAuthenticated } = useAuthStore();

  // Basic User Form Info
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');

  // Email & Password Change
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Artisan Profile Form Info
  const [bio, setBio] = useState('');
  const [specialtiesText, setSpecialtiesText] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');

  // Profile Image Upload
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchArtisanProfile = async () => {
    try {
      const response = await api.get('/users/artisan/profile');
      const data = response.data;
      setBio(data.bio || '');
      setSpecialtiesText(data.specialties ? data.specialties.join(', ') : '');
      setLocation(data.location || '');
      setWebsite(data.website || '');
    } catch (error) {
      console.error("Impossible de récupérer le profil d'artisan", error);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');

      if (user.role === 'artisan') {
        fetchArtisanProfile();
      }
    }
  }, [isAuthenticated, user]);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedAvatarFile(e.target.files[0]);
    }
  };

  const handleUploadAvatar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAvatarFile) return;

    setUploadingAvatar(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const formData = new FormData();
    formData.append('file', selectedAvatarFile);

    try {
      const response = await api.post('/users/me/upload-avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Update user with new avatar URL from backend response
      updateUser(response.data);
      setSuccessMsg("Photo de profil téléversée avec succès !");
      setSelectedAvatarFile(null);
    } catch (error: any) {
      setErrorMsg(error.response?.data?.detail || "Erreur lors du téléversement de la photo.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const response = await api.post('/users/me/change-email', {
        new_email: newEmail,
        current_password: emailPassword,
      });

      updateUser({ ...user, email: response.data.email });
      setSuccessMsg('E-mail mis à jour avec succès !');
      setNewEmail('');
      setEmailPassword('');
      setShowEmailForm(false);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.response?.data?.detail || 'Erreur lors du changement d\'e-mail.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await api.post('/users/me/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });

      setSuccessMsg('Mot de passe mis à jour avec succès !');
      setCurrentPassword('');
      setNewPassword('');
      setShowPasswordForm(false);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.response?.data?.detail || 'Erreur lors du changement de mot de passe.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      // Mettre à jour les infos utilisateur de base
      const userRes = await api.put('/users/me', {
        full_name: fullName,
        phone: phone || undefined,
        address: address || undefined,
      });

      updateUser(userRes.data);

      // Si c'est un artisan, mettre à jour le profil d'artisan
      if (user?.role === 'artisan') {
        // Séparer les spécialités par virgule
        const specialties = specialtiesText
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        await api.put('/users/artisan/profile', {
          bio: bio || undefined,
          specialties,
          location: location || undefined,
          website: website || undefined,
        });
      }

      setSuccessMsg('Profil mis à jour avec succès !');
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.response?.data?.detail || 'Erreur de mise à jour.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Profil utilisateur</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>Veuillez vous connecter pour voir votre profil.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
      <h1 style={{ fontSize: '2rem' }}>Mon Profil</h1>

      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--status-success)', color: 'var(--status-success)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem' }}>
          ✓ {successMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-danger)', color: 'var(--status-danger)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem' }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* User details section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>Informations Personnelles</h3>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Nom Complet</label>
              <input
                type="text"
                required
                className="form-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Adresse E-mail</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="email"
                  disabled
                  className="form-input"
                  style={{ color: 'var(--text-muted)', cursor: 'not-allowed', flex: 1 }}
                  value={user?.email || ''}
                />
                <button
                  type="button"
                  onClick={() => setShowEmailForm(!showEmailForm)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                >
                  Modifier
                </button>
              </div>
            </div>
          </div>

          {/* Email Change Form */}
          {showEmailForm && (
            <div className="glass-panel" style={{ padding: '20px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid var(--accent-primary)' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '12px' }}>Changer d'adresse e-mail</h4>
              <form onSubmit={handleEmailChange} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Nouvelle adresse e-mail</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    placeholder="nouveau@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Mot de passe actuel (pour confirmation)</label>
                  <input
                    type="password"
                    required
                    className="form-input"
                    placeholder="••••••••"
                    value={emailPassword}
                    onChange={(e) => setEmailPassword(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '8px 16px' }}>
                    {loading ? 'Modification...' : 'Confirmer'}
                  </button>
                  <button type="button" onClick={() => setShowEmailForm(false)} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Password Change Form */}
          <div className="glass-panel" style={{ padding: '20px', background: 'rgba(243, 176, 90, 0.05)', border: '1px solid var(--accent-secondary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ fontSize: '1rem', margin: 0 }}>Mot de passe</h4>
              <button
                type="button"
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                {showPasswordForm ? 'Fermer' : 'Changer'}
              </button>
            </div>
            {showPasswordForm && (
              <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Mot de passe actuel</label>
                  <input
                    type="password"
                    required
                    className="form-input"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Nouveau mot de passe (min. 6 caractères)</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    className="form-input"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '8px 16px' }}>
                    {loading ? 'Modification...' : 'Confirmer'}
                  </button>
                  <button type="button" onClick={() => setShowPasswordForm(false)} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Téléphone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="+33 6 12 34 56 78"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          {/* Avatar Upload Section */}
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center', marginTop: '10px' }}>
            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Photo de Profil</label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleAvatarFileChange}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn btn-secondary"
                  disabled={uploadingAvatar}
                >
                  {uploadingAvatar ? 'Téléversement...' : 'Choisir une photo'}
                </button>
                {selectedAvatarFile && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {selectedAvatarFile.name}
                  </span>
                )}
                {selectedAvatarFile && (
                  <button
                    type="button"
                    onClick={handleUploadAvatar}
                    className="btn btn-primary"
                    disabled={uploadingAvatar}
                  >
                    Upload
                  </button>
                )}
              </div>
            </div>
            {user?.avatar_url && (
              <img
                src={user.avatar_url}
                alt="Profil"
                style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '50%', border: '2px solid var(--border-glass)' }}
              />
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Adresse de livraison par défaut</label>
            <textarea
              className="form-input"
              rows={2}
              placeholder="Votre adresse complète..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        </div>

        {/* Artisan profile section (only for artisans) */}
        {user?.role === 'artisan' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
            <h3 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>Profil d'Artiste</h3>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Biographie / Démarche Artistique</label>
              <textarea
                className="form-input"
                rows={4}
                placeholder="Présentez votre travail, votre histoire, vos inspirations..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
                <label className="form-label">Spécialités (séparées par des virgules)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Peinture à l'huile, Sculpture sur bois"
                  value={specialtiesText}
                  onChange={(e) => setSpecialtiesText(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
                <label className="form-label">Localisation / Atelier</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Paris, France"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Site Web / Réseaux sociaux</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://votre-galerie.fr"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
          </div>
        )}

        <button type="submit" disabled={loading} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '12px 30px', marginTop: '10px' }}>
          {loading ? 'Enregistrement...' : 'Sauvegarder les modifications'}
        </button>

      </form>
    </div>
  );
};
