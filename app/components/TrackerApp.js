'use client';
import { useState, useEffect, useCallback } from 'react';

const STATUSES = [
  'Guest Considered',
  'Guest Recommended',
  'Guest Not Recommended',
  'Guest Passed',
  'Guest Invited',
  'Invite Accepted',
  'Guest Scheduled',
  'Recording Complete',
  'Show Notes Ready',
  'Episode Published'
];
const STATUS_COLORS = {
  'Guest Considered': '#6b7280',
  'Guest Recommended': '#f59e0b',
  'Guest Not Recommended': '#f97316',
  'Guest Passed': '#a3a3a3',
  'Guest Invited': '#3b82f6',
  'Invite Accepted': '#8b5cf6',
  'Guest Scheduled': '#22c55e',
  'Recording Complete': '#14b8a6',
  'Show Notes Ready': '#06b6d4',
  'Episode Published': '#10b981'
};

// defaultGuests removed: all guest data is now stored in the database only

export default function TrackerApp({ initialView = 'dashboard' }) {
  const [guests, setGuests] = useState([]);
  const [newGuest, setNewGuest] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [view, setView] = useState(initialView);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [error, setError] = useState(null);

  const loadGuests = useCallback(async () => {
    try {
      setSyncing(true);
      const res = await fetch('/api/guests');
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      if (data.guests && data.guests.length > 0) {
        setGuests(data.guests);
      } else {
        setGuests([]);
      }
      setLastSync(new Date());
      setError(null);
    } catch (err) {
      console.error('Load error:', err);
      setError(err.message);
      setGuests([]);
    } finally {
      setSyncing(false);
    }
  }, []);

  const saveGuests = async (guestsToSave) => {
    try {
      setSyncing(true);
      const res = await fetch('/api/guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guests: guestsToSave }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setLastSync(new Date());
      setError(null);
    } catch (err) {
      console.error('Save error:', err);
      setError(err.message);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (guests.length === 0) return;
    const timer = setTimeout(() => {
      saveGuests(guests);
    }, 1000);
    return () => clearTimeout(timer);
  }, [guests]);

  useEffect(() => {
    loadGuests();
  }, [loadGuests]);

  const addGuest = () => {
    if (!newGuest.trim()) return;
    setGuests([
      ...guests,
      {
        id: Date.now(),
        name: newGuest,
        status: STATUSES[0], // Use first status as default
        email: '',
        notes: '',
        links: '',
        draft: '',
        targetDate: '',
        prepNotes: '',
        showNotes: ''
      }
    ]);
    setNewGuest('');
  };

  const updateGuest = (id, field, value) => setGuests(guests.map(g => g.id === id ? { ...g, [field]: value } : g));
  const deleteGuest = (id) => { if (confirm('Delete?')) setGuests(guests.filter(g => g.id !== id)); };

  const stats = {
    total: guests.length
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '12px' }}>
      <header style={{ marginBottom: '16px', borderBottom: '1px solid #333', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: '17px' }}>🎙️ Quinn Tracker</h1>
            <p style={{ margin: '2px 0 0', color: '#888', fontSize: '11px' }}>
              Post Post — S2
              {syncing && <span style={{ marginLeft: '8px', color: '#f59e0b' }}>⟳</span>}
              {error && <span style={{ marginLeft: '8px', color: '#ef4444' }}>⚠</span>}
              {!syncing && !error && lastSync && <span style={{ marginLeft: '8px', color: '#22c55e' }}>✓</span>}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            <button onClick={() => setView('dashboard')} style={{ padding: '5px 10px', backgroundColor: view === 'dashboard' ? '#22c55e' : '#333', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer', fontSize: '12px' }}>Dash</button>
            <button onClick={() => setView('kanban')} style={{ padding: '5px 10px', backgroundColor: view === 'kanban' ? '#22c55e' : '#333', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer', fontSize: '12px' }}>Kanban</button>
            <button onClick={() => setView('pipeline')} style={{ padding: '5px 10px', backgroundColor: view === 'pipeline' ? '#22c55e' : '#333', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer', fontSize: '12px' }}>List</button>
            <button onClick={loadGuests} disabled={syncing} style={{ padding: '5px 8px', backgroundColor: '#333', border: '1px solid #555', borderRadius: '6px', color: syncing ? '#555' : '#888', cursor: 'pointer', fontSize: '12px' }}>↻</button>
          </div>
        </div>
      </header>

      {error && (
        <div style={{ backgroundColor: '#7f1d1d', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '12px', color: '#fca5a5' }}>
          Sync error: {error}
        </div>
      )}

      {view === 'dashboard' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '20px' }}>
            {STATUSES.map(status => {
              const count = guests.filter(g => g.status === status).length;
              return (
                <div key={status} style={{ backgroundColor: '#1a1a1a', padding: '10px 6px', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '22px', fontWeight: '700', color: STATUS_COLORS[status] }}>{count}</div>
                  <div style={{ fontSize: '9px', color: '#888', textTransform: 'uppercase' }}>{status}</div>
                </div>
              );
            })}
          </div>
          <div style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '10px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '14px', color: '#888' }}>PIPELINE</h3>
            <div style={{ display: 'flex', gap: '3px', height: '32px', borderRadius: '6px', overflow: 'hidden' }}>
              {STATUSES.map(status => {
                const color = STATUS_COLORS[status];
                const count = guests.filter(g => g.status === status).length;
                const width = stats.total > 0 ? (count / stats.total) * 100 : 0;
                return width > 0 ? <div key={status} style={{ backgroundColor: color, width: `${width}%`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '600', minWidth: '24px' }}>{count}</div> : null;
              })}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
              {STATUSES.map(status => (
                <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#666' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: STATUS_COLORS[status] }} />{status}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === 'kanban' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(240px, 1fr))', gap: '10px' }}>
          {STATUSES.map((status) => {
            const columnGuests = guests.filter(g => g.status === status);
            return (
              <div key={status} style={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderTop: `3px solid ${STATUS_COLORS[status]}`, borderRadius: '10px', padding: '8px', minHeight: '150px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '12px', color: '#ddd' }}>{status}</h3>
                  <span style={{ fontSize: '11px', color: '#888' }}>{columnGuests.length}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {columnGuests.map((guest) => (
                    <div key={guest.id} style={{ backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '8px', padding: '8px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '3px' }}>{guest.name}</div>
                      <div style={{ fontSize: '10px', color: '#777', marginBottom: '6px' }}>{guest.email || 'No email'}</div>
                      <select value={guest.status} onChange={(e) => updateGuest(guest.id, 'status', e.target.value)} style={{ width: '100%', padding: '4px 6px', backgroundColor: '#111', border: '1px solid #333', borderRadius: '4px', color: '#ddd', fontSize: '10px' }}>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'pipeline' && (
        <div>
          <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
            <input type="text" placeholder="Add guest..." value={newGuest} onChange={(e) => setNewGuest(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addGuest()} style={{ flex: 1, padding: '10px 14px', fontSize: '14px', backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#fafafa' }} />
            <button onClick={addGuest} style={{ padding: '10px 18px', fontSize: '14px', backgroundColor: '#22c55e', border: 'none', borderRadius: '8px', color: '#000', cursor: 'pointer', fontWeight: '600' }}>+</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {guests.map((guest) => (
              <div key={guest.id} style={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '10px', overflow: 'hidden' }}>
                <div onClick={() => setExpandedId(expandedId === guest.id ? null : guest.id)} style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: STATUS_COLORS[guest.status], flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{guest.name}</div>
                    <div style={{ color: '#666', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{guest.email || 'No email'}</div>
                  </div>
                  <select value={guest.status} onChange={(e) => { e.stopPropagation(); updateGuest(guest.id, 'status', e.target.value); }} onClick={(e) => e.stopPropagation()} style={{ padding: '4px 6px', backgroundColor: STATUS_COLORS[guest.status], border: 'none', borderRadius: '4px', color: '#fff', fontSize: '10px', fontWeight: '600', cursor: 'pointer', maxWidth: '120px' }}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                {expandedId === guest.id && (
                  <div style={{ padding: '10px 12px', background: '#222', borderTop: '1px solid #333', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: '#aaa' }}>Prep Notes</label>
                      <textarea
                        value={guest.prepNotes || ''}
                        onChange={e => updateGuest(guest.id, 'prepNotes', e.target.value)}
                        style={{ width: '100%', minHeight: '40px', background: '#181818', color: '#fafafa', border: '1px solid #333', borderRadius: '6px', fontSize: '12px', marginTop: '2px' }}
                        placeholder="Short bio and case for relevance (auto-draft by LLM)"
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: '#aaa' }}>Show Notes</label>
                      <textarea
                        value={guest.showNotes || ''}
                        onChange={e => updateGuest(guest.id, 'showNotes', e.target.value)}
                        style={{ width: '100%', minHeight: '40px', background: '#181818', color: '#fafafa', border: '1px solid #333', borderRadius: '6px', fontSize: '12px', marginTop: '2px' }}
                        placeholder="To be filled after recording: summary, links, etc."
                      />
                    </div>
                  </div>
                )}
                {expandedId === guest.id && (
                  <div style={{ padding: '0 12px 12px', borderTop: '1px solid #333' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase' }}>Email</label>
                        <input type="text" value={guest.email} onChange={(e) => updateGuest(guest.id, 'email', e.target.value)} style={{ width: '100%', padding: '8px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '5px', color: '#fafafa', fontSize: '13px', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', color: '#666', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase' }}>Target Date</label>
                        <input type="date" value={guest.targetDate} onChange={(e) => updateGuest(guest.id, 'targetDate', e.target.value)} style={{ width: '100%', padding: '8px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '5px', color: '#fafafa', fontSize: '13px', boxSizing: 'border-box' }} />
                      </div>
                    </div>
                    <div style={{ marginTop: '12px' }}>
                      <label style={{ display: 'block', color: '#666', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase' }}>Notes</label>
                      <textarea value={guest.notes} onChange={(e) => updateGuest(guest.id, 'notes', e.target.value)} style={{ width: '100%', padding: '8px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '5px', color: '#fafafa', fontSize: '13px', minHeight: '50px', resize: 'vertical', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginTop: '12px' }}>
                      <label style={{ display: 'block', color: '#666', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase' }}>Outreach Draft</label>
                      <textarea value={guest.draft} onChange={(e) => updateGuest(guest.id, 'draft', e.target.value)} placeholder="Draft email..." style={{ width: '100%', padding: '8px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '5px', color: '#fafafa', fontSize: '13px', minHeight: '80px', resize: 'vertical', fontFamily: 'monospace', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                      <button onClick={() => deleteGuest(guest.id)} style={{ padding: '6px 12px', backgroundColor: 'transparent', border: '1px solid #ef4444', borderRadius: '5px', color: '#ef4444', fontSize: '12px', cursor: 'pointer' }}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}