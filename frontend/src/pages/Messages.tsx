import React, { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../context/useAuthStore';
import api from '../services/api';

interface Partner {
  id: number;
  full_name: string;
  role: string;
  avatar_url?: string;
}

interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
}

export const Messages: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [activePartner, setActivePartner] = useState<Partner | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const fetchConversations = async (selectFirst = false) => {
    try {
      const response = await api.get('/messages/conversations');
      setPartners(response.data);
      if (selectFirst && response.data.length > 0 && !activePartner) {
        setActivePartner(response.data[0]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    if (!activePartner) return;
    try {
      const response = await api.get(`/messages/partner/${activePartner.id}`);
      setMessages(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // Charger les conversations initiales
  useEffect(() => {
    if (isAuthenticated) {
      fetchConversations(true);
    }
  }, [isAuthenticated]);

  // Charger l'historique et configurer le polling quand le partenaire actif change
  useEffect(() => {
    if (activePartner) {
      fetchHistory();
      const interval = setInterval(fetchHistory, 4000); // Polling toutes les 4s
      return () => clearInterval(interval);
    }
  }, [activePartner]);

  // Défiler automatiquement vers le bas à la réception de nouveaux messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activePartner) return;

    try {
      const response = await api.post('/messages/', {
        receiver_id: activePartner.id,
        content: newMessage,
      });
      setMessages((prev) => [...prev, response.data]);
      setNewMessage('');
      
      // Mettre à jour la liste des conversations pour s'assurer que le partenaire y figure
      fetchConversations(false);
    } catch (error) {
      console.error(error);
      alert("Impossible d'envoyer le message.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Messagerie privée</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>Veuillez vous connecter pour voir vos messages.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel animate-fade-in" style={{ display: 'flex', height: '650px', overflow: 'hidden' }}>
      {/* Left Sidebar - Conversations */}
      <div style={{ width: '280px', borderRight: '1px solid var(--border-glass)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-glass)' }}>
          <h3 style={{ fontSize: '1.25rem' }}>Mes Discussions</h3>
        </div>
        
        <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>Chargement...</div>
          ) : partners.length > 0 ? (
            partners.map((partner) => (
              <div
                key={partner.id}
                onClick={() => setActivePartner(partner)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                  background: activePartner?.id === partner.id ? 'rgba(224, 106, 78, 0.15)' : 'transparent',
                  transition: 'var(--transition-smooth)'
                }}
                onMouseOver={(e) => {
                  if (activePartner?.id !== partner.id) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                }}
                onMouseOut={(e) => {
                  if (activePartner?.id !== partner.id) e.currentTarget.style.background = 'transparent';
                }}
              >
                {partner.avatar_url ? (
                  <img
                    src={partner.avatar_url}
                    alt={partner.full_name}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-glass)' }}
                  />
                ) : (
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                    {partner.full_name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {partner.full_name}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {partner.role === 'artisan' ? 'Artiste' : 'Client'}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Aucune conversation en cours. Allez sur la page d'une œuvre pour contacter son créateur.
            </div>
          )}
        </div>
      </div>

      {/* Right Area - Chat Window */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', background: 'rgba(7, 7, 10, 0.2)' }}>
        {activePartner ? (
          <>
            {/* Header info */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-secondary)' }}>
              {activePartner.avatar_url ? (
                <img
                  src={activePartner.avatar_url}
                  alt={activePartner.full_name}
                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                  {activePartner.full_name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <strong style={{ fontSize: '1rem', display: 'block' }}>{activePartner.full_name}</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>
                  {activePartner.role === 'artisan' ? 'Artiste exposant' : 'Collectionneur'}
                </span>
              </div>
            </div>

            {/* Messages bubbles area */}
            <div style={{ flexGrow: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {messages.map((msg) => {
                const isMe = msg.sender_id === user?.id;
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignSelf: isMe ? 'flex-end' : 'flex-start',
                      maxWidth: '70%',
                    }}
                  >
                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: isMe ? '16px 16px 0 16px' : '16px 16px 16px 0',
                        background: isMe ? 'linear-gradient(135deg, var(--accent-primary) 0%, #c55338 100%)' : 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        fontSize: '0.95rem',
                        lineHeight: 1.4,
                        border: isMe ? 'none' : '1px solid var(--border-glass)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}
                    >
                      {msg.content}
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', alignSelf: isMe ? 'flex-end' : 'flex-start' }}>
                      {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message input bar */}
            <form onSubmit={handleSendMessage} style={{ padding: '16px 24px', borderTop: '1px solid var(--border-glass)', display: 'flex', gap: '12px', background: 'var(--bg-secondary)', alignItems: 'center' }}>
              <input
                type="text"
                required
                className="form-input"
                placeholder="Rédigez votre message..."
                style={{ padding: '10px 16px' }}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px', whiteSpace: 'nowrap' }}>
                Envoyer ➔
              </button>
            </form>
          </>
        ) : (
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '3rem' }}>💬</span>
            <p>Sélectionnez une discussion pour commencer à échanger.</p>
          </div>
        )}
      </div>
    </div>
  );
};
