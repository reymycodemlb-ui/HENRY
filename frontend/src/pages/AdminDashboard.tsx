import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import api from '../services/api';

interface Stats {
  total_users: number;
  total_artisans: number;
  total_clients: number;
  total_works: number;
  total_orders: number;
  total_revenue: number;
}

interface UsersByRole {
  artisans: number;
  clients: number;
  admins: number;
}

interface WorksByCategory {
  categories: { name: string; count: number }[];
}

interface MonthlyRevenue {
  monthly_revenue: { month: string; revenue: number }[];
}

interface RecentOrder {
  id: number;
  total: number;
  status: string;
  created_at: string;
  user_name: string;
}

interface TopArtisan {
  id: number;
  name: string;
  revenue: number;
}

const COLORS = ['#e06a4e', '#f3b05a', '#10b981', '#8b5cf6', '#f59e0b', '#3b82f6'];

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    total_users: 0,
    total_artisans: 0,
    total_clients: 0,
    total_works: 0,
    total_orders: 0,
    total_revenue: 0,
  });
  const [usersByRole, setUsersByRole] = useState<UsersByRole>({ artisans: 0, clients: 0, admins: 0 });
  const [worksByCategory, setWorksByCategory] = useState<WorksByCategory>({ categories: [] });
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue>({ monthly_revenue: [] });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [topArtisans, setTopArtisans] = useState<TopArtisan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [statsRes, usersRes, worksRes, revenueRes, ordersRes, artisansRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/stats/users-by-role'),
          api.get('/admin/stats/works-by-category'),
          api.get('/admin/stats/monthly-revenue'),
          api.get('/admin/stats/recent-orders'),
          api.get('/admin/stats/top-artisans'),
        ]);

        setStats(statsRes.data);
        setUsersByRole(usersRes.data);
        setWorksByCategory(worksRes.data);
        setMonthlyRevenue(revenueRes.data);
        setRecentOrders(ordersRes.data.orders);
        setTopArtisans(artisansRes.data.artisans);
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  const usersPieData = [
    { name: 'Artisans', value: usersByRole.artisans },
    { name: 'Clients', value: usersByRole.clients },
    { name: 'Admins', value: usersByRole.admins },
  ];

  const statCards = [
    {
      title: 'Total Utilisateurs',
      value: stats.total_users,
      icon: '👥',
      color: 'var(--accent-primary)',
    },
    {
      title: 'Artisans',
      value: stats.total_artisans,
      icon: '🎨',
      color: 'var(--accent-secondary)',
    },
    {
      title: 'Clients',
      value: stats.total_clients,
      icon: '🛍️',
      color: '#10b981',
    },
    {
      title: 'Œuvres',
      value: stats.total_works,
      icon: '🖼️',
      color: '#8b5cf6',
    },
    {
      title: 'Commandes',
      value: stats.total_orders,
      icon: '📦',
      color: '#f59e0b',
    },
    {
      title: 'Revenus',
      value: `${stats.total_revenue.toLocaleString()} CDF`,
      icon: '💰',
      color: '#10b981',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }} className="animate-fade-in">
      {/* Header */}
      <div className="section">
        <div className="container">
          <h1 className="section-title">Dashboard Administrateur</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            Vue d'ensemble de la plateforme et statistiques globales
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <section className="section">
        <div className="container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
              Chargement des statistiques...
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '32px',
              }}
            >
              {statCards.map((stat, index) => (
                <div
                  key={stat.title}
                  className={`glass-panel glass-panel-hover animate-fade-in delay-${(index + 1) * 100}`}
                  style={{
                    padding: '32px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span className="animate-float" style={{ fontSize: '2.5rem', display: 'block' }}>
                      {stat.icon}
                    </span>
                    <div
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: stat.color,
                        boxShadow: `0 0 10px ${stat.color}`,
                      }}
                    />
                  </div>
                  <div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>
                      {stat.title}
                    </p>
                    <h3
                      style={{
                        fontSize: '2rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        margin: 0,
                      }}
                    >
                      {stat.value}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Charts Section */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Graphiques</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
              gap: '32px',
            }}
          >
            {/* Monthly Revenue Chart */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '24px' }}>Revenus Mensuels</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyRevenue.monthly_revenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    stroke="#9ca3af"
                    contentStyle={{
                      background: 'rgba(15, 15, 21, 0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#e06a4e"
                    strokeWidth={3}
                    dot={{ fill: '#e06a4e', r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Users by Role Pie Chart */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '24px' }}>Utilisateurs par Rôle</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={usersPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {usersPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 15, 21, 0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Works by Category Bar Chart */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '24px' }}>Œuvres par Catégorie</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={worksByCategory.categories}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 15, 21, 0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="count" fill="#f3b05a" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top Artisans */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '24px' }}>Top Artisans</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {topArtisans.map((artisan, index) => (
                  <div
                    key={artisan.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '16px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      borderRadius: '12px',
                      border: '1px solid var(--border-glass)',
                    }}
                  >
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: `linear-gradient(135deg, ${COLORS[index % COLORS.length]}, ${COLORS[(index + 1) % COLORS.length]})`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem',
                        fontWeight: 700,
                      }}
                    >
                      {index + 1}
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500 }}>
                        {artisan.name}
                      </p>
                    </div>
                    <span style={{ color: 'var(--accent-primary)', fontSize: '1rem', fontWeight: 700 }}>
                      {artisan.revenue.toLocaleString()} CDF
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Commandes Récentes</h2>
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '16px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-glass)',
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: order.status === 'completed' ? '#10b981' : '#f59e0b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.2rem',
                    }}
                  >
                    📦
                  </div>
                  <div style={{ flexGrow: 1 }}>
                    <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500 }}>
                      Commande #{order.id}
                    </p>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      Par {order.user_name}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: 0, color: 'var(--accent-primary)', fontSize: '1rem', fontWeight: 700 }}>
                      {order.total.toLocaleString()} CDF
                    </p>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
