import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Milestone, Discount } from '../types';

const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: 24,
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};

export default function Loyalty() {
  const { restaurantId } = useRestaurant();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [loyaltyOn, setLoyaltyOn] = useState(true);

  const load = async () => {
    if (!restaurantId) return;
    const [ms, ds] = await Promise.all([
      api.loyalty.milestones(restaurantId),
      api.discounts.list(restaurantId),
    ]);
    setMilestones(ms);
    setDiscounts(ds);
  };
  useEffect(() => { load(); }, [restaurantId]);

  const remove = async (id: string) => {
    if (!restaurantId || !confirm('Delete this milestone?')) return;
    await api.loyalty.deleteMilestone(restaurantId, id);
    load();
  };

  const addMilestone = async () => {
    if (!restaurantId) return;
    const nextVisit = milestones.length > 0 ? Math.max(...milestones.map(m => m.visitNumber)) + 5 : 5;
    await api.loyalty.createMilestone(restaurantId, {
      visitNumber: nextVisit,
      rewardType: 'FREE_DISH',
      rewardDescription: '',
      rewardValue: null,
    });
    load();
  };

  const sorted = [...milestones].sort((a, b) => a.visitNumber - b.visitNumber);

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Loyalty</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>One stamp per scanned visit. Rewards unlock automatically.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ textAlign: 'right' as const }}>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)' }}>{loyaltyOn ? 'Enabled' : 'Disabled'}</div>
          </div>
          <div onClick={() => setLoyaltyOn(!loyaltyOn)} style={{ cursor: 'pointer' }}>
            <div style={{
              width: 52, height: 30, borderRadius: 99, position: 'relative' as const, transition: 'background .2s',
              background: loyaltyOn ? '#F4574D' : 'rgba(35,37,58,.2)',
            }}>
              <div style={{
                position: 'absolute' as const, top: 3, left: loyaltyOn ? 25 : 3,
                width: 24, height: 24, borderRadius: '50%', background: '#fff',
                boxShadow: '0 2px 6px rgba(35,37,58,.25)', transition: 'left .2s',
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* Loyalty ON state */}
      {loyaltyOn && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 24, marginTop: 26, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={cardStyle}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>Milestones</div>
              <div style={{ display: 'flex', flexDirection: 'column', marginTop: 18 }}>
                {sorted.map((m, i) => (
                  <div key={m.id} style={{ display: 'flex', gap: 16 }}>
                    {/* Left column: visit badge + connecting line */}
                    <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', width: 56 }}>
                      <div style={{
                        width: 56, height: 56, borderRadius: 18, background: '#F4574D', color: '#fff',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 6px 16px rgba(244,87,77,.3)',
                      }}>
                        <div style={{ fontSize: 19, fontWeight: 900, lineHeight: 1 }}>{m.visitNumber}</div>
                        <div style={{ fontSize: 8, fontWeight: 900, letterSpacing: '.7px', opacity: 0.85 }}>VISIT</div>
                      </div>
                      {i < sorted.length - 1 && (
                        <div style={{ flex: 1, width: 3, background: 'rgba(244,87,77,.15)', margin: '6px 0' }} />
                      )}
                    </div>
                    {/* Right column: reward card */}
                    <div style={{ flex: 1, minWidth: 0, paddingBottom: 16 }}>
                      <div style={{ background: '#FAF1E8', borderRadius: 16, padding: 16 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 78px 34px', gap: 12, alignItems: 'end' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)', marginBottom: 6, whiteSpace: 'nowrap' }}>Reward discount</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 42, padding: '0 12px 0 14px', border: '1.5px solid rgba(35,37,58,.12)', borderRadius: 11, background: '#fff' }}>
                              <div style={{ flex: 1, minWidth: 0, fontSize: '14.5px', fontWeight: 800, color: m.rewardDescription ? '#23253A' : 'rgba(35,37,58,.35)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {m.rewardDescription || 'Select discount...'}
                              </div>
                              <div style={{ flex: 'none', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.5)' }}>
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9.5 12 15.5 18 9.5" /></svg>
                              </div>
                            </div>
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)', marginBottom: 6, whiteSpace: 'nowrap' }}>Visit</div>
                            <input readOnly value={m.visitNumber} style={{
                              width: '100%', boxSizing: 'border-box' as const, height: 42, padding: '0 11px',
                              border: '1.5px solid rgba(35,37,58,.12)', borderRadius: 11, background: '#fff',
                              fontSize: '14.5px', fontWeight: 900, color: '#23253A', outline: 'none',
                            }} />
                          </div>
                          <div onClick={() => remove(m.id)} style={{
                            width: 42, height: 42, borderRadius: 11, background: 'rgba(244,87,77,.09)',
                            border: '1.5px solid rgba(244,87,77,.28)', color: '#F4574D',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', boxSizing: 'border-box' as const, transition: 'all .15s',
                          }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16" /><path d="M9 7V4.5h6V7" /><path d="M6.5 7l1 12.5h9L17.5 7" /><path d="M10.5 10.5v6M13.5 10.5v6" /></svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Add milestone button */}
              <div onClick={addMilestone} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9,
                height: 52, borderRadius: 16, border: '1.5px dashed rgba(35,37,58,.2)',
                color: '#F4574D', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer', transition: 'all .15s',
              }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                Add milestone
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loyalty OFF state */}
      {!loyaltyOn && (
        <div style={{ background: '#fff', borderRadius: 20, border: '1.5px dashed rgba(35,37,58,.16)', padding: '60px 30px', marginTop: 26, textAlign: 'center' as const }}>
          <div style={{
            width: 58, height: 58, borderRadius: 18, background: 'rgba(244,87,77,.1)', color: '#F4574D',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7.5-4.9-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 11c-1.8 4.1-9.3 9-9.3 9z" /></svg>
          </div>
          <div style={{ fontSize: 20, fontWeight: 900, marginTop: 16 }}>Loyalty is off</div>
          <div style={{ fontSize: '14.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6, maxWidth: 400, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.45 }}>
            The loyalty card is hidden from guests in the app. Turn it on to start stamping visits and set your milestones.
          </div>
          <div onClick={() => setLoyaltyOn(true)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, height: 46, padding: '0 22px',
            borderRadius: 13, background: '#F4574D', color: '#fff', fontSize: 15, fontWeight: 800,
            marginTop: 22, boxShadow: '0 6px 16px rgba(244,87,77,.28)', cursor: 'pointer',
          }}>
            Enable loyalty program
          </div>
        </div>
      )}
    </div>
  );
}
