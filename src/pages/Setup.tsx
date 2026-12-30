import { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', height: 48, padding: '0 14px',
  border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 13,
  background: '#fff', fontSize: 15, fontWeight: 700, color: '#23253A', outline: 'none',
  transition: 'border-color .15s, box-shadow .15s',
};

const btnPrimary: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9,
  height: 52, borderRadius: 14, background: '#F4574D', color: '#fff',
  fontSize: 16, fontWeight: 800, border: 'none', cursor: 'pointer',
  boxShadow: '0 8px 20px rgba(244,87,77,.3)', width: '100%',
};

export default function Setup() {
  const { setRestaurantId } = useRestaurant();
  const [mode, setMode] = useState<'login' | 'signup-code' | 'signup-account'>('login');
  const [id, setId] = useState('');
  const [code, setCode] = useState('ENJ-');
  const [form, setForm] = useState({ name: '', type: 'cafe', address: '', latitude: '', longitude: '', phone: '' });
  const [error, setError] = useState('');

  const connect = async () => {
    setError('');
    try { await api.restaurants.get(id); setRestaurantId(id); }
    catch { setError('Restaurant not found. Check the ID.'); }
  };

  const register = async () => {
    setError('');
    try {
      const res = await api.restaurants.create({
        cognitoSub: `manager-${Date.now()}`, name: form.name, type: form.type,
        address: form.address, latitude: parseFloat(form.latitude) || 50.06,
        longitude: parseFloat(form.longitude) || 19.94, phone: form.phone || undefined,
      });
      setRestaurantId(res.id);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Registration failed'); }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#FAF1E8' }}>
      {/* Left panel — branding */}
      <div style={{
        flex: '0 0 38%', minWidth: 0,
        background: 'linear-gradient(150deg,#F4574D,#F7906B)',
        padding: '48px 40px', display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', gap: 40,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '9px 14px', boxShadow: '0 6px 18px rgba(35,37,58,.18)' }}>
            <span style={{ fontSize: 18, fontWeight: 900, color: '#23253A' }}>enjoy<span style={{ color: '#F4574D' }}>'</span>s</span>
          </div>
          <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: '1.6px', color: '#fff', background: 'rgba(255,255,255,.22)', padding: '6px 11px', borderRadius: 99 }}>BUSINESS</div>
        </div>
        <div style={{ maxWidth: 420 }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: '#fff', lineHeight: 1.06, letterSpacing: '-1px' }}>Reach thousands of hungry customers.</div>
          <div style={{ fontSize: '16.5px', fontWeight: 700, color: 'rgba(255,255,255,.88)', lineHeight: 1.4, marginTop: 14 }}>Set up your restaurant profile in minutes. Build your menu, run discounts, reward regulars.</div>
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.72)' }}>Already partnered with 240 places across Poland</div>
      </div>

      {/* Right panel — form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 40px' }}>
        <div style={{ width: '100%', maxWidth: 392 }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 6, padding: 5, background: 'rgba(35,37,58,.05)', borderRadius: 14 }}>
            <div onClick={() => setMode('login')} style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 40, borderRadius: 10,
              background: mode === 'login' ? '#fff' : 'transparent',
              color: mode === 'login' ? '#23253A' : 'rgba(35,37,58,.5)',
              boxShadow: mode === 'login' ? '0 1px 4px rgba(35,37,58,.1)' : 'none',
              fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
            }}>Connect</div>
            <div onClick={() => setMode('signup-code')} style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 40, borderRadius: 10,
              background: mode !== 'login' ? '#fff' : 'transparent',
              color: mode !== 'login' ? '#23253A' : 'rgba(35,37,58,.5)',
              boxShadow: mode !== 'login' ? '0 1px 4px rgba(35,37,58,.1)' : 'none',
              fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
            }}>Register</div>
          </div>

          {error && <div style={{ marginTop: 16, padding: '11px 14px', borderRadius: 14, background: 'rgba(244,87,77,.09)', border: '1px solid rgba(244,87,77,.25)', fontSize: 14, fontWeight: 800, color: '#F4574D' }}>{error}</div>}

          {mode === 'login' && (
            <>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px', marginTop: 24 }}>Welcome back</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6 }}>Paste your restaurant ID to continue.</div>
              <div style={{ marginTop: 24 }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, marginBottom: 7 }}>Restaurant ID</div>
                <input value={id} onChange={e => setId(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" style={inputStyle}
                  onKeyDown={e => e.key === 'Enter' && connect()} />
              </div>
              <button onClick={connect} style={{ ...btnPrimary, marginTop: 20 }}>
                Connect
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
              </button>
            </>
          )}

          {mode === 'signup-code' && (
            <>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px', marginTop: 24 }}>Enter your partner code</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6, lineHeight: 1.45 }}>We send it once your contract with Enjoy's is signed.</div>
              <div style={{ marginTop: 24 }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, marginBottom: 7 }}>Partner code</div>
                <input value={code} onChange={e => setCode(e.target.value)} placeholder="ENJ-0000-0000"
                  style={{ ...inputStyle, fontSize: 16, fontWeight: 800, letterSpacing: '1.4px' }} />
              </div>
              <button onClick={() => setMode('signup-account')} style={{ ...btnPrimary, marginTop: 20 }}>
                Continue
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
              </button>
            </>
          )}

          {mode === 'signup-account' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 22, padding: '11px 14px', borderRadius: 14, background: 'rgba(52,168,83,.09)', border: '1px solid rgba(52,168,83,.25)' }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#34A853" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="5 12.5 10 17.5 19 7"/></svg>
                <div style={{ flex: 1, fontSize: 14, fontWeight: 800 }}>Code {code} accepted</div>
                <div onClick={() => setMode('signup-code')} style={{ fontSize: 13, fontWeight: 800, color: '#F4574D', cursor: 'pointer' }}>Change</div>
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px', marginTop: 20 }}>Create your restaurant</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22 }}>
                {[{ key: 'name', label: 'Restaurant name', ph: 'Biografia' },
                  { key: 'type', label: 'Type', ph: 'cafe, pizzeria, sushi...' },
                  { key: 'address', label: 'Address', ph: 'ul. Jozefa 24, Krakow' },
                  { key: 'phone', label: 'Phone', ph: '+48 123 456 789' },
                ].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, marginBottom: 7 }}>{f.label}</div>
                    <input value={form[f.key as keyof typeof form]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.ph} style={inputStyle} />
                  </div>
                ))}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13 }}>
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.6)', marginBottom: 6 }}>Latitude</div>
                    <input value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} placeholder="50.06" style={inputStyle} />
                  </div>
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.6)', marginBottom: 6 }}>Longitude</div>
                    <input value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} placeholder="19.94" style={inputStyle} />
                  </div>
                </div>
              </div>
              <button onClick={register} style={{ ...btnPrimary, marginTop: 20 }}>
                Create account
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
