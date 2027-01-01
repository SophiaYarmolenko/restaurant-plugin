import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';
import { useTranslation, Lang } from '../i18n';

const navKeys = [
  { path: '/', labelKey: 'nav.dashboard', icon: <><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></> },
  { path: '/profile', labelKey: 'nav.profile', icon: <><path d="M3.5 9.5 5 4h14l1.5 5.5"/><path d="M4.5 9.5h15V20H4.5z"/><path d="M9.5 20v-5h5v5"/></> },
  { path: '/menu', labelKey: 'nav.menu', icon: <><path d="M4 3v7a3 3 0 0 0 3 3v8M7 3v7M10 3v7M18 3c-1.5 0-2.5 2-2.5 5s1 4 2.5 4v9"/></> },
  { path: '/discounts', labelKey: 'nav.discounts', icon: <><line x1="19" y1="5" x2="5" y2="19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></> },
  { path: '/loyalty', labelKey: 'nav.loyalty', icon: <><path d="M12 20s-7.5-4.9-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 11c-1.8 4.1-9.3 9-9.3 9z"/></> },
  { path: '/analytics', labelKey: 'nav.analytics', icon: <><line x1="4" y1="20" x2="20" y2="20"/><rect x="6" y="11" width="3.4" height="6" rx="1"/><rect x="11.5" y="7" width="3.4" height="10" rx="1"/><rect x="17" y="13" width="3.4" height="4" rx="1"/></> },
  { path: '/billing', labelKey: 'nav.billing', icon: <><rect x="2.6" y="5" width="18.8" height="14" rx="3"/><line x1="2.6" y1="10" x2="21.4" y2="10"/><line x1="6.5" y1="14.6" x2="10" y2="14.6"/></> },
];

const languages: { code: Lang; flag: string; label: string }[] = [
  { code: 'en', flag: '\uD83C\uDDEC\uD83C\uDDE7', label: 'EN' },
  { code: 'ua', flag: '\uD83C\uDDFA\uD83C\uDDE6', label: 'UA' },
  { code: 'pl', flag: '\uD83C\uDDF5\uD83C\uDDF1', label: 'PL' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { restaurant, logout } = useRestaurant();
  const { t, lang, setLang } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);

  const sidebarW = collapsed ? 76 : 246;
  const labelShow = collapsed ? 'none' : 'block';
  const iconShow = collapsed ? 'none' : 'flex';
  const brandJustify = collapsed ? 'center' : 'space-between';
  const brandPad = collapsed ? '0' : '0 4px 0 8px';

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#FAF1E8' }}>
      <aside style={{
        flex: 'none',
        width: sidebarW,
        background: '#1B1D30',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 14px 16px',
        boxSizing: 'border-box',
        transition: 'width .2s ease',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: brandJustify,
          padding: brandPad,
          marginBottom: 26,
        }}>
          <div style={{
            display: labelShow,
            alignItems: 'baseline',
            gap: 8,
            overflow: 'hidden',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src="/enjoy_logo.png" alt="enjoy's" style={{ height: 24, display: 'block', filter: 'brightness(0) invert(1)' }} />
              <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: '1.3px', color: 'rgba(255,255,255,.5)', whiteSpace: 'nowrap' }}>
                BUSINESS
              </div>
            </div>
          </div>
          <div
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? t('sidebar.expand') : t('sidebar.collapse')}
            style={{
              flex: 'none',
              width: 28,
              height: 28,
              borderRadius: 9,
              background: 'rgba(255,255,255,.07)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255,255,255,.6)',
              cursor: 'pointer',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,.14)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,.07)')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {navKeys.map(item => {
            const active = location.pathname === item.path;
            const label = t(item.labelKey);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 42,
                  padding: '6px 12px',
                  borderRadius: 12,
                  background: active ? 'rgba(255,255,255,.1)' : 'transparent',
                  color: active ? '#fff' : 'rgba(255,255,255,.6)',
                  fontSize: '14.5px',
                  fontWeight: 800,
                  textDecoration: 'none',
                  lineHeight: 1.25,
                  transition: 'background .15s, color .15s',
                }}
                onMouseEnter={e => {
                  if (!active) e.currentTarget.style.background = 'rgba(255,255,255,.07)';
                }}
                onMouseLeave={e => {
                  if (!active) e.currentTarget.style.background = 'transparent';
                }}
              >
                <svg style={{ flexShrink: 0 }} width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{item.icon}</svg>
                <span style={{ display: labelShow, whiteSpace: label.includes(' ') ? undefined : 'nowrap', lineHeight: 1.25 }}>{label}</span>
              </Link>
            );
          })}
        </div>

        <div style={{ flex: 1 }} />

        {/* Language switcher */}
        <div style={{
          display: collapsed ? 'flex' : 'flex',
          flexDirection: collapsed ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: collapsed ? 4 : 6,
          padding: '10px 6px',
          marginBottom: 8,
        }}>
          {languages.map(l => {
            const isActive = lang === l.code;
            return (
              <div
                key={l.code}
                onClick={() => setLang(l.code)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                  height: 30,
                  padding: collapsed ? '0 8px' : '0 10px',
                  borderRadius: 8,
                  background: isActive ? 'rgba(244,87,77,.25)' : 'rgba(255,255,255,.07)',
                  color: isActive ? '#fff' : 'rgba(255,255,255,.5)',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all .15s',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,.14)';
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.background = isActive ? 'rgba(244,87,77,.25)' : 'rgba(255,255,255,.07)';
                }}
              >
                <span style={{ fontSize: 14 }}>{l.flag}</span>
                {!collapsed && <span>{l.label}</span>}
              </div>
            );
          })}
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,.09)', paddingTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 6px' }}>
            <div style={{
              flex: 'none',
              width: 34,
              height: 34,
              borderRadius: 11,
              background: '#F3E9DC',
              overflow: 'hidden',
            }}>
              {restaurant?.coverPhotoUrl
                ? <img src={restaurant.coverPhotoUrl} alt={restaurant?.name ?? ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, color: '#F4574D' }}>{restaurant?.name?.[0]}</div>
              }
            </div>
            <div style={{ display: labelShow, minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {restaurant?.name}
              </div>
            </div>
            <div
              onClick={logout}
              title={t('nav.logout')}
              style={{
                display: iconShow,
                flex: 'none',
                width: 32,
                height: 32,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                color: 'rgba(255,255,255,.5)',
                cursor: 'pointer',
                transition: 'background .15s, color .15s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,.09)';
                e.currentTarget.style.color = '#FF7F75';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'rgba(255,255,255,.5)';
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 17l5-5-5-5" />
                <path d="M20 12H9" />
                <path d="M12 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6" />
              </svg>
            </div>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, overflowY: 'auto' }}>{children}</main>
    </div>
  );
}
