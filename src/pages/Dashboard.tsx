import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Discount, Dish } from '../types';

const card: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: '20px 20px 14px',
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};

export default function Dashboard() {
  const { restaurant, restaurantId } = useRestaurant();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);

  useEffect(() => {
    if (!restaurantId) return;
    api.discounts.list(restaurantId).then(setDiscounts);
    api.dishes.list(restaurantId).then(setDishes);
  }, [restaurantId]);

  const topDishes = dishes.slice(0, 5);
  const maxViews = 100;

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Dashboard</div>
        <Link to="/discounts" style={{
          display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px',
          borderRadius: 13, background: '#23253A', color: '#fff', fontSize: '14.5px',
          fontWeight: 800, textDecoration: 'none',
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="20" x2="20" y2="20"/><polyline points="5 15 10 9 14 13 20 5"/></svg>
          View analytics
        </Link>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(196px,1fr))', gap: 16, marginTop: 24 }}>
        {[
          { label: 'Active discounts', value: discounts.filter(d => d.active).length },
          { label: 'Menu items', value: dishes.length },
          { label: 'Categories', value: new Set(dishes.map(d => d.categoryId)).size },
        ].map((m, i) => (
          <div key={i} style={card}>
            <div style={{ fontSize: '12.5px', fontWeight: 800, letterSpacing: '.3px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)' }}>{m.label}</div>
            <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-1px', lineHeight: 1, marginTop: 9 }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Discounts */}
      <div style={{ height: 1, background: 'rgba(35,37,58,.12)', margin: '24px 0' }} />
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 18, fontWeight: 900 }}>Discounts</div>
        <Link to="/discounts" style={{
          display: 'flex', alignItems: 'center', height: 36, padding: '0 15px', borderRadius: 11,
          background: '#fff', border: '1.5px solid rgba(35,37,58,.12)', fontSize: '13.5px',
          fontWeight: 800, color: '#F4574D', textDecoration: 'none',
        }}>Manage all</Link>
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 13, overflowX: 'auto', paddingBottom: 8 }}>
        {discounts.length === 0 && (
          <div style={{ ...card, flex: 'none', width: 246, padding: '34px 18px', textAlign: 'center' as const }}>
            <div style={{ fontSize: 15, fontWeight: 900 }}>No discounts yet</div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>Create your first offer</div>
          </div>
        )}
        {discounts.map(d => (
          <Link to="/discounts" key={d.id} style={{
            flex: 'none', width: 246, background: '#fff', borderRadius: 18, padding: '17px 18px',
            boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
            textDecoration: 'none', color: 'inherit', transition: 'transform .15s, box-shadow .15s',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ fontSize: 17, fontWeight: 900, color: '#fff', background: '#F4574D', padding: '5px 12px', borderRadius: 99 }}>
                {d.discountType === 'PERCENTAGE' ? `-${d.value}%` : d.discountType === 'FIXED_AMOUNT' ? `-${d.value}` : 'Free'}
              </div>
              <div style={{
                fontSize: 11, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const,
                padding: '4px 9px', borderRadius: 99,
                color: d.active ? '#1B8553' : 'rgba(35,37,58,.5)',
                background: d.active ? 'rgba(52,168,83,.12)' : 'rgba(35,37,58,.06)',
              }}>{d.active ? 'Active' : 'Inactive'}</div>
            </div>
            <div style={{ fontSize: '15.5px', fontWeight: 900, marginTop: 13, lineHeight: 1.2 }}>{d.name}</div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 4 }}>
              {d.cardTypes.join(', ')}
            </div>
          </Link>
        ))}
      </div>

      {/* Top dishes */}
      {topDishes.length > 0 && (
        <>
          <div style={{ height: 1, background: 'rgba(35,37,58,.12)', marginTop: 24 }} />
          <div style={{ fontSize: 18, fontWeight: 900, marginTop: 24 }}>Menu items</div>
          <div style={{ background: '#fff', borderRadius: 20, padding: '6px 20px', marginTop: 13, boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)' }}>
            {topDishes.map(d => (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderBottom: '1px solid rgba(35,37,58,.05)' }}>
                <div style={{ flex: 'none', width: 40, height: 40, borderRadius: 11, overflow: 'hidden', background: '#F3E9DC' }}>
                  {d.photoUrl ? <img src={d.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> :
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{d.name[0]}</div>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14.5px', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.name}</div>
                  <div style={{ height: 5, borderRadius: 99, background: 'rgba(35,37,58,.07)', marginTop: 6, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min((d.price / maxViews) * 100, 100)}%`, background: '#F4574D', borderRadius: 99 }} />
                  </div>
                </div>
                <div style={{ flex: 'none', fontSize: '13.5px', fontWeight: 900, color: 'rgba(35,37,58,.55)' }}>{d.price} PLN</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Restaurant ID */}
      <div style={{ ...card, padding: 24, marginTop: 24 }}>
        <div style={{ fontSize: 17, fontWeight: 900 }}>Restaurant ID</div>
        <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 4 }}>Share with staff to connect to this dashboard</div>
        <code style={{ display: 'block', marginTop: 12, padding: '10px 14px', background: 'rgba(35,37,58,.04)', borderRadius: 10, fontSize: 14, fontWeight: 700 }}>{restaurant?.id}</code>
      </div>
    </div>
  );
}
