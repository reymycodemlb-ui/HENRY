import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../context/useAuthStore';
import { useCartStore } from '../context/useCartStore';
import api from '../services/api';

interface Review {
  id: number;
  rating: number;
  comment?: string;
  created_at: string;
  user: {
    id: number;
    full_name: string;
    avatar_url?: string;
  };
}

interface WorkDetail {
  id: number;
  title: string;
  description?: string;
  price: number;
  images: string[];
  stock: number;
  materials?: string;
  dimensions?: string;
  weight?: number;
  artisan_id: number;
  category_id?: number;
  average_rating?: number;
  review_count: number;
  artisan: {
    id: number;
    full_name: string;
    avatar_url?: string;
  };
  category?: {
    id: number;
    name: string;
  };
}

export const WorkDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const { addToCart } = useCartStore();

  const [work, setWork] = useState<WorkDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartSuccess, setCartSuccess] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);

  // Messagerie rapide
  const [messageText, setMessageText] = useState('');
  const [messageSuccess, setMessageSuccess] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  // Avis
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const fetchWorkAndReviews = async () => {
    try {
      const workRes = await api.get(`/works/${id}`);
      setWork(workRes.data);

      const reviewsRes = await api.get(`/reviews/work/${id}`);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkAndReviews();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setCartError(null);
    setCartSuccess(false);
    try {
      if (work) {
        await addToCart(work.id, 1);
        setCartSuccess(true);
      }
    } catch (err: any) {
      setCartError(err.response?.data?.detail || "Erreur d'ajout au panier.");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setMessageError(null);
    setMessageSuccess(false);

    try {
      if (work) {
        await api.post('/messages/', {
          receiver_id: work.artisan.id,
          content: messageText,
        });
        setMessageText('');
        setMessageSuccess(true);
      }
    } catch (err: any) {
      setMessageError(
        err.response?.data?.detail || 'Erreur lors de l\'envoi du message.'
      );
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);

    try {
      if (work) {
        await api.post('/reviews/', {
          work_id: work.id,
          rating,
          comment,
        });
        setComment('');
        setReviewSuccess(true);
        // Rafraîchir les données
        fetchWorkAndReviews();
      }
    } catch (err: any) {
      setReviewError(
        err.response?.data?.detail ||
        'Erreur lors du dépôt de l\'avis (avez-vous acheté cet article ?).'
      );
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px' }}>Chargement des détails...</div>;
  }

  if (!work) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Œuvre non trouvée</h2>
        <Link to="/gallery" className="btn btn-primary" style={{ marginTop: '20px' }}>Retourner à la galerie</Link>
      </div>
    );
  }

  const mainImage = work.images && work.images.length > 0
    ? work.images[0]
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }} className="animate-fade-in">
      {/* Detail Block */}
      <section style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        {/* Left Image */}
        <div style={{ flex: '1 1 450px', minWidth: '320px' }}>
          <div className="glass-panel" style={{ padding: '16px', overflow: 'hidden' }}>
            {mainImage ? (
              <img
                src={mainImage}
                alt={work.title}
                style={{ width: '100%', borderRadius: '8px', objectFit: 'cover', display: 'block', maxHeight: '550px' }}
              />
            ) : (
              <div style={{ width: '100%', borderRadius: '8px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px', color: 'var(--text-muted)' }}>
                Pas d'image disponible
              </div>
            )}
          </div>
        </div>

        {/* Right Info */}
        <div style={{ flex: '1 1 450px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            {work.category && (
              <span style={{ color: 'var(--accent-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {work.category.name}
              </span>
            )}
            <h1 style={{ fontSize: '2.5rem', marginTop: '6px', marginBottom: '8px' }}>{work.title}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Par <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{work.artisan.full_name}</span>
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
              {work.price.toFixed(2)} CDF
            </span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', color: work.stock > 0 ? 'var(--status-success)' : 'var(--status-danger)', fontWeight: 600 }}>
                {work.stock > 0 ? 'Disponible immédiatement' : 'Vendu / Rupture de stock'}
              </span>
              {work.stock > 0 && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Quantité restante : {work.stock}</span>}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '1.1rem' }}>Description de l'œuvre</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              {work.description || "Aucune description fournie par l'artiste."}
            </p>
          </div>

          {/* Specs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
            {work.materials && (
              <div className="glass-panel" style={{ padding: '12px' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Matériaux</span>
                <strong>{work.materials}</strong>
              </div>
            )}
            {work.dimensions && (
              <div className="glass-panel" style={{ padding: '12px' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Dimensions</span>
                <strong>{work.dimensions}</strong>
              </div>
            )}
          </div>

          {/* Cart action */}
          {user?.id !== work.artisan_id ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
              {cartSuccess && (
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--status-success)', color: 'var(--status-success)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem' }}>
                  ✓ Œuvre ajoutée au panier avec succès !
                </div>
              )}
              {cartError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-danger)', color: 'var(--status-danger)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem' }}>
                  {cartError}
                </div>
              )}
              {work.stock > 0 ? (
                <button onClick={handleAddToCart} className="btn btn-primary" style={{ padding: '14px', width: '100%', fontSize: '1.1rem' }}>
                  🛒 Ajouter au panier
                </button>
              ) : (
                <button disabled className="btn btn-secondary" style={{ padding: '14px', width: '100%', cursor: 'not-allowed', color: 'var(--text-muted)' }}>
                  Indisponible
                </button>
              )}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '16px', border: '1px dashed var(--accent-primary)', textAlign: 'center', marginTop: '12px' }}>
              <span style={{ color: 'var(--accent-primary)', fontSize: '0.9rem', fontWeight: 600 }}>Ceci est votre propre œuvre d'art</span>
            </div>
          )}
        </div>
      </section>

      {/* Messagerie Rapide & Avis (Split Section) */}
      <section style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        {/* Quick Message Form */}
        {isAuthenticated && user?.id !== work.artisan.id && (
          <div className="glass-panel" style={{ padding: '24px', flex: '1 1 400px' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '12px' }}>Contacter l'Artiste</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
              Posez vos questions à {work.artisan.full_name} sur la livraison, les finitions ou une commande personnalisée.
            </p>

            {messageSuccess && (
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--status-success)', color: 'var(--status-success)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '12px' }}>
                ✓ Votre message a été envoyé ! Vous pouvez suivre la discussion dans votre messagerie.
              </div>
            )}
            {messageError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-danger)', color: 'var(--status-danger)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '12px' }}>
                {messageError}
              </div>
            )}

            <form onSubmit={handleSendMessage} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <textarea
                required
                className="form-input"
                rows={4}
                placeholder={`Bonjour ${work.artisan.full_name}, je m'intéresse à votre œuvre...`}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary" style={{ alignSelf: 'flex-end', padding: '8px 16px' }}>
                ✉ Envoyer le message
              </button>
            </form>
          </div>
        )}

        {/* Review list */}
        <div className="glass-panel" style={{ padding: '24px', flex: '1 1 500px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.4rem' }}>Avis & Commentaires ({reviews.length})</h3>

          {/* Add Review Panel */}
          {isAuthenticated && user?.id !== work.artisan_id && (
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '8px' }}>Rédiger une évaluation</h4>

              {reviewSuccess && (
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--status-success)', color: 'var(--status-success)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '12px' }}>
                  ✓ Votre avis a été enregistré. Merci !
                </div>
              )}
              {reviewError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-danger)', color: 'var(--status-danger)', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '12px' }}>
                  {reviewError}
                </div>
              )}

              <form onSubmit={handleAddReview} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="form-label" style={{ marginBottom: 0 }}>Note :</span>
                  <select
                    className="form-input"
                    style={{ width: '80px', padding: '6px', background: 'var(--bg-secondary)' }}
                    value={rating}
                    onChange={(e) => setRating(parseInt(e.target.value))}
                  >
                    <option value="5">5 ★</option>
                    <option value="4">4 ★</option>
                    <option value="3">3 ★</option>
                    <option value="2">2 ★</option>
                    <option value="1">1 ★</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Écrivez votre commentaire ici..."
                  className="form-input"
                  style={{ padding: '8px' }}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', alignSelf: 'flex-end', fontSize: '0.85rem' }}>
                  Publier l'avis
                </button>
              </form>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '400px', overflowY: 'auto' }}>
            {reviews.length > 0 ? (
              reviews.map((rev) => (
                <div key={rev.id} style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <strong>{rev.user.full_name}</strong>
                    <span style={{ color: 'var(--accent-secondary)' }}>{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{rev.comment || "Aucun commentaire."}</p>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '20px' }}>
                Aucun avis pour le moment.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
