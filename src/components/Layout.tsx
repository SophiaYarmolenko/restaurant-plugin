import { Link, useLocation } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';

const nav = [
  { path: '/', label: 'Dashboard', icon: <><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></> },
  { path: '/profile', label: 'Public restaurant profile', icon: <><path d="M3.5 9.5 5 4h14l1.5 5.5"/><path d="M4.5 9.5h15V20H4.5z"/><path d="M9.5 20v-5h5v5"/></> },
  { path: '/menu', label: 'Menu', icon: <><path d="M4 3v7a3 3 0 0 0 3 3v8M7 3v7M10 3v7M18 3c-1.5 0-2.5 2-2.5 5s1 4 2.5 4v9"/></> },
  { path: '/discounts', label: 'Discounts', icon: <><line x1="19" y1="5" x2="5" y2="19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></> },
  { path: '/loyalty', label: 'Loyalty', icon: <><path d="M12 20s-7.5-4.9-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 11c-1.8 4.1-9.3 9-9.3 9z"/></> },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { restaurant, logout } = useRestaurant();

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#FAF1E8' }}>
      <aside style={{ flex: 'none', width: 228, background: '#1B1D30', display: 'flex', flexDirection: 'column', padding: '20px 14px 16px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '0 6px', marginBottom: 26 }}>
          <div style={{ fontSize: 21, fontWeight: 900, color: '#fff', letterSpacing: '-.5px' }}>enjoy<span style={{ color: '#F4574D' }}>'</span>s</div>
          <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: '1.3px', color: 'rgba(255,255,255,.5)' }}>BUSINESS</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {nav.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{
                display: 'flex', alignItems: 'center', gap: 12, minHeight: 42, padding: '6px 12px',
                borderRadius: 12, background: active ? 'rgba(255,255,255,.1)' : 'transparent',
                color: active ? '#fff' : 'rgba(255,255,255,.6)',
                fontSize: '14.5px', fontWeight: 800, textDecoration: 'none', lineHeight: 1.25,
                transition: 'background .15s, color .15s',
              }}>
                <svg style={{ flexShrink: 0 }} width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{item.icon}</svg>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ borderTop: '1px solid rgba(255,255,255,.09)', paddingTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 6px' }}>
            <div style={{ flex: 'none', width: 34, height: 34, borderRadius: 11, background: '#F3E9DC', overflow: 'hidden' }}>
              {restaurant?.coverPhotoUrl
                ? <img src={restaurant.coverPhotoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, color: '#F4574D' }}>{restaurant?.name?.[0]}</div>
              }
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{restaurant?.name}</div>
            </div>
            <div onClick={logout} title="Switch restaurant" style={{ flex: 'none', width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.5)', cursor: 'pointer' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 17l5-5-5-5"/><path d="M20 12H9"/><path d="M12 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6"/></svg>
            </div>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, overflowY: 'auto' }}>{children}</main>
    </div>
  );
}
