import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../context/useAuthStore';
import api from '../services/api';

interface OrderItem {
  id: number;
  order_id: number;
  work_id?: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  work_title: string;
  work_image?: string;
}

interface Order {
  id: number;
  client_id: number;
  status: string;
  total: number;
  shipping_address?: string;
  shipping_city?: string;
  shipping_phone?: string;
  notes?: string;
  created_at: string;
  items: OrderItem[];
  item_count: number;
}

export const Orders: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [sales, setSales] = useState<any[]>([]); // Sales items for artisan
  const [activeTab, setActiveTab] = useState<'purchases' | 'sales'>('purchases');
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Fetch purchases
      const purchasesRes = await api.get('/orders/');
      setOrders(purchasesRes.data);

      // If artisan, fetch sales
      if (user?.role === 'artisan') {
        const salesRes = await api.get('/orders/received');
        setSales(salesRes.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated, user]);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      // Refresh list
      fetchOrders();
    } catch (error) {
      console.error("Erreur lors de la mise à jour du statut", error);
      alert("Impossible de changer le statut.");
    }
  };

  const getStatusBadge = (status: string) => {
    let background = 'rgba(255,255,255,0.05)';
    let color = 'var(--text-primary)';
    let label = status;

    switch (status) {
      case 'pending':
        background = 'rgba(245, 158, 11, 0.1)';
        color = 'var(--status-warning)';
        label = 'En attente';
        break;
      case 'confirmed':
        background = 'rgba(59, 130, 246, 0.1)';
        color = '#3b82f6';
        label = 'Confirmé';
        break;
      case 'shipped':
        background = 'rgba(168, 85, 247, 0.1)';
        color = '#a855f7';
        label = 'Expédié';
        break;
      case 'delivered':
        background = 'rgba(16, 185, 129, 0.1)';
        color = 'var(--status-success)';
        label = 'Livré';
        break;
      case 'cancelled':
        background = 'rgba(239, 68, 68, 0.1)';
        color = 'var(--status-danger)';
        label = 'Annulé';
        break;
    }

    return (
      <span style={{ background, color, padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, border: `1px solid ${color}40` }}>
        {label}
      </span>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Vos commandes</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>Veuillez vous connecter pour voir vos commandes.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <h1 style={{ fontSize: '2rem' }}>Suivi d'Activité</h1>

        {/* Tab triggers if artisan */}
        {user?.role === 'artisan' && (
          <div style={{ display: 'flex', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
            <button
              onClick={() => setActiveTab('purchases')}
              className="btn"
              style={{
                padding: '8px 16px',
                fontSize: '0.85rem',
                background: activeTab === 'purchases' ? 'var(--accent-primary)' : 'transparent',
                color: activeTab === 'purchases' ? 'white' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: '6px'
              }}
            >
              🛍️ Mes Achats
            </button>
            <button
              onClick={() => setActiveTab('sales')}
              className="btn"
              style={{
                padding: '8px 16px',
                fontSize: '0.85rem',
                background: activeTab === 'sales' ? 'var(--accent-primary)' : 'transparent',
                color: activeTab === 'sales' ? 'white' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: '6px'
              }}
            >
              🎨 Mes Ventes
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>Chargement de l'historique...</div>
      ) : activeTab === 'purchases' ? (
        /* PURCHASES TAB */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.length > 0 ? (
            orders.map((order) => (
              <div key={order.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem' }}>Commande #{order.id}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Passée le {new Date(order.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {getStatusBadge(order.status)}
                    <strong style={{ fontSize: '1.2rem', color: 'var(--accent-primary)' }}>{order.total.toFixed(2)} CDF</strong>
                  </div>
                </div>

                {/* Items in order */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      {item.work_image ? (
                        <img
                          src={item.work_image}
                          alt={item.work_title}
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                      ) : (
                        <div style={{ width: '50px', height: '50px', background: 'var(--bg-secondary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.6rem' }}>
                          Pas d'image
                        </div>
                      )}
                      <div style={{ flexGrow: 1 }}>
                        <span style={{ fontSize: '0.95rem', fontWeight: 500, display: 'block' }}>{item.work_title}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {item.quantity} x {item.unit_price.toFixed(2)} CDF
                        </span>
                      </div>
                      <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{item.total_price.toFixed(2)} CDF</span>
                    </div>
                  ))}
                </div>

                {/* Client Cancellation */}
                {order.status === 'pending' && (
                  <button
                    onClick={() => handleStatusChange(order.id, 'cancelled')}
                    className="btn btn-danger"
                    style={{ alignSelf: 'flex-end', padding: '6px 12px', fontSize: '0.8rem', background: 'transparent', border: '1px solid var(--status-danger)', color: 'var(--status-danger)' }}
                  >
                    Annuler la commande
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Vous n'avez pas encore passé de commande.
            </div>
          )}
        </div>
      ) : (
        /* SALES TAB (ARTISANS ONLY) */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {sales.length > 0 ? (
            sales.map((item) => (
              <div key={item.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem' }}>{item.work_title}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Vente enregistrée pour la commande #{item.order_id}
                    </span>
                  </div>
                  <strong style={{ fontSize: '1.2rem', color: 'var(--accent-primary)' }}>
                    {item.total_price.toFixed(2)} CDF (Qté: {item.quantity})
                  </strong>
                </div>

                {/* Shipping info */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <div>
                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '4px' }}>Adresse de Livraison</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{item.order?.shipping_address || 'Non spécifié'}</strong>
                  </div>
                  <div>
                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '4px' }}>Téléphone Client</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{item.order?.shipping_phone || 'Non spécifié'}</strong>
                  </div>
                </div>

                {/* Status modifier dropdown */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '0.85rem' }}>Statut de la commande :</span>
                    {getStatusBadge(item.order?.status)}
                  </div>

                  {item.order?.status !== 'delivered' && item.order?.status !== 'cancelled' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <select
                        className="form-input"
                        style={{ padding: '6px 12px', background: 'var(--bg-secondary)', width: '130px', fontSize: '0.85rem' }}
                        value={item.order?.status}
                        onChange={(e) => handleStatusChange(item.order_id, e.target.value)}
                      >
                        <option value="pending">En attente</option>
                        <option value="confirmed">Confirmer</option>
                        <option value="shipped">Expédier</option>
                        <option value="delivered">Livrer</option>
                        <option value="cancelled">Annuler</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Aucune vente enregistrée pour le moment.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
