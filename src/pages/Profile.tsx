import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { WorkingHoursEntry } from '../types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box' as const, height: 46, padding: '0 14px',
  border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 12,
  fontSize: 15, fontWeight: 700, color: '#23253A', outline: 'none',
  transition: 'border-color .15s, box-shadow .15s',
};

const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const,
  color: '#23253A', marginBottom: 7,
};

const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: 24,
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};

function Section({ title, subtitle, defaultOpen = true, children }: {
  title: string; subtitle?: string; defaultOpen?: boolean; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={cardStyle}>
      <div onClick={() => setOpen(!open)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, cursor: 'pointer' }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 900 }}>{title}</div>
          {subtitle && <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>{subtitle}</div>}
        </div>
        <div style={{ flex: 'none', width: 34, height: 34, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.4)', transform: `rotate(${open ? '0' : '-90deg'})`, transition: 'transform .18s ease' }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </div>
      </div>
      {open && <div style={{ marginTop: 18 }}>{children}</div>}
    </div>
  );
}

export default function Profile() {
  const { restaurant, restaurantId, refresh } = useRestaurant();
  const [form, setForm] = useState({
    name: '', type: '', description: '', address: '',
    latitude: 0, longitude: 0, coverPhotoUrl: '', phone: '', loyaltyEnabled: false,
  });
  const [hours, setHours] = useState<WorkingHoursEntry[]>(
    DAYS.map((_, i) => ({ dayOfWeek: i, openTime: '09:00', closeTime: '22:00' }))
  );
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (restaurant) {
      setForm({
        name: restaurant.name, type: restaurant.type,
        description: restaurant.description || '', address: restaurant.address,
        latitude: restaurant.latitude, longitude: restaurant.longitude,
        coverPhotoUrl: restaurant.coverPhotoUrl || '', phone: restaurant.phone || '',
        loyaltyEnabled: restaurant.loyaltyEnabled,
      });
    }
    if (restaurantId) {
      api.restaurants.getHours(restaurantId).then(h => { if (h.length > 0) setHours(h); });
    }
  }, [restaurant, restaurantId]);

  const showMsg = (text: string) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };

  const saveProfile = async () => {
    if (!restaurantId) return;
    try { await api.restaurants.update(restaurantId, form); await refresh(); showMsg('Profile saved'); }
    catch (e: unknown) { showMsg(e instanceof Error ? e.message : 'Error'); }
  };

  const saveHours = async () => {
    if (!restaurantId) return;
    try { const result = await api.restaurants.setHours(restaurantId, hours); setHours(result); showMsg('Working hours saved'); }
    catch (e: unknown) { showMsg(e instanceof Error ? e.message : 'Error'); }
  };

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Public restaurant profile</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>What members see on the app. Changes are live immediately.</div>
        </div>
        <button onClick={saveProfile} style={{
          display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 20px',
          borderRadius: 13, background: '#F4574D', color: '#fff', fontSize: '14.5px',
          fontWeight: 800, border: 'none', cursor: 'pointer',
          boxShadow: '0 6px 16px rgba(244,87,77,.28)',
        }}>Save changes</button>
      </div>

      {msg && (
        <div style={{ marginTop: 16, padding: '11px 14px', borderRadius: 14, background: 'rgba(52,168,83,.09)', border: '1px solid rgba(52,168,83,.25)', fontSize: 14, fontWeight: 800, color: '#1B8553' }}>{msg}</div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 26 }}>
        <Section title="Basics">
          <div>
            <div style={labelStyle}>Restaurant name</div>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} />
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={labelStyle}>Type</div>
            <input value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} placeholder="cafe, pizzeria, sushi, bar..." style={inputStyle} />
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={labelStyle}>Description</div>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3} style={{ ...inputStyle, height: 'auto', padding: '11px 14px', resize: 'vertical' as const, lineHeight: 1.45 }} />
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={labelStyle}>Address</div>
            <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="ul. Jozefa 24, Krakow" style={inputStyle} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13, marginTop: 16 }}>
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.6)', marginBottom: 6 }}>Latitude</div>
              <input type="number" step="any" value={form.latitude}
                onChange={e => setForm({ ...form, latitude: parseFloat(e.target.value) || 0 })} style={inputStyle} />
            </div>
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.6)', marginBottom: 6 }}>Longitude</div>
              <input type="number" step="any" value={form.longitude}
                onChange={e => setForm({ ...form, longitude: parseFloat(e.target.value) || 0 })} style={inputStyle} />
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={labelStyle}>Phone</div>
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+48 123 456 789" style={inputStyle} />
          </div>
        </Section>

        <Section title="Working hours" subtitle="When your restaurant is open">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {hours.map((entry, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '110px 1fr auto 1fr', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: '14.5px', fontWeight: 800 }}>{DAYS[idx]}</span>
                <input type="time" value={entry.openTime}
                  onChange={e => setHours(h => h.map((x, i) => i === idx ? { ...x, openTime: e.target.value } : x))}
                  style={{ ...inputStyle, height: 42 }} />
                <span style={{ color: 'rgba(35,37,58,.3)', fontWeight: 700 }}> - </span>
                <input type="time" value={entry.closeTime}
                  onChange={e => setHours(h => h.map((x, i) => i === idx ? { ...x, closeTime: e.target.value } : x))}
                  style={{ ...inputStyle, height: 42 }} />
              </div>
            ))}
          </div>
          <button onClick={saveHours} style={{
            display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 20px',
            borderRadius: 13, background: '#F4574D', color: '#fff', fontSize: '14.5px',
            fontWeight: 800, border: 'none', cursor: 'pointer', marginTop: 18,
            boxShadow: '0 6px 16px rgba(244,87,77,.28)',
          }}>Save hours</button>
        </Section>
      </div>
    </div>
  );
}
