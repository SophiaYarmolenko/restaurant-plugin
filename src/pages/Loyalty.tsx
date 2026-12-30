import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Milestone } from '../types';

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box' as const, height: 46, padding: '0 14px',
  border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 12,
  fontSize: 15, fontWeight: 700, color: '#23253A', outline: 'none',
};
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const,
  color: '#23253A', marginBottom: 7,
};
const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: 24,
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};
const addBtnStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 8, height: 42, padding: '0 16px',
  borderRadius: 12, border: '1.5px dashed rgba(35,37,58,.2)', background: 'transparent',
  color: '#F4574D', fontSize: 14, fontWeight: 800, cursor: 'pointer',
};
const deleteIcon = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/><path d="M10.5 10.5v6M13.5 10.5v6"/></svg>;

const REWARD_TYPES = [
  { value: 'FREE_DISH', label: 'Free dish' },
  { value: 'PERCENTAGE', label: 'Percentage off' },
  { value: 'CUSTOM', label: 'Custom reward' },
];

const EMPTY_FORM = { visitNumber: '', rewardType: 'FREE_DISH' as Milestone['rewardType'], rewardDescription: '', rewardValue: '' };

export default function Loyalty() {
  const { restaurantId } = useRestaurant();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [form, setForm] = useState<typeof EMPTY_FORM | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const load = async () => {
    if (!restaurantId) return;
    setMilestones(await api.loyalty.milestones(restaurantId));
  };
  useEffect(() => { load(); }, [restaurantId]);

  const openForm = (m?: Milestone) => {
    if (m) {
      setEditId(m.id);
      setForm({ visitNumber: String(m.visitNumber), rewardType: m.rewardType, rewardDescription: m.rewardDescription, rewardValue: m.rewardValue ? String(m.rewardValue) : '' });
    } else {
      setEditId(null);
      setForm({ ...EMPTY_FORM });
    }
  };

  const save = async () => {
    if (!restaurantId || !form) return;
    const data = { visitNumber: parseInt(form.visitNumber), rewardType: form.rewardType, rewardDescription: form.rewardDescription, rewardValue: form.rewardValue ? parseFloat(form.rewardValue) : null };
    if (editId) await api.loyalty.updateMilestone(restaurantId, editId, data);
    else await api.loyalty.createMilestone(restaurantId, data);
    setForm(null); load();
  };

  const remove = async (id: string) => {
    if (!restaurantId || !confirm('Delete this milestone?')) return;
    await api.loyalty.deleteMilestone(restaurantId, id); load();
  };

  const f = form;

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Loyalty</div>

      {/* Milestones */}
      <div style={{ ...cardStyle, marginTop: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 900 }}>Visit milestones</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>Reward members when they reach a visit count</div>
          </div>
          <button onClick={() => openForm()} style={addBtnStyle}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add milestone
          </button>
        </div>

        {/* Milestone form */}
        {f && (
          <div style={{ marginTop: 16, padding: 20, borderRadius: 16, border: '1.5px solid rgba(35,37,58,.1)', background: 'rgba(250,241,232,.4)' }}>
            <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 14 }}>{editId ? 'Edit milestone' : 'New milestone'}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 13 }}>
              <div><div style={labelStyle}>Visit #</div><input value={f.visitNumber} onChange={e => setForm({ ...f, visitNumber: e.target.value })} placeholder="5" style={{ ...inputStyle, fontWeight: 900 }} /></div>
              <div>
                <div style={labelStyle}>Reward type</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {REWARD_TYPES.map(rt => (
                    <div key={rt.value} onClick={() => setForm({ ...f, rewardType: rt.value as Milestone['rewardType'] })} style={{
                      height: 46, padding: '0 16px', borderRadius: 12, display: 'flex', alignItems: 'center',
                      fontSize: '13.5px', fontWeight: 800, cursor: 'pointer',
                      background: f.rewardType === rt.value ? 'rgba(244,87,77,.12)' : 'transparent',
                      color: f.rewardType === rt.value ? '#F4574D' : 'rgba(35,37,58,.5)',
                      border: f.rewardType === rt.value ? '1.5px solid rgba(244,87,77,.3)' : '1.5px solid rgba(35,37,58,.13)',
                    }}>{rt.label}</div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 13 }}><div style={labelStyle}>Description</div><input value={f.rewardDescription} onChange={e => setForm({ ...f, rewardDescription: e.target.value })} placeholder="Free dessert with candle!" style={inputStyle} /></div>
            {f.rewardType === 'PERCENTAGE' && (
              <div style={{ marginTop: 13, maxWidth: 200 }}><div style={labelStyle}>Value (%)</div><input value={f.rewardValue} onChange={e => setForm({ ...f, rewardValue: e.target.value })} placeholder="20" style={{ ...inputStyle, fontWeight: 900 }} /></div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button onClick={save} style={{ height: 44, padding: '0 22px', borderRadius: 12, background: '#F4574D', color: '#fff', fontSize: '14.5px', fontWeight: 800, border: 'none', cursor: 'pointer', boxShadow: '0 6px 16px rgba(244,87,77,.28)' }}>{editId ? 'Update' : 'Create'}</button>
              <button onClick={() => setForm(null)} style={{ height: 44, padding: '0 18px', borderRadius: 12, background: '#fff', border: '1.5px solid rgba(35,37,58,.13)', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        )}

        {/* Milestone list */}
        {milestones.length === 0 && !f && (
          <div style={{ border: '1.5px dashed rgba(35,37,58,.16)', borderRadius: 16, padding: '34px 24px', marginTop: 16, textAlign: 'center' as const }}>
            <div style={{ fontSize: 15, fontWeight: 900 }}>No milestones yet</div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>Add your first milestone to start rewarding loyal customers.</div>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: milestones.length > 0 ? 16 : 0 }}>
          {milestones.map(m => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 14, border: '1px solid rgba(35,37,58,.08)', cursor: 'pointer' }} onClick={() => openForm(m)}>
              <div style={{ flex: 'none', width: 48, height: 48, borderRadius: 14, background: '#F4574D', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900 }}>{m.visitNumber}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '14.5px', fontWeight: 900 }}>{m.rewardDescription}</div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>
                  {m.rewardType === 'FREE_DISH' ? 'Free dish' : m.rewardType === 'PERCENTAGE' ? `${m.rewardValue}% off` : 'Custom reward'}
                  {' on visit #'}{m.visitNumber}
                </div>
              </div>
              <div onClick={e => { e.stopPropagation(); remove(m.id); }} style={{ flex: 'none', width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.4)', cursor: 'pointer' }}>{deleteIcon}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
