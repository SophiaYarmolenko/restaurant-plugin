import { useState } from 'react';

/* ------------------------------------------------------------------ */
/*  Colour palette                                                     */
/* ------------------------------------------------------------------ */
const CORAL  = '#F4574D';
const BLUE   = '#4285F4';
const GREEN  = '#34A853';
const YELLOW = '#FBBC05';
const TEXT    = '#23253A';

/* ------------------------------------------------------------------ */
/*  Shared style constants                                             */
/* ------------------------------------------------------------------ */
const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: 24,
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};

/* ------------------------------------------------------------------ */
/*  Chart helper – build an SVG path from data points                  */
/* ------------------------------------------------------------------ */
function buildPath(points: number[], maxVal: number): string {
  return points.map((p, i) => {
    const x = (i / (points.length - 1)) * 760;
    const y = 200 - (p / maxVal) * 190 - 5;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

/* ------------------------------------------------------------------ */
/*  X-axis label generators                                            */
/* ------------------------------------------------------------------ */
function labelsFor(range: string): string[] {
  if (range === 'today') {
    return ['09','10','11','12','13','14','15','16','17','18','19','20'];
  }
  if (range === '7d') return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  if (range === '30d') {
    const out: string[] = [];
    for (let i = 1; i <= 30; i++) out.push(i % 5 === 0 || i === 1 ? String(i) : '');
    return out;
  }
  // custom uses same 30-day format
  const out: string[] = [];
  for (let i = 1; i <= 30; i++) out.push(i % 5 === 0 || i === 1 ? String(i) : '');
  return out;
}

/* ------------------------------------------------------------------ */
/*  Mock data – Overview                                               */
/* ------------------------------------------------------------------ */
function series(seed: number, base: number, amp: number, n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const v = base + Math.sin((i + seed) * 1.07) * amp * 0.62
      + Math.cos((i * 0.7 + seed * 1.9)) * amp * 0.34
      + ((i * 17 + seed * 29) % 13) / 13 * amp * 0.4
      + i * amp * 0.035;
    out.push(Math.max(1, Math.round(v)));
  }
  return out;
}

function mockForRange(range: string) {
  const n = range === 'today' ? 12 : range === '7d' ? 7 : 30;
  const profilePts = series(1, range === 'today' ? 40 : range === '7d' ? 250 : 270, range === 'today' ? 15 : 60, n);
  const menuPts = series(3, range === 'today' ? 20 : range === '7d' ? 140 : 150, range === 'today' ? 8 : 40, n);
  const qrPts = series(5, range === 'today' ? 3 : range === '7d' ? 4 : 4, range === 'today' ? 2 : 3, n);
  return {
    profileViews: profilePts.reduce((a, b) => a + b, 0),
    menuViews: menuPts.reduce((a, b) => a + b, 0),
    qrUse: qrPts.reduce((a, b) => a + b, 0),
    profilePts, menuPts, qrPts,
  };
}

/* ------------------------------------------------------------------ */
/*  Mock data – Discounts                                              */
/* ------------------------------------------------------------------ */
const discountSeries = [
  { name: 'Happy Hour \u2013 20%',    color: CORAL,  total: 487, pts: [12, 18, 22, 16, 20, 24, 28, 32, 26, 30, 34, 36, 28, 32, 34, 30, 28, 36, 38, 32, 34, 30, 28, 24, 20, 18, 22, 26, 30, 34] },
  { name: 'Lunch Special \u2013 15%', color: BLUE,   total: 312, pts: [8, 12, 10, 14, 16, 12, 18, 14, 20, 16, 22, 18, 20, 16, 14, 18, 20, 22, 16, 14, 18, 12, 10, 14, 16, 18, 14, 12, 10, 14] },
  { name: 'Weekend Brunch',           color: GREEN,  total: 198, pts: [0, 0, 0, 0, 0, 14, 16, 0, 0, 0, 0, 0, 18, 20, 0, 0, 0, 0, 0, 22, 18, 0, 0, 0, 0, 0, 16, 20, 0, 0] },
  { name: 'First Visit \u2013 10%',   color: YELLOW, total: 143, pts: [4, 6, 5, 8, 6, 4, 7, 5, 6, 8, 4, 6, 5, 7, 4, 6, 5, 8, 6, 4, 5, 6, 4, 7, 5, 4, 6, 5, 4, 6] },
];

/* ------------------------------------------------------------------ */
/*  Mock data – Menu (Most viewed / liked)                             */
/* ------------------------------------------------------------------ */
const viewedDishes = [
  { rank: 1,  name: 'Margherita Pizza',    views: 1240, img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=64&h=64&fit=crop' },
  { rank: 2,  name: 'Ribeye Steak',        views: 980,  img: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=64&h=64&fit=crop' },
  { rank: 3,  name: 'Cacio e Pepe',        views: 870,  img: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=64&h=64&fit=crop' },
  { rank: 4,  name: 'Shakshuka',           views: 710,  img: 'https://images.unsplash.com/photo-1590691566903-692bf5ca7493?w=64&h=64&fit=crop' },
  { rank: 5,  name: 'Classic Burger',      views: 680,  img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=64&h=64&fit=crop' },
  { rank: 6,  name: 'Syrniki',             views: 540,  img: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=64&h=64&fit=crop' },
  { rank: 7,  name: 'Fluffy Pancakes',     views: 490,  img: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=64&h=64&fit=crop' },
  { rank: 8,  name: 'Quattro Formaggi',    views: 420,  img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=64&h=64&fit=crop' },
  { rank: 9,  name: 'Aperol Spritz',       views: 360,  img: 'https://images.unsplash.com/photo-1560508179-b2c9a3f8e92b?w=64&h=64&fit=crop' },
  { rank: 10, name: 'Flat White',          views: 310,  img: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=64&h=64&fit=crop' },
];
const likedDishes = [
  { rank: 1,  name: 'Ribeye Steak',        likes: 384, img: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=64&h=64&fit=crop' },
  { rank: 2,  name: 'Margherita Pizza',    likes: 342, img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=64&h=64&fit=crop' },
  { rank: 3,  name: 'Fluffy Pancakes',     likes: 298, img: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=64&h=64&fit=crop' },
  { rank: 4,  name: 'Cacio e Pepe',        likes: 276, img: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=64&h=64&fit=crop' },
  { rank: 5,  name: 'Syrniki',             likes: 210, img: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=64&h=64&fit=crop' },
  { rank: 6,  name: 'Shakshuka',           likes: 198, img: 'https://images.unsplash.com/photo-1590691566903-692bf5ca7493?w=64&h=64&fit=crop' },
  { rank: 7,  name: 'Classic Burger',      likes: 185, img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=64&h=64&fit=crop' },
  { rank: 8,  name: 'Moscow Mule',         likes: 162, img: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=64&h=64&fit=crop' },
  { rank: 9,  name: 'Elderflower Lemonade',likes: 134, img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=64&h=64&fit=crop' },
  { rank: 10, name: 'Orange Juice',        likes: 118, img: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=64&h=64&fit=crop' },
];

/* ------------------------------------------------------------------ */
/*  Reusable SVG chart component                                       */
/* ------------------------------------------------------------------ */
function LineChart({ series, labels }: {
  series: { path: string; color: string; width: number; opacity: number }[];
  labels: string[];
}) {
  return (
    <div style={{ position: 'relative', marginTop: 18 }}>
      <svg viewBox="0 0 760 200" preserveAspectRatio="none" style={{ width: '100%', height: 250, display: 'block', overflow: 'visible' }}>
        {/* Grid lines */}
        {[0.5, 50, 100, 150, 199.5].map((y) => (
          <line key={y} x1="0" y1={y} x2="760" y2={y}
            stroke={y === 199.5 ? 'rgba(35,37,58,.12)' : 'rgba(35,37,58,.07)'}
            strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        {/* Data lines */}
        {series.map((s, i) => (
          <path key={i} d={s.path} fill="none" stroke={s.color}
            strokeWidth={s.width} opacity={s.opacity}
            strokeLinecap="round" strokeLinejoin="round"
            vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
        {labels.map((l) => (
          <div key={l} style={{ flex: 1, textAlign: 'center', fontSize: 11.5, fontWeight: 800, color: 'rgba(35,37,58,.4)' }}>{l}</div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Legend chip                                                         */
/* ------------------------------------------------------------------ */
function LegendChip({ name, color, active, onClick }: {
  name: string; color: string; active: boolean; onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8, height: 34, padding: '0 12px',
        borderRadius: 99,
        background: active ? 'rgba(35,37,58,.06)' : hovered ? 'rgba(35,37,58,.06)' : 'transparent',
        fontSize: 13, fontWeight: 800, color: 'rgba(35,37,58,.65)',
        cursor: 'pointer', transition: 'background .15s',
      }}
    >
      <span style={{ width: 11, height: 11, borderRadius: 3, background: color }} />
      {name}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Number formatter                                                   */
/* ------------------------------------------------------------------ */
function fmt(n: number): string {
  return n.toLocaleString('en-US').replace(/,/g, '\u00A0');
}

/* ------------------------------------------------------------------ */
/*  Main Analytics component                                           */
/* ------------------------------------------------------------------ */
export default function Analytics() {
  const [activeTab, setActiveTab]   = useState<'overview' | 'discounts' | 'menu' | 'loyalty'>('overview');
  const [dateRange, setDateRange]   = useState<'today' | '7d' | '30d' | 'custom'>('30d');

  /* Overview legend toggles */
  const [ovProfile, setOvProfile] = useState(true);
  const [ovMenu, setOvMenu]       = useState(true);
  const [ovQr, setOvQr]           = useState(true);

  /* Discount legend toggles */
  const [discToggles, setDiscToggles] = useState<boolean[]>(discountSeries.map(() => true));
  const toggleDisc = (i: number) => setDiscToggles(prev => prev.map((v, j) => j === i ? !v : v));

  /* ---- date range pills ---- */
  const ranges: { key: typeof dateRange; label: string; showCaret?: boolean }[] = [
    { key: 'today',  label: 'Today' },
    { key: '7d',     label: 'Last 7 days' },
    { key: '30d',    label: 'Last 30 days' },
    { key: 'custom', label: 'Custom', showCaret: true },
  ];

  /* ---- tabs ---- */
  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: 'overview',   label: 'Overview' },
    { key: 'discounts',  label: 'Discounts' },
    { key: 'menu',       label: 'Menu' },
    { key: 'loyalty',    label: 'Loyalty' },
  ];

  /* ---- overview data ---- */
  const ov = mockForRange(dateRange);
  const ovMax = Math.max(...ov.profilePts, ...ov.menuPts, ...ov.qrPts, 1);
  const ovSeries: { path: string; color: string; width: number; opacity: number }[] = [
    { path: buildPath(ov.profilePts, ovMax), color: CORAL,  width: ovProfile ? 2.5 : 2.5, opacity: ovProfile ? 1 : 0.15 },
    { path: buildPath(ov.menuPts,    ovMax), color: BLUE,   width: ovMenu    ? 2.5 : 2.5, opacity: ovMenu    ? 1 : 0.15 },
    { path: buildPath(ov.qrPts,      ovMax), color: GREEN,  width: ovQr      ? 2.5 : 2.5, opacity: ovQr      ? 1 : 0.15 },
  ];

  /* ---- discount data ---- */
  const discMax = Math.max(...([] as number[]).concat(...discountSeries.map(s => s.pts)), 1);
  const discSeries = discountSeries.map((s, i) => ({
    path: buildPath(s.pts, discMax),
    color: s.color,
    width: 2.5,
    opacity: discToggles[i] ? 1 : 0.15,
  }));

  const xLabels = labelsFor(dateRange);

  /* ---- discount chart x-labels (always 30 day scale) ---- */
  const discLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      {/* ============================================================ */}
      {/*  Header row: title + date range pills                        */}
      {/* ============================================================ */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Analytics</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {ranges.map(r => {
            const active = dateRange === r.key;
            return (
              <div key={r.key} onClick={() => setDateRange(r.key)} style={{
                display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 16px',
                borderRadius: 12,
                background: active ? '#23253A' : '#fff',
                color: active ? '#fff' : 'rgba(35,37,58,.6)',
                border: active ? '1.5px solid #23253A' : '1.5px solid rgba(35,37,58,.14)',
                fontSize: 13.5, fontWeight: 800, cursor: 'pointer', transition: 'all .15s',
              }}>
                {r.label}
                {r.key === 'custom' && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9.5 12 15.5 18 9.5" /></svg>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================ */}
      {/*  Tab bar                                                      */}
      {/* ============================================================ */}
      <div style={{ display: 'flex', gap: 26, marginTop: 24, borderBottom: '1px solid rgba(35,37,58,.1)' }}>
        {tabs.map(t => {
          const active = activeTab === t.key;
          return (
            <div key={t.key} onClick={() => setActiveTab(t.key)} style={{
              padding: '0 2px 13px', cursor: 'pointer',
              borderBottom: `2.5px solid ${active ? CORAL : 'transparent'}`,
              marginBottom: -1,
            }}>
              <div style={{
                fontSize: 15.5, fontWeight: 900,
                color: active ? TEXT : 'rgba(35,37,58,.4)',
                transition: 'color .15s',
              }}>{t.label}</div>
            </div>
          );
        })}
      </div>

      {/* ============================================================ */}
      {/*  OVERVIEW TAB                                                 */}
      {/* ============================================================ */}
      {activeTab === 'overview' && (
        <div style={{ marginTop: 24 }}>
          {/* Metric cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(196px,1fr))', gap: 16 }}>
            {[
              { label: 'Restaurant profile views', value: ov.profileViews },
              { label: 'Menu views',               value: ov.menuViews },
              { label: 'QR code use',              value: ov.qrUse },
            ].map(m => (
              <div key={m.label} style={{ ...cardStyle, padding: 20 }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: '.3px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)' }}>{m.label}</div>
                <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: '-1.1px', marginTop: 8 }}>{fmt(m.value)}</div>
              </div>
            ))}
          </div>

          {/* Profile views & menu opens chart */}
          <div style={{ ...cardStyle, marginTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>Profile views &amp; menu opens over time</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <LegendChip name="Profile views" color={CORAL}  active={ovProfile} onClick={() => setOvProfile(v => !v)} />
                <LegendChip name="Menu views"    color={BLUE}   active={ovMenu}    onClick={() => setOvMenu(v => !v)} />
                <LegendChip name="QR scans"      color={GREEN}  active={ovQr}      onClick={() => setOvQr(v => !v)} />
              </div>
            </div>
            <LineChart series={ovSeries} labels={xLabels} />
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/*  DISCOUNTS TAB                                                */}
      {/* ============================================================ */}
      {activeTab === 'discounts' && (
        <div style={{ marginTop: 24 }}>
          {/* QR scans per discount chart */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>QR scans per discount</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {discountSeries.map((s, i) => (
                  <LegendChip key={s.name} name={s.name} color={s.color} active={discToggles[i]} onClick={() => toggleDisc(i)} />
                ))}
              </div>
            </div>
            <LineChart series={discSeries} labels={discLabels} />
          </div>

          {/* Discount totals table */}
          <div style={{ ...cardStyle, padding: '8px 24px', marginTop: 20 }}>
            {/* Table header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '16px 0 12px',
              fontSize: 11.5, fontWeight: 900, letterSpacing: '.5px',
              textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.4)',
            }}>
              <div style={{ flex: 1 }}>Discount</div>
              <div style={{ width: 96, textAlign: 'right' as const }}>Total</div>
            </div>
            {/* Table rows */}
            {discountSeries.map((s, i) => (
              <DiscountRow key={s.name} name={s.name} color={s.color} total={s.total}
                active={discToggles[i]} onClick={() => toggleDisc(i)} />
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/*  MENU TAB                                                     */}
      {/* ============================================================ */}
      {activeTab === 'menu' && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
            {/* Most viewed dishes */}
            <div style={cardStyle}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>Most viewed dishes</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, paddingBottom: 2 }}>
                <div style={{ flex: 1 }} />
                <div style={{ flexShrink: 0, width: 74, textAlign: 'right' as const, fontSize: 11.5, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.4)' }}>Views</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {viewedDishes.map(d => {
                  const pct = `${((d.views / viewedDishes[0].views) * 100).toFixed(0)}%`;
                  const bg = d.rank <= 3 ? CORAL : 'rgba(35,37,58,.18)';
                  return (
                    <div key={d.rank}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                        <div style={{ flexShrink: 0, width: 20, fontSize: 13, fontWeight: 900, color: 'rgba(35,37,58,.35)' }}>{d.rank}</div>
                        <div style={{ flexShrink: 0, width: 32, height: 32, borderRadius: 9, overflow: 'hidden', background: '#F3E9DC' }}>
                          <img src={d.img} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.name}</div>
                        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5, fontSize: 13.5, fontWeight: 900, color: 'rgba(35,37,58,.55)', width: 74, justifyContent: 'flex-end' }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" /><circle cx="12" cy="12" r="2.6" /></svg>
                          {fmt(d.views)}
                        </div>
                      </div>
                      <div style={{ height: 8, borderRadius: 99, background: 'rgba(35,37,58,.06)', marginTop: 7, marginLeft: 31, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: pct, background: bg, borderRadius: 99, transition: 'width .3s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Most liked dishes */}
            <div style={cardStyle}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>Most liked dishes</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, paddingBottom: 2 }}>
                <div style={{ flex: 1 }} />
                <div style={{ flexShrink: 0, width: 74, textAlign: 'right' as const, fontSize: 11.5, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.4)' }}>Likes</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {likedDishes.map(d => {
                  const pct = `${((d.likes / likedDishes[0].likes) * 100).toFixed(0)}%`;
                  const bg = d.rank <= 3 ? CORAL : 'rgba(35,37,58,.18)';
                  return (
                    <div key={d.rank}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                        <div style={{ flexShrink: 0, width: 20, fontSize: 13, fontWeight: 900, color: 'rgba(35,37,58,.35)' }}>{d.rank}</div>
                        <div style={{ flexShrink: 0, width: 32, height: 32, borderRadius: 9, overflow: 'hidden', background: '#F3E9DC' }}>
                          <img src={d.img} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.name}</div>
                        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5, fontSize: 13.5, fontWeight: 900, color: CORAL, width: 74, justifyContent: 'flex-end' }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 20s-7.5-4.9-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 11c-1.8 4.1-9.3 9-9.3 9z" /></svg>
                          {fmt(d.likes)}
                        </div>
                      </div>
                      <div style={{ height: 8, borderRadius: 99, background: 'rgba(35,37,58,.06)', marginTop: 7, marginLeft: 31, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: pct, background: bg, borderRadius: 99, transition: 'width .3s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/*  LOYALTY TAB (placeholder)                                    */}
      {/* ============================================================ */}
      {activeTab === 'loyalty' && (
        <div style={{ marginTop: 24 }}>
          <div style={{
            ...cardStyle, padding: '48px 24px', textAlign: 'center' as const,
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(35,37,58,.2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20s-7.5-4.9-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 11c-1.8 4.1-9.3 9-9.3 9z" />
              </svg>
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, color: 'rgba(35,37,58,.5)' }}>Coming soon</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(35,37,58,.35)', marginTop: 6 }}>
              Loyalty program analytics will appear here once the loyalty module is live.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Discount table row                                                 */
/* ------------------------------------------------------------------ */
function DiscountRow({ name, color, total, active, onClick }: {
  name: string; color: string; total: number; active: boolean; onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '14px 0', borderTop: '1px solid rgba(35,37,58,.07)',
        cursor: 'pointer',
        background: hovered ? 'rgba(35,37,58,.02)' : 'transparent',
      }}
    >
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <span style={{ flexShrink: 0, width: 11, height: 11, borderRadius: 3, background: color, opacity: active ? 1 : 0.35 }} />
        <span style={{ fontSize: 14.5, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</span>
      </div>
      <div style={{ width: 96, textAlign: 'right' as const, fontSize: 14.5, fontWeight: 900 }}>{fmt(total)}</div>
    </div>
  );
}
