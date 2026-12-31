import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Discount, Dish } from '../types';

const card: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: '20px 20px 14px',
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
  overflow: 'hidden',
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function windowLabel(d: Discount): string {
  const days = (d.recurringDays || []).slice().sort();
  let day: string;
  if (!d.recurring || days.length === 0) {
    return d.cardTypes.join(', ');
  }
  if (days.length === 7) day = 'Every day';
  else if (days.length === 5 && !days.includes(0) && !days.includes(6)) day = 'Mon\u2013Fri';
  else if (days.length === 2 && days.includes(0) && days.includes(6)) day = 'Weekends';
  else day = days.map(i => DAY_NAMES[i]).join(', ');

  if (d.recurringStartTime && d.recurringEndTime) {
    return `${day}, ${d.recurringStartTime}\u2013${d.recurringEndTime}`;
  }
  return day;
}

function sparkPath(points: number[]): string {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  return points.map((p, j) => {
    const x = (j / (points.length - 1)) * 760;
    const y = 200 - ((p - min) / range) * (200 - 16) - 8;
    return `${j === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

function fmt(n: number): string {
  if (n >= 1000) {
    const s = String(n);
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }
  return String(n);
}

const metricsData = [
  { label: 'Profile views', value: '8\u00A0100', delta: '+12.4%', up: true, sub: 'Last 30 days', points: [30,35,32,38,36,42,40,45,43,48] },
  { label: 'QR scans', value: '109', delta: '+31.0%', up: true, sub: 'Last 30 days', points: [5,8,6,10,9,14,12,16,15,18] },
  { label: 'Menu opens', value: '4\u00A0540', delta: '\u22123.1%', up: false, sub: 'Last 30 days', points: [45,42,44,40,43,38,41,39,40,38] },
];

export default function Dashboard() {
  const { restaurantId } = useRestaurant();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);

  useEffect(() => {
    if (!restaurantId) return;
    api.discounts.list(restaurantId).then(setDiscounts);
    api.dishes.list(restaurantId).then(setDishes);
  }, [restaurantId]);

  const topDishes = dishes.slice(0, 5);

  // Generate consistent mock analytics per dish (seeded by dish name length)
  const dishStats = topDishes.map(d => ({
    ...d,
    views: 50 + Math.floor((d.name.length * 17 + d.price * 3) % 120),
    likes: 10 + Math.floor((d.name.length * 7 + d.price * 2) % 40),
  })).sort((a, b) => b.views - a.views);
  const maxViews = dishStats[0]?.views || 1;

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Dashboard</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/analytics" style={{
            display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px',
            borderRadius: 13, background: '#23253A', color: '#fff', fontSize: '14.5px',
            fontWeight: 800, textDecoration: 'none', cursor: 'pointer',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="20" x2="20" y2="20"/><polyline points="5 15 10 9 14 13 20 5"/></svg>
            View detailed analytics
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(196px, 1fr))', gap: 16, marginTop: 24 }}>
        {metricsData.map((m, i) => (
          <div key={i} style={card}>
            <div style={{ fontSize: '12.5px', fontWeight: 800, letterSpacing: '.3px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)' }}>{m.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 9 }}>
              <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-1px', lineHeight: 1, whiteSpace: 'nowrap' }}>{m.value}</div>
              {m.delta && (
                <div style={{
                  fontSize: '12.5px', fontWeight: 900, padding: '3px 8px', borderRadius: 99,
                  color: m.up ? '#2E7D5B' : '#F4574D',
                  background: m.up ? 'rgba(46,125,91,.13)' : 'rgba(244,87,77,.13)',
                }}>{m.delta}</div>
              )}
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)', marginTop: 6 }}>{m.sub}</div>
            {m.points && (
              <svg viewBox="0 0 760 200" preserveAspectRatio="none" style={{ width: '100%', height: 38, marginTop: 10, display: 'block', overflow: 'visible' }}>
                <path d={sparkPath(m.points)} fill="none" stroke="#F4574D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity="0.75" />
              </svg>
            )}
          </div>
        ))}
        {/* Active discounts metric */}
        <div style={card}>
          <div style={{ fontSize: '12.5px', fontWeight: 800, letterSpacing: '.3px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)' }}>Active discounts</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 9 }}>
            <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-1px', lineHeight: 1, whiteSpace: 'nowrap' }}>{discounts.filter(d => d.active).length}</div>
          </div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)', marginTop: 6 }}>Current</div>
        </div>
      </div>

      {/* Discounts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 20, marginTop: 24, alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ height: 1, background: 'rgba(35,37,58,.12)', marginBottom: 24 }} />
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 18, fontWeight: 900 }}>Discounts</div>
            <Link to="/discounts" style={{
              display: 'flex', alignItems: 'center', height: 36, padding: '0 15px', borderRadius: 11,
              background: '#fff', border: '1.5px solid rgba(35,37,58,.12)', fontSize: '13.5px',
              fontWeight: 800, color: '#F4574D', textDecoration: 'none', transition: 'border-color .15s',
            }}>Manage all</Link>
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 13, overflowX: 'auto', minWidth: 0, paddingBottom: 8 }}>
            {discounts.length === 0 && (
              <div style={{ ...card, flex: 'none', width: 246, padding: '34px 18px', textAlign: 'center' as const }}>
                <div style={{ fontSize: 15, fontWeight: 900 }}>No discounts yet</div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>Create your first offer</div>
              </div>
            )}
            {discounts.map(d => {
              const badge = d.discountType === 'PERCENTAGE' ? `\u2212${d.value}%` : d.discountType === 'FIXED_AMOUNT' ? `\u2212${d.value}` : 'Free';
              const isActive = d.active;
              const statusFg = isActive ? '#2E7D5B' : 'rgba(35,37,58,.5)';
              const statusBg = isActive ? 'rgba(46,125,91,.14)' : 'rgba(35,37,58,.06)';
              const statusLabel = isActive ? 'Active' : 'Inactive';
              const window = windowLabel(d);
              const scans = fmt(50 + Math.floor((d.name.length * 13 + (d.value || 0) * 7) % 250));

              return (
                <div key={d.id} style={{
                  flex: 'none', width: 246, background: '#fff', borderRadius: 18, padding: '17px 18px',
                  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
                  cursor: 'pointer', transition: 'transform .15s, box-shadow .15s',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ fontSize: 17, fontWeight: 900, color: '#fff', background: '#F4574D', padding: '5px 12px', borderRadius: 99 }}>
                      {badge}
                    </div>
                    <div style={{
                      fontSize: 11, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const,
                      color: statusFg, background: statusBg, padding: '4px 9px', borderRadius: 99,
                    }}>{statusLabel}</div>
                  </div>
                  <div style={{ fontSize: '15.5px', fontWeight: 900, marginTop: 13, lineHeight: 1.2 }}>{d.name}</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 4 }}>{window}</div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 7, fontSize: '12.5px', fontWeight: 800,
                    color: 'rgba(35,37,58,.45)', marginTop: 12, paddingTop: 12,
                    borderTop: '1px solid rgba(35,37,58,.07)',
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" />
                      <line x1="14" y1="14" x2="14" y2="17" />
                    </svg>
                    {scans} scans
                  </div>
                </div>
              );
            })}
          </div>

          {/* Most viewed dishes */}
          {dishStats.length > 0 && (
            <>
              <div style={{ height: 1, background: 'rgba(35,37,58,.12)', marginTop: 24 }} />
              <div style={{ fontSize: 18, fontWeight: 900, marginTop: 24 }}>Most viewed dishes</div>
              <div style={{ background: '#fff', borderRadius: 20, padding: '6px 20px', marginTop: 13, boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)' }}>
                {dishStats.map((d, i) => (
                  <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0' }}>
                    <div style={{ flex: 'none', width: 40, height: 40, borderRadius: 11, overflow: 'hidden', background: '#F3E9DC' }}>
                      {d.photoUrl ? (
                        <img src={d.photoUrl} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: 'rgba(35,37,58,.25)' }}>{d.name[0]}</div>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '14.5px', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.name}</div>
                      <div style={{ height: 5, borderRadius: 99, background: 'rgba(35,37,58,.07)', marginTop: 6, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', borderRadius: 99,
                          width: `${Math.round((d.views / maxViews) * 100)}%`,
                          background: i === 0 ? '#F4574D' : `rgba(244,87,77,${Math.max(0.16, 0.55 - i * 0.045).toFixed(2)})`,
                        }} />
                      </div>
                    </div>
                    <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5, fontSize: '13.5px', fontWeight: 900, color: 'rgba(35,37,58,.55)', width: 70 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
                        <circle cx="12" cy="12" r="2.6" />
                      </svg>
                      {d.views}
                    </div>
                    <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5, fontSize: '13.5px', fontWeight: 900, color: '#F4574D', width: 64 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                        <path d="M12 20s-7.5-4.9-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 11c-1.8 4.1-9.3 9-9.3 9z" />
                      </svg>
                      {d.likes}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
