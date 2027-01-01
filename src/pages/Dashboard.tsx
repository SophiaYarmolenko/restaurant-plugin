import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { AnalyticsDashboard, Discount, Dish } from '../types';
import { useTranslation } from '../i18n';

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

function fmt(n: number): string {
  if (n >= 1000) {
    const s = String(n);
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }
  return String(n);
}

export default function Dashboard() {
  const { restaurantId } = useRestaurant();
  const { t } = useTranslation();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsDashboard | null>(null);

  useEffect(() => {
    if (!restaurantId) return;
    api.discounts.list(restaurantId).then(setDiscounts);
    api.dishes.list(restaurantId).then(setDishes);
    api.analytics.dashboard(restaurantId).then(setAnalytics);
  }, [restaurantId]);

  const topDishes = [...dishes].sort((a, b) => b.price - a.price).slice(0, 5);

  const metricsData = [
    { label: t('dashboard.profileViews'), value: analytics ? fmt(analytics.totalProfileViews) : '\u2014', sub: t('dashboard.last30days') },
    { label: t('dashboard.qrScans'), value: analytics ? fmt(analytics.totalQrScans) : '\u2014', sub: t('dashboard.last30days') },
    { label: t('dashboard.menuOpens'), value: analytics ? fmt(analytics.totalMenuOpens) : '\u2014', sub: t('dashboard.last30days') },
  ];

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>{t('dashboard.title')}</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/analytics" style={{
            display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px',
            borderRadius: 13, background: '#23253A', color: '#fff', fontSize: '14.5px',
            fontWeight: 800, textDecoration: 'none', cursor: 'pointer',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="20" x2="20" y2="20"/><polyline points="5 15 10 9 14 13 20 5"/></svg>
            {t('dashboard.viewAnalytics')}
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(196px, 1fr))', gap: 16, marginTop: 24 }}>
        {metricsData.map((m, i) => (
          <div key={i} style={card}>
            <div style={{ fontSize: '12.5px', fontWeight: 800, letterSpacing: '.3px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)' }}>{m.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 9 }}>
              <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-1px', lineHeight: 1, whiteSpace: 'nowrap' }}>{m.value}</div>
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)', marginTop: 6 }}>{m.sub}</div>
          </div>
        ))}
        <div style={card}>
          <div style={{ fontSize: '12.5px', fontWeight: 800, letterSpacing: '.3px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)' }}>{t('dashboard.activeDiscounts')}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 9 }}>
            <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-1px', lineHeight: 1, whiteSpace: 'nowrap' }}>{discounts.filter(d => d.active).length}</div>
          </div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)', marginTop: 6 }}>{t('dashboard.current')}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 20, marginTop: 24, alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ height: 1, background: 'rgba(35,37,58,.12)', marginBottom: 24 }} />
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 18, fontWeight: 900 }}>{t('dashboard.discounts')}</div>
            <Link to="/discounts" style={{
              display: 'flex', alignItems: 'center', height: 36, padding: '0 15px', borderRadius: 11,
              background: '#fff', border: '1.5px solid rgba(35,37,58,.12)', fontSize: '13.5px',
              fontWeight: 800, color: '#F4574D', textDecoration: 'none', transition: 'border-color .15s',
            }}>{t('dashboard.manageAll')}</Link>
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 13, overflowX: 'auto', minWidth: 0, paddingBottom: 8 }}>
            {discounts.length === 0 && (
              <div style={{ ...card, flex: 'none', width: 246, padding: '34px 18px', textAlign: 'center' as const }}>
                <div style={{ fontSize: 15, fontWeight: 900 }}>{t('dashboard.noDiscounts')}</div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>{t('dashboard.createFirstOffer')}</div>
              </div>
            )}
            {discounts.map(d => {
              const badge = d.discountType === 'PERCENTAGE' ? `\u2212${d.value}%` : d.discountType === 'FIXED_AMOUNT' ? `\u2212${d.value}` : 'Free';
              const isActive = d.active;
              const statusFg = isActive ? '#2E7D5B' : 'rgba(35,37,58,.5)';
              const statusBg = isActive ? 'rgba(46,125,91,.14)' : 'rgba(35,37,58,.06)';
              const statusLabel = isActive ? t('dashboard.active') : t('dashboard.inactive');
              const window = windowLabel(d);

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
                </div>
              );
            })}
          </div>

          {topDishes.length > 0 && (
            <>
              <div style={{ height: 1, background: 'rgba(35,37,58,.12)', marginTop: 24 }} />
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 24 }}>
                <div style={{ fontSize: 18, fontWeight: 900 }}>{t('dashboard.topDishes')}</div>
                <Link to="/menu" style={{
                  display: 'flex', alignItems: 'center', height: 36, padding: '0 15px', borderRadius: 11,
                  background: '#fff', border: '1.5px solid rgba(35,37,58,.12)', fontSize: '13.5px',
                  fontWeight: 800, color: '#F4574D', textDecoration: 'none', transition: 'border-color .15s',
                }}>{t('dashboard.viewMenu')}</Link>
              </div>
              <div style={{ background: '#fff', borderRadius: 20, padding: '6px 20px', marginTop: 13, boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)' }}>
                {topDishes.map(d => (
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
                    </div>
                    <div style={{ flex: 'none', fontSize: '14px', fontWeight: 900, color: 'rgba(35,37,58,.65)' }}>
                      {d.price.toFixed(2)}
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
