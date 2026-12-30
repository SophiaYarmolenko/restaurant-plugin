import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Discount, Dish } from '../types';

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

const CARD_TYPES = ['ALL', 'MEMBER', 'STUDENT', 'PENSIONER', 'BUSINESS'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EMPTY = {
  name: '', description: '', discountType: 'PERCENTAGE' as Discount['discountType'],
  value: '', cardTypes: ['ALL'], startAt: '', endAt: '',
  recurring: false, recurringDays: [] as number[],
  recurringStartTime: '', recurringEndTime: '', dishIds: [] as string[],
};

export default function Discounts() {
  const { restaurantId } = useRestaurant();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  const load = async () => {
    if (!restaurantId) return;
    const [d, ds] = await Promise.all([api.discounts.list(restaurantId), api.dishes.list(restaurantId)]);
    setDiscounts(d); setDishes(ds);
  };
  useEffect(() => { load(); }, [restaurantId]);

  const openForm = (d?: Discount) => {
    if (d) {
      setEditId(d.id);
      setForm({
        name: d.name, description: d.description || '', discountType: d.discountType,
        value: d.value ? String(d.value) : '', cardTypes: d.cardTypes,
        startAt: d.startAt ? d.startAt.slice(0, 16) : '', endAt: d.endAt ? d.endAt.slice(0, 16) : '',
        recurring: d.recurring, recurringDays: d.recurringDays || [],
        recurringStartTime: d.recurringStartTime || '', recurringEndTime: d.recurringEndTime || '',
        dishIds: d.dishIds || [],
      });
    } else { setEditId(null); setForm({ ...EMPTY }); }
  };

  const save = async () => {
    if (!restaurantId || !form) return;
    const data = {
      name: form.name, description: form.description || null, discountType: form.discountType,
      value: form.value ? parseFloat(form.value) : null, cardTypes: form.cardTypes,
      startAt: form.startAt ? new Date(form.startAt).toISOString() : new Date().toISOString(),
      endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
      recurring: form.recurring, recurringDays: form.recurringDays,
      recurringStartTime: form.recurringStartTime || null, recurringEndTime: form.recurringEndTime || null,
      dishIds: form.dishIds, active: true,
    };
    if (editId) await api.discounts.update(restaurantId, editId, data);
    else await api.discounts.create(restaurantId, data);
    setForm(null); load();
  };

  const remove = async (id: string) => {
    if (!restaurantId || !confirm('Delete this discount?')) return;
    await api.discounts.delete(restaurantId, id); load();
  };

  const toggleIn = (arr: string[], val: string) => arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];
  const toggleDay = (day: number) => { if (!form) return; setForm({ ...form, recurringDays: form.recurringDays.includes(day) ? form.recurringDays.filter(d => d !== day) : [...form.recurringDays, day] }); };
  const f = form;

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Discounts</div>
        {!f && (
          <button onClick={() => openForm()} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 20px',
            borderRadius: 13, border: '1.5px dashed rgba(35,37,58,.2)', background: 'transparent',
            color: '#F4574D', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create discount
          </button>
        )}
      </div>

      {/* Editor */}
      {f && (
        <div style={{ ...cardStyle, marginTop: 20 }}>
          <div style={{ fontSize: 19, fontWeight: 900, marginBottom: 18 }}>{editId ? 'Edit discount' : 'New discount'}</div>
          <div><div style={labelStyle}>Name</div><input value={f.name} onChange={e => setForm({ ...f, name: e.target.value })} placeholder="-20% Student Lunch" style={inputStyle} /></div>
          <div style={{ marginTop: 14 }}><div style={labelStyle}>Description</div><textarea value={f.description} onChange={e => setForm({ ...f, description: e.target.value })} rows={2} style={{ ...inputStyle, height: 'auto', padding: '11px 14px', resize: 'none' as const, lineHeight: 1.45 }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13, marginTop: 14 }}>
            <div>
              <div style={labelStyle}>Type</div>
              <select value={f.discountType} onChange={e => setForm({ ...f, discountType: e.target.value as Discount['discountType'] })} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="PERCENTAGE">Percentage</option><option value="FIXED_AMOUNT">Fixed Amount</option><option value="FREE_ITEM">Free Item</option>
              </select>
            </div>
            <div><div style={labelStyle}>Value</div><input value={f.value} onChange={e => setForm({ ...f, value: e.target.value })} placeholder={f.discountType === 'PERCENTAGE' ? '20' : '10.00'} style={{ ...inputStyle, fontWeight: 900 }} /></div>
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={labelStyle}>Card types</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CARD_TYPES.map(ct => {
                const active = f.cardTypes.includes(ct);
                return (
                  <div key={ct} onClick={() => { const next = toggleIn(f.cardTypes, ct); setForm({ ...f, cardTypes: next.length > 0 ? next : ['ALL'] }); }} style={{
                    height: 36, padding: '0 15px', borderRadius: 99, display: 'flex', alignItems: 'center',
                    fontSize: '13.5px', fontWeight: 800, cursor: 'pointer',
                    background: active ? 'rgba(244,87,77,.12)' : 'transparent',
                    color: active ? '#F4574D' : 'rgba(35,37,58,.5)',
                    border: active ? '1.5px solid rgba(244,87,77,.3)' : '1.5px solid rgba(35,37,58,.13)',
                  }}>{ct}</div>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13, marginTop: 14 }}>
            <div><div style={labelStyle}>Start</div><input type="datetime-local" value={f.startAt} onChange={e => setForm({ ...f, startAt: e.target.value })} style={inputStyle} /></div>
            <div><div style={labelStyle}>End (optional)</div><input type="datetime-local" value={f.endAt} onChange={e => setForm({ ...f, endAt: e.target.value })} style={inputStyle} /></div>
          </div>
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(35,37,58,.08)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '14.5px', fontWeight: 800, cursor: 'pointer' }}>
              <input type="checkbox" checked={f.recurring} onChange={e => setForm({ ...f, recurring: e.target.checked })} style={{ width: 18, height: 18, accentColor: '#F4574D' }} />
              Recurring schedule
            </label>
            {f.recurring && (
              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {DAY_NAMES.map((name, i) => (
                    <div key={i} onClick={() => toggleDay(i)} style={{
                      width: 42, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '12.5px', fontWeight: 900, cursor: 'pointer',
                      background: f.recurringDays.includes(i) ? '#F4574D' : 'transparent',
                      color: f.recurringDays.includes(i) ? '#fff' : 'rgba(35,37,58,.5)',
                      border: f.recurringDays.includes(i) ? '1.5px solid #F4574D' : '1.5px solid rgba(35,37,58,.13)',
                    }}>{name}</div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10 }}>
                  <input type="time" value={f.recurringStartTime} onChange={e => setForm({ ...f, recurringStartTime: e.target.value })} style={{ ...inputStyle, width: 'auto', height: 42 }} />
                  <span style={{ color: 'rgba(35,37,58,.3)', fontWeight: 700 }}>-</span>
                  <input type="time" value={f.recurringEndTime} onChange={e => setForm({ ...f, recurringEndTime: e.target.value })} style={{ ...inputStyle, width: 'auto', height: 42 }} />
                </div>
              </div>
            )}
          </div>
          {dishes.length > 0 && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(35,37,58,.08)' }}>
              <div style={labelStyle}>Applies to dishes (optional)</div>
              <div style={{ maxHeight: 160, overflowY: 'auto', border: '1.5px solid rgba(35,37,58,.1)', borderRadius: 14, padding: 10 }}>
                {dishes.map(d => (
                  <label key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px', fontSize: '14.5px', fontWeight: 700, cursor: 'pointer' }}>
                    <input type="checkbox" checked={f.dishIds.includes(d.id)} onChange={() => setForm({ ...f, dishIds: toggleIn(f.dishIds, d.id) })} style={{ width: 18, height: 18, accentColor: '#F4574D' }} />
                    <span>{d.name}</span>
                    <span style={{ marginLeft: 'auto', fontSize: '12.5px', fontWeight: 800, color: 'rgba(35,37,58,.4)' }}>{d.price} PLN</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button onClick={save} style={{
              height: 44, padding: '0 22px', borderRadius: 12, background: '#F4574D', color: '#fff',
              fontSize: '14.5px', fontWeight: 800, border: 'none', cursor: 'pointer',
              boxShadow: '0 6px 16px rgba(244,87,77,.28)',
            }}>{editId ? 'Update' : 'Create'}</button>
            <button onClick={() => setForm(null)} style={{
              height: 44, padding: '0 18px', borderRadius: 12, background: '#fff',
              border: '1.5px solid rgba(35,37,58,.13)', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
            }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Discount list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
        {discounts.length === 0 && !f && (
          <div style={{ ...cardStyle, padding: '40px 24px', textAlign: 'center' as const }}>
            <div style={{ fontSize: 17, fontWeight: 900 }}>No discounts yet</div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6 }}>Create your first offer and it will appear in the app instantly.</div>
          </div>
        )}
        {discounts.map(d => (
          <div key={d.id} style={{ ...cardStyle, padding: '17px 20px', cursor: 'pointer' }} onClick={() => openForm(d)}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#fff', background: '#F4574D', padding: '5px 14px', borderRadius: 99, whiteSpace: 'nowrap' as const }}>
                  {d.discountType === 'PERCENTAGE' ? `-${d.value}%` : d.discountType === 'FIXED_AMOUNT' ? `-${d.value} PLN` : 'Free item'}
                </div>
                <div>
                  <div style={{ fontSize: '15.5px', fontWeight: 900 }}>{d.name}</div>
                  {d.description && <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>{d.description}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  fontSize: 11, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const,
                  padding: '4px 10px', borderRadius: 99,
                  color: d.active ? '#1B8553' : 'rgba(35,37,58,.5)',
                  background: d.active ? 'rgba(52,168,83,.12)' : 'rgba(35,37,58,.06)',
                }}>{d.active ? 'Active' : 'Inactive'}</div>
                <div onClick={e => { e.stopPropagation(); remove(d.id); }} style={{
                  width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(35,37,58,.4)', cursor: 'pointer',
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/></svg>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              {d.cardTypes.map(ct => (
                <span key={ct} style={{ fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.45)', background: 'rgba(35,37,58,.06)', padding: '3px 9px', borderRadius: 99 }}>{ct}</span>
              ))}
              {d.recurring && <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#F4574D', background: 'rgba(244,87,77,.1)', padding: '3px 9px', borderRadius: 99 }}>Recurring</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
