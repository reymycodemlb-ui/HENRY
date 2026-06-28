import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../context/useAuthStore';
import api from '../services/api';

interface Category {
  id: number;
  name: string;
}

interface Work {
  id: number;
  title: string;
  price: number;
  stock: number;
  images: string[];
  views_count: number;
  category?: { name: string };
}

export const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [works, setWorks] = useState<Work[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Stats
  const [revenue, setRevenue] = useState(0);
  const [itemsSold, setItemsSold] = useState(0);

  // New Work Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('1');
  const [materials, setMaterials] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [weight, setWeight] = useState('');
  const [description, setDescription] = useState('');

  // Image Upload
  const [uploadWorkId, setUploadWorkId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Charger les œuvres de cet artisan
      const worksRes = await api.get(`/works/?artisan_id=${user?.id}`);
      setWorks(worksRes.data);

      // 2. Charger les catégories
      const catRes = await api.get('/categories/');
      setCategories(catRes.data);

      // 3. Charger les ventes pour calculer les statistiques
      const salesRes = await api.get('/orders/received');
      const salesData = salesRes.data;

      const totalRevenue = salesData.reduce((acc: number, item: any) => {
        // Uniquement les commandes confirmées, expédiées ou livrées comptent dans le chiffre d'affaires
        if (item.order?.status !== 'cancelled' && item.order?.status !== 'pending') {
          return acc + item.total_price;
        }
        return acc;
      }, 0);

      const totalSold = salesData.reduce((acc: number, item: any) => {
        if (item.order?.status !== 'cancelled') {
          return acc + item.quantity;
        }
        return acc;
      }, 0);

      setRevenue(totalRevenue);
      setItemsSold(totalSold);
    } catch (error) {
      console.error("Erreur de chargement du tableau de bord", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleAddWork = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await api.post('/works/', {
        title,
        category_id: categoryId ? parseInt(categoryId) : undefined,
        price: parseFloat(price),
        stock: parseInt(stock),
        materials: materials || undefined,
        dimensions: dimensions || undefined,
        weight: weight ? parseFloat(weight) : undefined,
        description: description || undefined,
        images: []
      });

      setSuccessMsg("L'œuvre a été ajoutée avec succès ! Vous pouvez maintenant y associer une image.");
      setUploadWorkId(response.data.id); // Activer la zone d'upload d'image

      // Reset form fields
      setTitle('');
      setCategoryId('');
      setPrice('');
      setStock('1');
      setMaterials('');
      setDimensions('');
      setWeight('');
      setDescription('');
      setShowAddForm(false);

      // Refresh list
      fetchData();
    } catch (error: any) {
      setErrorMsg(error.response?.data?.detail || "Erreur de création de l'œuvre.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !uploadWorkId) return;

    setUploading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      await api.post(`/works/${uploadWorkId}/upload-image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setSuccessMsg("Image téléversée avec succès ! L'œuvre est maintenant complète.");
      setSelectedFile(null);
      setUploadWorkId(null);
      fetchData();
    } catch (error: any) {
      setErrorMsg(error.response?.data?.detail || "Erreur d'envoi du fichier.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteWork = async (workId: number) => {
    if (window.confirm("Êtes-vous sûr de vouloir retirer cette œuvre de la galerie ?")) {
      try {
        await api.delete(`/works/${workId}`);
        setSuccessMsg("L'œuvre a été retirée.");
        fetchData();
      } catch (error) {
        alert("Erreur de suppression");
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>{user?.role === 'admin' ? 'Tableau de Bord Admin' : "Mon Atelier d'Artiste"}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{user?.role === 'admin' ? 'Gestion globale de la plateforme' : 'Gérez vos créations et suivez vos ventes.'}</p>
        </div>
        {user?.role === 'artisan' && (
          <button onClick={() => { setShowAddForm(!showAddForm); setUploadWorkId(null); }} className="btn btn-primary">
            {showAddForm ? 'Fermer le formulaire' : '＋ Publier une Œuvre'}
          </button>
        )}
      </div>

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

      {/* Metrics Row */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Chiffre d'Affaires</span>
          <strong style={{ fontSize: '2rem', color: 'var(--accent-secondary)' }}>{revenue.toFixed(2)} CDF</strong>
        </div>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Créations Vendues</span>
          <strong style={{ fontSize: '2rem', color: 'var(--accent-primary)' }}>{itemsSold} pièces</strong>
        </div>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Œuvres Exposées</span>
          <strong style={{ fontSize: '2rem' }}>{works.length} pièces</strong>
        </div>
      </section>

      {/* Image Upload Zone */}
      {uploadWorkId && (
        <div className="glass-panel" style={{ padding: '24px', background: 'rgba(243, 176, 90, 0.05)', border: '1px dashed var(--accent-secondary)' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }} className="gradient-text">🖼️ Associer une photo à la création</h3>
          <form onSubmit={handleUploadImage} style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="file"
              accept="image/*"
              required
              className="form-input"
              style={{ width: 'auto', background: 'transparent' }}
              onChange={handleFileChange}
            />
            <button type="submit" disabled={uploading || !selectedFile} className="btn btn-accent" style={{ padding: '10px 20px' }}>
              {uploading ? 'Téléversement...' : 'Télécharger la photo'}
            </button>
            <button type="button" onClick={() => setUploadWorkId(null)} className="btn btn-secondary">
              Plus tard
            </button>
          </form>
        </div>
      )}

      {/* Add Work Form */}
      {showAddForm && (
        <form onSubmit={handleAddWork} className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.3rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>Créer une Nouvelle Fiche d'Œuvre</h3>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1 1 250px', marginBottom: 0 }}>
              <label className="form-label">Titre de la création</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="Ex: Éclat de lumière"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Catégorie d'Art</label>
              <select
                required
                className="form-input"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Sélectionner...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1 1 150px', marginBottom: 0 }}>
              <label className="form-label">Prix de vente (CDF)</label>
              <input
                type="number"
                required
                min="0.1"
                step="0.01"
                className="form-input"
                placeholder="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ flex: '1 1 150px', marginBottom: 0 }}>
              <label className="form-label">Stock de départ</label>
              <input
                type="number"
                required
                min="0"
                className="form-input"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ flex: '1 1 150px', marginBottom: 0 }}>
              <label className="form-label">Poids (kg - facultatif)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                placeholder="0.0"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Matériaux utilisés (facultatif)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: Peinture acrylique sur bois"
                value={materials}
                onChange={(e) => setMaterials(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Dimensions (facultatif)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: 50x50 cm, diam. 30cm"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Description / Détails de l'œuvre</label>
            <textarea
              className="form-input"
              rows={4}
              placeholder="Racontez l'histoire de cette création..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '12px 30px' }}>
            Enregistrer la création
          </button>
        </form>
      )}

      {/* Published Works list */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h2 style={{ fontSize: '1.4rem' }}>Mes Œuvres Exposées</h2>

        {loading ? (
          <div>Chargement des pièces de l'atelier...</div>
        ) : works.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {works.map((work) => (
              <div key={work.id} className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                {work.images?.[0] ? (
                  <img
                    src={work.images[0]}
                    alt={work.title}
                    style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '6px' }}
                  />
                ) : (
                  <div style={{ width: '60px', height: '60px', background: 'var(--bg-secondary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                    Pas d'image
                  </div>
                )}

                <div style={{ flexGrow: 1, minWidth: '150px' }}>
                  <strong style={{ fontSize: '1.05rem', display: 'block' }}>{work.title}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Catégorie: {work.category?.name || 'Inconnue'} | Vues: {work.views_count}
                  </span>
                </div>

                <div style={{ minWidth: '100px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Stock</span>
                  <strong style={{ display: 'block', color: work.stock > 0 ? 'var(--status-success)' : 'var(--status-danger)' }}>
                    {work.stock} dispos
                  </strong>
                </div>

                <div style={{ minWidth: '100px', textAlign: 'right' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Prix public</span>
                  <strong style={{ display: 'block', color: 'var(--accent-primary)' }}>{work.price.toFixed(2)} CDF</strong>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => { setUploadWorkId(work.id); setSelectedFile(null); }} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                    📷 Image
                  </button>
                  <button onClick={() => handleDeleteWork(work.id)} className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'transparent', border: '1px solid var(--status-danger)', color: 'var(--status-danger)' }}>
                    Retirer
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Aucune création publiée dans votre galerie. Cliquez sur "Publier une Œuvre" pour commencer !
          </div>
        )}
      </section>
    </div>
  );
};
