import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { WorkCard } from '../components/WorkCard';
import type { Work } from '../components/WorkCard';

export const Home: React.FC = () => {
  const [featuredWorks, setFeaturedWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await api.get('/works/?featured=true');
        setFeaturedWorks(response.data.slice(0, 3));
      } catch (error) {
        console.error("Erreur de chargement des œuvres vedettes", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '80px' }} className="animate-fade-in">
      {/* Hero Section */}
      <section 
        className="glass-panel section-large" 
        style={{
          textAlign: 'center',
          background: 'linear-gradient(180deg, rgba(224, 106, 78, 0.12) 0%, rgba(15, 15, 21, 0.7) 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '32px',
          border: '1px solid rgba(224, 106, 78, 0.2)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: 'radial-gradient(circle, rgba(224, 106, 78, 0.1) 0%, transparent 50%)',
          pointerEvents: 'none'
        }} />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px' }}>
          <h1 style={{ maxWidth: '900px', margin: '0 auto' }}>
            Découvrez et Soutenez{' '}
            <span className="gradient-text">
              l'Artisanat d'Art Unique
            </span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '650px', margin: '0 auto', lineHeight: 1.7 }}>
            Une galerie numérique haut de gamme mettant en relation directe des artistes d'exception avec des collectionneurs du monde entier.
          </p>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/gallery" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1.1rem' }}>
              Explorer la Galerie
            </Link>
            <Link to="/register" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '1.1rem' }}>
              Devenir Exposant
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Works */}
      <section className="section" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2 className="section-title" style={{ marginBottom: '8px' }}>Œuvres à la Une</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>Une sélection exclusive de nos créations les plus marquantes.</p>
          </div>
          <Link to="/gallery" className="btn btn-secondary" style={{ padding: '10px 20px', fontSize: '0.95rem' }}>
            Tout afficher →
          </Link>
        </div>

        <div className="container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>Chargement en cours...</div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '32px'
            }}>
              {featuredWorks.length > 0 ? (
                featuredWorks.map((work, index) => (
                  <div key={work.id} className={`animate-fade-in delay-${(index + 1) * 100}`}>
                    <WorkCard work={work} />
                  </div>
                ))
              ) : (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', background: 'var(--bg-secondary)', borderRadius: '16px', color: 'var(--text-muted)' }}>
                  Aucune œuvre vedette pour le moment.
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Values Section */}
      <section className="section" style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
        <div className="container">
          <h2 className="section-title" style={{ textAlign: 'center' }}>Une Expérience d'Exception</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '32px'
          }}>
            <div className="glass-panel glass-panel-hover" style={{ padding: '40px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <span className="animate-float" style={{ fontSize: '3rem', display: 'block' }}>✨</span>
              <h3 style={{ fontSize: '1.4rem' }}>Authenticité Garantie</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.7 }}>
                Chaque œuvre d'art est unique, réalisée à la main par des artisans certifiés et vérifiés par notre comité de sélection.
              </p>
            </div>
            <div className="glass-panel glass-panel-hover" style={{ padding: '40px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <span className="animate-float" style={{ fontSize: '3rem', display: 'block', animationDelay: '0.5s' }}>🤝</span>
              <h3 style={{ fontSize: '1.4rem' }}>Direct Producteur</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.7 }}>
                Aucun intermédiaire caché. 100% de la valeur de votre achat va directement à l'artiste, favorisant l'économie créative locale.
              </p>
            </div>
            <div className="glass-panel glass-panel-hover" style={{ padding: '40px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <span className="animate-float" style={{ fontSize: '3rem', display: 'block', animationDelay: '1s' }}>🔒</span>
              <h3 style={{ fontSize: '1.4rem' }}>Transactions Sécurisées</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.7 }}>
                Profitez d'un système de messagerie directe crypté pour échanger avec l'artisan et validez vos commandes en toute tranquillité.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
