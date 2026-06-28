import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { WorkCard } from '../components/WorkCard';
import type { Work } from '../components/WorkCard';

export const Gallery: React.FC = () => {
  const [works, setWorks] = useState<Work[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    []
  );
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories/');
        setCategories(response.data);
      } catch (error) {
        console.error('Erreur lors du chargement des catégories', error);
      }
    };
    fetchCategories();
  }, []);

  const fetchWorks = async () => {
    setLoading(true);
    try {
      let queryParams: string[] = [];
      if (search) queryParams.push(`q=${search}`);
      if (selectedCategory) queryParams.push(`category_id=${selectedCategory}`);
      if (minPrice) queryParams.push(`min_price=${minPrice}`);
      if (maxPrice) queryParams.push(`max_price=${maxPrice}`);

      const queryString =
        queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const response = await api.get(`/works/${queryString}`);
      setWorks(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des œuvres', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorks();
  }, [selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWorks();
  };

  const handleReset = () => {
    setSearch('');
    setSelectedCategory(null);
    setMinPrice('');
    setMaxPrice('');
    setLoading(true);
    api
      .get('/works/')
      .then((res) => {
        setWorks(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: '40px',
        flexDirection: 'row',
        flexWrap: 'wrap',
      }}
      className="animate-fade-in"
    >
      {/* Barre de filtres latérale */}
      <aside
        className="glass-panel"
        style={{
          padding: '32px',
          width: '300px',
          flexShrink: 0,
          height: 'fit-content',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        <h3 className="section-title" style={{ fontSize: '1.5rem' }}>Filtrer les œuvres</h3>

        {/* Formulaire de recherche */}
        <form
          onSubmit={handleSearchSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <label className="form-label">Recherche</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              placeholder="Tableau, bois, bronze..."
              className="form-input"
              style={{ padding: '12px 16px' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: '12px 16px' }}
            >
              🔍
            </button>
          </div>
        </form>

        {/* Catégories */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label className="form-label">Catégorie</label>
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
          >
            <button
              onClick={() => setSelectedCategory(null)}
              className="btn"
              style={{
                justifyContent: 'flex-start',
                padding: '12px 16px',
                fontSize: '0.95rem',
                background:
                  selectedCategory === null
                    ? 'var(--accent-primary)'
                    : 'rgba(255,255,255,0.05)',
                color:
                  selectedCategory === null ? 'white' : 'var(--text-primary)',
                border: '1px solid var(--border-glass)',
              }}
            >
              Toutes les œuvres
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className="btn"
                style={{
                  justifyContent: 'flex-start',
                  padding: '12px 16px',
                  fontSize: '0.95rem',
                  background:
                    selectedCategory === cat.id
                      ? 'var(--accent-primary)'
                      : 'rgba(255,255,255,0.05)',
                  color:
                    selectedCategory === cat.id ? 'white' : 'var(--text-primary)',
                  border: '1px solid var(--border-glass)',
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tranche de prix */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label className="form-label">Prix (CDF)</label>
          <div
            style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
            }}
          >
            <input
              type="number"
              placeholder="Min"
              className="form-input"
              style={{ padding: '12px' }}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <span style={{ color: 'var(--text-secondary)' }}>-</span>
            <input
              type="number"
              placeholder="Max"
              className="form-input"
              style={{ padding: '12px' }}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
          <button
            onClick={fetchWorks}
            className="btn btn-secondary"
            style={{ padding: '12px', fontSize: '0.9rem', width: '100%', marginTop: '8px' }}
          >
            Filtrer par prix
          </button>
        </div>

        {/* Bouton réinitialiser */}
        <button
          onClick={handleReset}
          className="btn btn-danger"
          style={{
            padding: '12px',
            fontSize: '0.9rem',
            width: '100%',
            marginTop: '10px',
            background: 'transparent',
            border: '1px solid var(--status-danger)',
            color: 'var(--status-danger)',
          }}
        >
          Effacer les filtres
        </button>
      </aside>

      {/* Grille principale des œuvres */}
      <section
        style={{
          flexGrow: 1,
          flexBasis: '500px',
          display: 'flex',
          flexDirection: 'column',
          gap: '28px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
            {loading
              ? 'Recherche...'
              : `${works.length} œuvre(s) disponible(s)`}
          </p>
        </div>

        {loading ? (
          <div
            style={{
              textAlign: 'center',
              padding: '80px',
              color: 'var(--text-secondary)',
            }}
          >
            Chargement des créations en cours...
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '32px',
            }}
          >
            {works.length > 0 ? (
              works.map((work, index) => (
                <div key={work.id} className={`animate-fade-in delay-${(index % 5 + 1) * 100}`}>
                  <WorkCard work={work} />
                </div>
              ))
            ) : (
              <div
                style={{
                  gridColumn: '1/-1',
                  textAlign: 'center',
                  padding: '80px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '20px',
                  border: '1px solid var(--border-glass)',
                  color: 'var(--text-muted)',
                }}
              >
                <span
                  style={{
                    fontSize: '3rem',
                    display: 'block',
                    marginBottom: '16px',
                  }}
                >
                  🎨
                </span>
                <p style={{ fontSize: '1.1rem' }}>Aucune création ne correspond à votre recherche.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
