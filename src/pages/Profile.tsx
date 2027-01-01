import { useState, useEffect, useRef, useCallback } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { WorkingHoursEntry } from '../types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const CONTACT_TYPES = ['Phone', 'Email'];
const SOCIAL_PLATFORMS = ['Instagram', 'Facebook', 'TikTok'];

interface ContactRow { id: number; kind: string; value: string; }
interface SocialRow { id: number; platform: string; url: string; }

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

const subLabelStyle: React.CSSProperties = {
  fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.6)', marginBottom: 6,
};

const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: 24,
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};

const deleteButtonStyle: React.CSSProperties = {
  width: 46, height: 46, borderRadius: 12,
  background: 'rgba(244,87,77,.09)', border: '1.5px solid rgba(244,87,77,.28)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: '#F4574D', cursor: 'pointer', transition: 'all .15s',
  flexShrink: 0,
};

const addButtonStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 8,
  height: 42, padding: '0 16px', borderRadius: 12,
  border: '1.5px dashed rgba(35,37,58,.2)', background: 'transparent',
  color: '#F4574D', fontSize: 14, fontWeight: 800,
  marginTop: 12, cursor: 'pointer', transition: 'all .15s',
};

const saveButtonStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 20px',
  borderRadius: 13, background: '#F4574D', color: '#fff', fontSize: '14.5px',
  fontWeight: 800, border: 'none', cursor: 'pointer',
  boxShadow: '0 6px 16px rgba(244,87,77,.28)',
};

const bottomSaveButtonStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 8, height: 48, padding: '0 24px',
  borderRadius: 13, background: '#F4574D', color: '#fff', fontSize: 15,
  fontWeight: 800, border: 'none', cursor: 'pointer',
  boxShadow: '0 6px 16px rgba(244,87,77,.28)',
};

const closedToggleBase: React.CSSProperties = {
  flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: 110, height: 40, borderRadius: 11,
  background: 'rgba(244,87,77,.09)', border: '1.5px solid rgba(244,87,77,.28)',
  color: '#F4574D', fontSize: 13, fontWeight: 800,
  cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .15s',
};

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16" /><path d="M9 7V4.5h6V7" /><path d="M6.5 7l1 12.5h9L17.5 7" /><path d="M10.5 10.5v6M13.5 10.5v6" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function DropdownSelect({ value, options, onChange, width }: {
  value: string; options: string[]; onChange: (v: string) => void; width?: number | string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', minWidth: 0, width: width ?? 172 }}>
      <div onClick={() => setOpen(!open)} style={{
        display: 'flex', alignItems: 'center', gap: 10, height: 46, padding: '0 12px 0 14px',
        border: `1.5px solid ${open ? '#F4574D' : 'rgba(35,37,58,.13)'}`,
        borderRadius: 12, background: '#fff', cursor: 'pointer',
        boxShadow: open ? '0 0 0 3px rgba(244,87,77,.14)' : 'none',
        transition: 'border-color .15s, box-shadow .15s',
      }}>
        <div style={{
          flex: 1, minWidth: 0, fontSize: 15, fontWeight: 800,
          color: value ? '#23253A' : 'rgba(35,37,58,.35)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {value || 'Select...'}
        </div>
        <div style={{
          flex: 'none', width: 24, height: 24, borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(35,37,58,.5)',
          transform: `rotate(${open ? '180deg' : '0deg'})`,
          transition: 'transform .18s ease',
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9.5 12 15.5 18 9.5" />
          </svg>
        </div>
      </div>
      {open && (
        <div style={{
          position: 'absolute', top: 52, left: 0, right: 0, zIndex: 30,
          background: '#fff', borderRadius: 16, border: '1px solid rgba(35,37,58,.08)',
          boxShadow: '0 16px 40px rgba(21,22,34,.18)', padding: 6,
          maxHeight: 266, overflowY: 'auto', animation: 'enjIn .14s ease both',
        }}>
          {options.map(opt => (
            <div key={opt} onClick={() => { onChange(opt); setOpen(false); }} style={{
              display: 'flex', alignItems: 'center', gap: 10, height: 40, padding: '0 11px',
              borderRadius: 10,
              background: opt === value ? 'rgba(244,87,77,.08)' : 'transparent',
              fontSize: '14.5px', fontWeight: 800,
              color: opt === value ? '#F4574D' : '#23253A',
              cursor: 'pointer', transition: 'background .12s',
            }}>
              <div style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{opt}</div>
              {opt === value && (
                <svg style={{ flexShrink: 0 }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F4574D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="5 12.5 10 17.5 19 7" />
                </svg>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Section({ title, subtitle, icon, defaultOpen = true, children }: {
  title: string; subtitle?: string; icon?: React.ReactNode; defaultOpen?: boolean; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={cardStyle}>
      <div onClick={() => setOpen(!open)} style={{ display: 'flex', alignItems: 'center', gap: icon ? 11 : 14, cursor: 'pointer' }}>
        {icon && (
          <div style={{ flex: 'none', width: 34, height: 34, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 900 }}>{title}</div>
          {subtitle && <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>{subtitle}</div>}
        </div>
        <div style={{
          flex: 'none', width: 34, height: 34, borderRadius: 11,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(35,37,58,.4)',
          transform: `rotate(${open ? '0' : '-90deg'})`, transition: 'transform .18s ease',
        }}>
          <ChevronIcon />
        </div>
      </div>
      {open && <div style={{ marginTop: 18 }}>{children}</div>}
    </div>
  );
}

export default function Profile() {
  const { restaurant, restaurantId, refresh } = useRestaurant();
  const [form, setForm] = useState({
    name: '', type: '', address: '',
    coverPhotoUrl: '', phone: '', loyaltyEnabled: false,
    currency: 'PLN',
    street: '', building: '', city: '', postCode: '', country: 'Poland', mapsLink: '',
  });
  const [hours, setHours] = useState<(WorkingHoursEntry & { closed?: boolean })[]>(
    DAYS.map((_, i) => ({ dayOfWeek: i, openTime: '09:00', closeTime: '22:00', closed: false }))
  );
  const [contacts, setContacts] = useState<ContactRow[]>([
    { id: 1, kind: 'Phone', value: '' },
  ]);
  const [socials, setSocials] = useState<SocialRow[]>([]);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [nextContactId, setNextContactId] = useState(2);
  const [nextSocialId, setNextSocialId] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (restaurant) {
      // Parse existing address into separate fields if possible
      const addrParts = (restaurant.address || '').split(',').map(s => s.trim());
      setForm({
        name: restaurant.name, type: restaurant.type,
        address: restaurant.address,
        coverPhotoUrl: restaurant.coverPhotoUrl || '', phone: restaurant.phone || '',
        loyaltyEnabled: restaurant.loyaltyEnabled,
        currency: 'PLN',
        street: addrParts[0] || '',
        building: addrParts[1] || '',
        city: addrParts[2] || '',
        postCode: addrParts[3] || '',
        country: 'Poland',
        mapsLink: '',
      });
      // Pre-populate the phone contact row
      if (restaurant.phone) {
        setContacts([{ id: 1, kind: 'Phone', value: restaurant.phone }]);
      }
    }
    if (restaurantId) {
      api.restaurants.getHours(restaurantId).then(h => {
        if (h.length > 0) setHours(h.map(entry => ({ ...entry, closed: false })));
      });
    }
  }, [restaurant, restaurantId]);

  const showMsg = (text: string) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };

  const saveProfile = async () => {
    if (!restaurantId) return;
    // Compose address from fields
    const composedAddress = [form.street, form.building, form.city, form.postCode].filter(Boolean).join(', ');
    // Find the first phone contact for the phone field
    const phoneContact = contacts.find(c => c.kind === 'Phone');
    try {
      await api.restaurants.update(restaurantId, {
        name: form.name,
        type: form.type,
        address: composedAddress,
        phone: phoneContact?.value || form.phone,
        loyaltyEnabled: form.loyaltyEnabled,
      });
      await refresh();
      showMsg('Profile saved');
    } catch (e: unknown) { showMsg(e instanceof Error ? e.message : 'Error'); }
  };

  const saveAll = async () => {
    if (!restaurantId) return;
    try {
      await saveProfile();
      // Also save hours (only the non-closed ones, closed ones get empty times)
      const hoursPayload = hours.map(h => ({
        dayOfWeek: h.dayOfWeek,
        openTime: h.closed ? '00:00' : h.openTime,
        closeTime: h.closed ? '00:00' : h.closeTime,
      }));
      const result = await api.restaurants.setHours(restaurantId, hoursPayload);
      setHours(result.map((entry, idx) => ({ ...entry, closed: hours[idx]?.closed || false })));
      showMsg('All changes saved');
    } catch (e: unknown) { showMsg(e instanceof Error ? e.message : 'Error'); }
  };

  const handleUpload = useCallback(async (file: File) => {
    if (!restaurantId) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const API = import.meta.env.VITE_API_URL || '';
      const token = localStorage.getItem('enjoys_id_token');
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API}/api/v1/admin/restaurants/${restaurantId}/cover-photo`, {
        method: 'POST', body: formData, headers,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      setForm(f => ({ ...f, coverPhotoUrl: data.url }));
      await refresh();
      showMsg('Cover photo updated!');
    } catch { showMsg('Upload failed. Max 10 MB, JPEG/PNG/WebP only.'); }
    setUploading(false);
  }, [restaurantId, refresh]);

  const addContact = () => {
    setContacts([...contacts, { id: nextContactId, kind: 'Phone', value: '' }]);
    setNextContactId(nextContactId + 1);
  };
  const removeContact = (id: number) => setContacts(contacts.filter(c => c.id !== id));
  const updateContact = (id: number, field: keyof ContactRow, val: string) =>
    setContacts(contacts.map(c => c.id === id ? { ...c, [field]: val } : c));

  const addSocial = () => {
    setSocials([...socials, { id: nextSocialId, platform: 'Instagram', url: '' }]);
    setNextSocialId(nextSocialId + 1);
  };
  const removeSocial = (id: number) => setSocials(socials.filter(s => s.id !== id));
  const updateSocial = (id: number, field: keyof SocialRow, val: string) =>
    setSocials(socials.map(s => s.id === id ? { ...s, [field]: val } : s));

  const toggleClosed = (idx: number) => {
    setHours(h => h.map((x, i) => i === idx ? { ...x, closed: !x.closed } : x));
  };

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Public restaurant profile</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>What members see on the app's main screen. Changes are live immediately.</div>
        </div>
        <button onClick={saveAll} style={saveButtonStyle}>Save changes</button>
      </div>

      {msg && (
        <div style={{ marginTop: 16, padding: '11px 14px', borderRadius: 14, background: 'rgba(52,168,83,.09)', border: '1px solid rgba(52,168,83,.25)', fontSize: 14, fontWeight: 800, color: '#1B8553' }}>{msg}</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 24, marginTop: 26, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* ---- Basics ---- */}
          <Section title="Basics">
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 46px', gap: 10 }}>
              <div>
                <div style={labelStyle}>Restaurant name</div>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} />
              </div>
            </div>

            <div style={{ marginTop: 16, maxWidth: 200 }}>
              <div style={labelStyle}>Currency</div>
              <DropdownSelect value={form.currency} options={['PLN', 'EUR', 'USD', 'GBP', 'CHF']}
                onChange={v => setForm({ ...form, currency: v })} width="100%" />
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 9, marginBottom: 9 }}>
                <div style={labelStyle}>Type</div>
              </div>
              <input value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} placeholder="cafe, pizzeria, sushi, bar..." style={inputStyle} />
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ ...labelStyle, marginBottom: 9 }}>Address</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', gap: 13 }}>
                <div>
                  <div style={subLabelStyle}>Street</div>
                  <input value={form.street} onChange={e => setForm({ ...form, street: e.target.value })}
                    placeholder="ul. Jozefa" style={inputStyle} />
                </div>
                <div>
                  <div style={subLabelStyle}>Building / unit</div>
                  <input value={form.building} onChange={e => setForm({ ...form, building: e.target.value })}
                    placeholder="24" style={inputStyle} />
                </div>
                <div>
                  <div style={subLabelStyle}>City</div>
                  <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                    placeholder="Krakow" style={inputStyle} />
                </div>
                <div>
                  <div style={subLabelStyle}>Post code</div>
                  <input value={form.postCode} onChange={e => setForm({ ...form, postCode: e.target.value })}
                    placeholder="31-056" style={inputStyle} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={subLabelStyle}>Country</div>
                  <DropdownSelect value={form.country}
                    options={['Poland', 'Germany', 'France', 'United Kingdom', 'Switzerland', 'Ukraine']}
                    onChange={v => setForm({ ...form, country: v })} width="100%" />
                </div>
              </div>
              <div style={{ marginTop: 13 }}>
                <div style={subLabelStyle}>Link to Google Maps</div>
                <input value={form.mapsLink} onChange={e => setForm({ ...form, mapsLink: e.target.value })}
                  placeholder="https://maps.app.goo.gl/..." style={inputStyle} />
              </div>
            </div>
          </Section>

          {/* ---- Contact information ---- */}
          <Section
            title="Contact information"
            subtitle="Shown in the &quot;Contact&quot; tab on your app page."
            icon={
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'rgba(244,87,77,.11)', color: '#F4574D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5L14.5 12l4 1.5v3a2 2 0 0 1-2.2 2A14 14 0 0 1 4 7.7 2 2 0 0 1 5.5 4z" />
                </svg>
              </div>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {contacts.map(c => (
                <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '172px minmax(0,1fr) 46px', gap: 10, alignItems: 'center' }}>
                  <DropdownSelect value={c.kind} options={CONTACT_TYPES}
                    onChange={v => updateContact(c.id, 'kind', v)} />
                  <input value={c.value}
                    onChange={e => updateContact(c.id, 'value', e.target.value)}
                    placeholder={c.kind === 'Phone' ? '+48 123 456 789' : 'hello@restaurant.com'}
                    style={inputStyle} />
                  <button onClick={() => removeContact(c.id)} style={deleteButtonStyle}>
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={addContact} style={addButtonStyle}>
              <PlusIcon /> Add contact method
            </button>
          </Section>

          {/* ---- Social media ---- */}
          <Section
            title="Social media"
            subtitle={`Grouped under "Follow ${form.name}" in the app.`}
            icon={
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'rgba(52,120,246,.11)', color: '#3478F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3.4" /><path d="M12 4.2A7.8 7.8 0 0 0 4.2 12" /><rect x="4" y="4" width="16" height="16" rx="5" />
                </svg>
              </div>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {socials.map(s => (
                <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '172px minmax(0,1fr) 46px', gap: 10, alignItems: 'center' }}>
                  <DropdownSelect value={s.platform} options={SOCIAL_PLATFORMS}
                    onChange={v => updateSocial(s.id, 'platform', v)} />
                  <input value={s.url}
                    onChange={e => updateSocial(s.id, 'url', e.target.value)}
                    placeholder={s.platform === 'Instagram' ? 'https://instagram.com/...' : s.platform === 'Facebook' ? 'https://facebook.com/...' : 'https://tiktok.com/@...'}
                    style={inputStyle} />
                  <button onClick={() => removeSocial(s.id)} style={deleteButtonStyle}>
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={addSocial} style={addButtonStyle}>
              <PlusIcon /> Add social network
            </button>
          </Section>

          {/* ---- Cover photo ---- */}
          <Section title="Cover photo" subtitle="Shown at the top of your card and page.">
            <div style={{ display: 'flex', gap: 16 }}>
              {/* Current photo */}
              <div style={{
                flex: 'none', width: 264, height: 158, borderRadius: 16, overflow: 'hidden',
                background: '#F3E9DC', position: 'relative',
              }}>
                {form.coverPhotoUrl ? (
                  <img src={form.coverPhotoUrl} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.3)', fontSize: 14, fontWeight: 800 }}>
                    No cover photo
                  </div>
                )}
                {form.coverPhotoUrl && (
                  <div style={{
                    position: 'absolute', inset: 'auto 0 0 0',
                    display: 'flex', gap: 8, padding: 10,
                    background: 'linear-gradient(180deg,transparent,rgba(21,22,34,.5))',
                  }}>
                    <div onClick={() => setForm(f => ({ ...f, coverPhotoUrl: '' }))} style={{
                      fontSize: '12.5px', fontWeight: 800, color: '#F4574D',
                      background: 'rgba(255,255,255,.94)', padding: '6px 11px', borderRadius: 99, cursor: 'pointer',
                    }}>Remove</div>
                  </div>
                )}
              </div>

              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => {
                  e.preventDefault();
                  setDragOver(false);
                  const file = e.dataTransfer.files[0];
                  if (file && (file.type === 'image/jpeg' || file.type === 'image/png')) {
                    handleUpload(file);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  flex: 1, border: `1.5px dashed ${dragOver ? '#F4574D' : 'rgba(35,37,58,.2)'}`,
                  borderRadius: 16, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 6,
                  cursor: uploading ? 'wait' : 'pointer', transition: 'all .15s',
                  background: dragOver ? 'rgba(244,87,77,.04)' : 'transparent',
                  minHeight: 158,
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F4574D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 17V5" /><polyline points="7 10 12 5 17 10" /><path d="M4 17v2h16v-2" />
                </svg>
                <div style={{ fontSize: 14, fontWeight: 800 }}>
                  {uploading ? 'Uploading...' : 'Drop a new photo here'}
                </div>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)' }}>
                  JPG or PNG &middot; min 1200&times;800
                </div>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" style={{ display: 'none' }}
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(file);
                  }}
                />
              </div>
            </div>
          </Section>

          {/* ---- Working hours ---- */}
          <Section title="Working hours">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {hours.map((entry, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ flex: 1, fontSize: '14.5px', fontWeight: 800, color: entry.closed ? 'rgba(35,37,58,.45)' : '#23253A' }}>
                    {DAYS[idx]}
                  </div>
                  {!entry.closed ? (
                    <>
                      <input type="time" value={entry.openTime}
                        onChange={e => setHours(h => h.map((x, i) => i === idx ? { ...x, openTime: e.target.value } : x))}
                        style={{ boxSizing: 'border-box', height: 40, padding: '0 10px', border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 11, fontSize: 14, fontWeight: 800, color: '#23253A', outline: 'none' }} />
                      <div style={{ fontSize: 14, fontWeight: 800, color: 'rgba(35,37,58,.35)' }}>&ndash;</div>
                      <input type="time" value={entry.closeTime}
                        onChange={e => setHours(h => h.map((x, i) => i === idx ? { ...x, closeTime: e.target.value } : x))}
                        style={{ boxSizing: 'border-box', height: 40, padding: '0 10px', border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 11, fontSize: 14, fontWeight: 800, color: '#23253A', outline: 'none' }} />
                    </>
                  ) : (
                    <div style={{ flex: 'none', width: 181, fontSize: '13.5px', fontWeight: 800, color: 'rgba(35,37,58,.45)', textAlign: 'center' }}>
                      Closed all day
                    </div>
                  )}
                  <button onClick={() => toggleClosed(idx)} style={closedToggleBase}>
                    {entry.closed ? 'Open' : 'Closed'}
                  </button>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ---- Bottom Save button ---- */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
          <button onClick={saveAll} style={bottomSaveButtonStyle}>Save changes</button>
        </div>
      </div>
    </div>
  );
}
