import { useState, useEffect, useRef, useCallback } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { AnalyticsDashboard, DailyStat } from '../types';
import { useTranslation } from '../i18n';

const CORAL  = '#F4574D';
const BLUE   = '#4285F4';
const GREEN  = '#34A853';
const YELLOW = '#FBBC05';
const TEXT    = '#23253A';

const cardStyle: React.CSSProperties = {
  background: '#fff', borderRadius: 20, padding: 24,
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};

function buildPath(points: number[], maxVal: number): string {
  return points.map((p, i) => {
    const x = (i / (points.length - 1)) * 760;
    const y = 200 - (p / maxVal) * 190 - 5;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

function labelsFromStats(stats: DailyStat[]): string[] {
  if (stats.length === 0) return [];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return stats.map((s, i) => {
    const d = new Date(s.date + 'T00:00:00');
    const day = d.getDate();
    if (stats.length <= 7) return `${months[d.getMonth()]} ${day}`;
    if (stats.length <= 14) return i % 2 === 0 ? String(day) : '';
    if (i === 0 || i === stats.length - 1 || (day % 5 === 0)) return String(day);
    return '';
  });
}

function filterStats(
  stats: DailyStat[],
  range: string,
  customFrom?: Date | null,
  customTo?: Date | null,
): DailyStat[] {
  if (!stats.length) return stats;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (range === 'today') {
    const todayStr = today.toISOString().slice(0, 10);
    return stats.filter(s => s.date === todayStr);
  }
  if (range === '7d') {
    const from = new Date(today);
    from.setDate(from.getDate() - 6);
    const fromStr = from.toISOString().slice(0, 10);
    return stats.filter(s => s.date >= fromStr);
  }
  if (range === '30d') {
    const from = new Date(today);
    from.setDate(from.getDate() - 29);
    const fromStr = from.toISOString().slice(0, 10);
    return stats.filter(s => s.date >= fromStr);
  }
  if (range === 'custom' && customFrom && customTo) {
    const fromStr = customFrom.toISOString().slice(0, 10);
    const toStr   = customTo.toISOString().slice(0, 10);
    return stats.filter(s => s.date >= fromStr && s.date <= toStr);
  }
  return stats;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function startDayOfMonth(year: number, month: number): number {
  const d = new Date(year, month, 1).getDay();
  return d === 0 ? 6 : d - 1;
}

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function isBetween(d: Date, from: Date | null, to: Date | null): boolean {
  if (!from || !to) return false;
  const t = d.getTime();
  return t > from.getTime() && t < to.getTime();
}

function formatDateShort(d: Date | null): string {
  if (!d) return '---';
  return `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

const discountSeries = [
  { name: 'Happy Hour \u2013 20%',    color: CORAL,  total: 487, pts: [12, 18, 22, 16, 20, 24, 28, 32, 26, 30, 34, 36, 28, 32, 34, 30, 28, 36, 38, 32, 34, 30, 28, 24, 20, 18, 22, 26, 30, 34] },
  { name: 'Lunch Special \u2013 15%', color: BLUE,   total: 312, pts: [8, 12, 10, 14, 16, 12, 18, 14, 20, 16, 22, 18, 20, 16, 14, 18, 20, 22, 16, 14, 18, 12, 10, 14, 16, 18, 14, 12, 10, 14] },
  { name: 'Weekend Brunch',           color: GREEN,  total: 198, pts: [0, 0, 0, 0, 0, 14, 16, 0, 0, 0, 0, 0, 18, 20, 0, 0, 0, 0, 0, 22, 18, 0, 0, 0, 0, 0, 16, 20, 0, 0] },
  { name: 'First Visit \u2013 10%',   color: YELLOW, total: 143, pts: [4, 6, 5, 8, 6, 4, 7, 5, 6, 8, 4, 6, 5, 7, 4, 6, 5, 8, 6, 4, 5, 6, 4, 7, 5, 4, 6, 5, 4, 6] },
];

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

function LineChart({ series, labels }: {
  series: { path: string; color: string; width: number; opacity: number }[];
  labels: string[];
}) {
  return (
    <div style={{ position: 'relative', marginTop: 18 }}>
      <svg viewBox="0 0 760 200" preserveAspectRatio="none" style={{ width: '100%', height: 250, display: 'block', overflow: 'visible' }}>
        {[0.5, 50, 100, 150, 199.5].map((y) => (
          <line key={y} x1="0" y1={y} x2="760" y2={y}
            stroke={y === 199.5 ? 'rgba(35,37,58,.12)' : 'rgba(35,37,58,.07)'}
            strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        {series.map((s, i) => (
          <path key={i} d={s.path} fill="none" stroke={s.color}
            strokeWidth={s.width} opacity={s.opacity}
            strokeLinecap="round" strokeLinejoin="round"
            vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
        {labels.map((l, i) => (
          <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 11.5, fontWeight: 800, color: 'rgba(35,37,58,.4)' }}>{l}</div>
        ))}
      </div>
    </div>
  );
}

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

function fmt(n: number): string {
  return n.toLocaleString('en-US').replace(/,/g, '\u00A0');
}

export default function Analytics() {
  const { restaurantId } = useRestaurant();
  const { t } = useTranslation();
  const [activeTab, setActiveTab]   = useState<'overview' | 'discounts' | 'menu' | 'loyalty'>('overview');
  const [dateRange, setDateRange]   = useState<'today' | '7d' | '30d' | 'custom'>('30d');

  const [customOpen, setCustomOpen]       = useState(false);
  const [customFrom, setCustomFrom]       = useState<Date | null>(null);
  const [customTo, setCustomTo]           = useState<Date | null>(null);
  const [appliedFrom, setAppliedFrom]     = useState<Date | null>(null);
  const [appliedTo, setAppliedTo]         = useState<Date | null>(null);
  const [pickingFrom, setPickingFrom]     = useState(true);
  const [calMonth, setCalMonth]           = useState(new Date().getMonth());
  const [calYear, setCalYear]             = useState(new Date().getFullYear());
  const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);
  const [yearDropdownOpen, setYearDropdownOpen]   = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!customOpen) return;
    const handler = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setCustomOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [customOpen]);

  const openCustomPicker = useCallback(() => {
    const now = new Date();
    setCustomFrom(appliedFrom);
    setCustomTo(appliedTo);
    setPickingFrom(true);
    setCalMonth(appliedFrom ? appliedFrom.getMonth() : now.getMonth());
    setCalYear(appliedFrom ? appliedFrom.getFullYear() : now.getFullYear());
    setMonthDropdownOpen(false);
    setYearDropdownOpen(false);
    setCustomOpen(true);
    setDateRange('custom');
  }, [appliedFrom, appliedTo]);

  const applyCustomRange = useCallback(() => {
    if (customFrom && customTo) {
      setAppliedFrom(customFrom);
      setAppliedTo(customTo);
      setCustomOpen(false);
    }
  }, [customFrom, customTo]);

  const pickDay = useCallback((day: number) => {
    const picked = new Date(calYear, calMonth, day);
    picked.setHours(0, 0, 0, 0);
    if (pickingFrom) {
      setCustomFrom(picked);
      if (customTo && picked.getTime() > customTo.getTime()) {
        setCustomTo(null);
      }
      setPickingFrom(false);
    } else {
      if (customFrom && picked.getTime() < customFrom.getTime()) {
        setCustomTo(customFrom);
        setCustomFrom(picked);
      } else {
        setCustomTo(picked);
      }
      setPickingFrom(true);
    }
  }, [calYear, calMonth, pickingFrom, customFrom, customTo]);

  const [dashboard, setDashboard] = useState<AnalyticsDashboard | null>(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    if (!restaurantId) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    api.analytics.dashboard(restaurantId)
      .then(data => { if (!cancelled) setDashboard(data); })
      .catch(() => { if (!cancelled) setDashboard(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [restaurantId]);

  const [ovProfile, setOvProfile] = useState(true);
  const [ovMenu, setOvMenu]       = useState(true);
  const [ovQr, setOvQr]           = useState(true);

  const [discToggles, setDiscToggles] = useState<boolean[]>(discountSeries.map(() => true));
  const toggleDisc = (i: number) => setDiscToggles(prev => prev.map((v, j) => j === i ? !v : v));

  const ranges: { key: typeof dateRange; label: string; showCaret?: boolean }[] = [
    { key: 'today',  label: t('analytics.today') },
    { key: '7d',     label: t('analytics.last7days') },
    { key: '30d',    label: t('analytics.last30days') },
    { key: 'custom', label: t('analytics.custom'), showCaret: true },
  ];

  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: 'overview',   label: t('analytics.overview') },
    { key: 'discounts',  label: t('analytics.discounts') },
    { key: 'menu',       label: t('analytics.menu') },
    { key: 'loyalty',    label: t('analytics.loyalty') },
  ];

  const filteredStats = filterStats(dashboard?.dailyStats ?? [], dateRange, appliedFrom, appliedTo);
  const profilePts = filteredStats.map(s => s.profileViews);
  const menuPts    = filteredStats.map(s => s.menuOpens);
  const qrPts      = filteredStats.map(s => s.qrScans);

  const ovTotalProfileViews = filteredStats.reduce((sum, s) => sum + s.profileViews, 0);
  const ovTotalMenuOpens    = filteredStats.reduce((sum, s) => sum + s.menuOpens, 0);
  const ovTotalQrScans      = filteredStats.reduce((sum, s) => sum + s.qrScans, 0);

  const ovMax = Math.max(...profilePts, ...menuPts, ...qrPts, 1);
  const ovSeries: { path: string; color: string; width: number; opacity: number }[] = filteredStats.length >= 2
    ? [
        { path: buildPath(profilePts, ovMax), color: CORAL,  width: 2.5, opacity: ovProfile ? 1 : 0.15 },
        { path: buildPath(menuPts,    ovMax), color: BLUE,   width: 2.5, opacity: ovMenu    ? 1 : 0.15 },
        { path: buildPath(qrPts,      ovMax), color: GREEN,  width: 2.5, opacity: ovQr      ? 1 : 0.15 },
      ]
    : [];

  const xLabels = labelsFromStats(filteredStats);

  const discMax = Math.max(...([] as number[]).concat(...discountSeries.map(s => s.pts)), 1);
  const discSeries = discountSeries.map((s, i) => ({
    path: buildPath(s.pts, discMax),
    color: s.color,
    width: 2.5,
    opacity: discToggles[i] ? 1 : 0.15,
  }));

  const discLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>{t('analytics.title')}</div>
        <div style={{ position: 'relative', display: 'flex', gap: 8 }}>
          {ranges.map(r => {
            const active = dateRange === r.key;
            return (
              <div key={r.key} onClick={() => {
                if (r.key === 'custom') {
                  openCustomPicker();
                } else {
                  setDateRange(r.key);
                  setCustomOpen(false);
                }
              }} style={{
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

          {customOpen && (
            <div ref={popoverRef} style={{
              position: 'absolute', top: 48, right: 0, zIndex: 40,
              width: 340, background: '#fff', borderRadius: 18,
              border: '1px solid rgba(35,37,58,.08)',
              boxShadow: '0 20px 48px rgba(21,22,34,.2)',
              padding: 18, animation: 'enjIn .14s ease both',
            }}>
              <div style={{ fontSize: 15.5, fontWeight: 900 }}>{t('analytics.customRange')}</div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 14 }}>
                <div onClick={() => setPickingFrom(true)} style={{
                  flex: 1, minWidth: 0, padding: '9px 12px', borderRadius: 12,
                  border: `1.5px solid ${pickingFrom ? CORAL : 'rgba(35,37,58,.14)'}`,
                  background: pickingFrom ? 'rgba(244,87,77,.05)' : '#fff',
                  cursor: 'pointer', transition: 'all .15s',
                }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase', color: pickingFrom ? CORAL : 'rgba(35,37,58,.4)' }}>{t('analytics.from')}</div>
                  <div style={{ fontSize: 14.5, fontWeight: 900, marginTop: 2, color: customFrom ? TEXT : 'rgba(35,37,58,.3)' }}>{formatDateShort(customFrom)}</div>
                </div>
                <div style={{ flex: 'none', color: 'rgba(35,37,58,.25)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18" /></svg>
                </div>
                <div onClick={() => setPickingFrom(false)} style={{
                  flex: 1, minWidth: 0, padding: '9px 12px', borderRadius: 12,
                  border: `1.5px solid ${!pickingFrom ? CORAL : 'rgba(35,37,58,.14)'}`,
                  background: !pickingFrom ? 'rgba(244,87,77,.05)' : '#fff',
                  cursor: 'pointer', transition: 'all .15s',
                }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase', color: !pickingFrom ? CORAL : 'rgba(35,37,58,.4)' }}>{t('analytics.to')}</div>
                  <div style={{ fontSize: 14.5, fontWeight: 900, marginTop: 2, color: customTo ? TEXT : 'rgba(35,37,58,.3)' }}>{formatDateShort(customTo)}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 800, color: CORAL, marginTop: 10 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: CORAL }} />
                {pickingFrom ? t('analytics.pickStartDate') : t('analytics.pickEndDate')}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16 }}>
                <div onClick={() => {
                  if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
                  else setCalMonth(m => m - 1);
                  setMonthDropdownOpen(false); setYearDropdownOpen(false);
                }} style={{
                  flex: 'none', width: 32, height: 32, borderRadius: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(35,37,58,.5)', cursor: 'pointer',
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 6 9 12 15 18" /></svg>
                </div>

                <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
                  <div onClick={() => { setMonthDropdownOpen(o => !o); setYearDropdownOpen(false); }} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    height: 34, borderRadius: 10,
                    border: `1.5px solid ${monthDropdownOpen ? 'rgba(35,37,58,.28)' : 'rgba(35,37,58,.14)'}`,
                    background: '#fff', fontSize: 14, fontWeight: 900, cursor: 'pointer',
                    transition: 'border-color .15s',
                  }}>
                    {MONTH_NAMES[calMonth]}
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(35,37,58,.5)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${monthDropdownOpen ? '180deg' : '0deg'})`, transition: 'transform .18s ease' }}><polyline points="6 9.5 12 15.5 18 9.5" /></svg>
                  </div>
                  {monthDropdownOpen && (
                    <div style={{
                      position: 'absolute', top: 40, left: 0, right: 0, zIndex: 50,
                      maxHeight: 200, overflowY: 'auto',
                      background: '#fff', borderRadius: 12,
                      border: '1px solid rgba(35,37,58,.08)',
                      boxShadow: '0 16px 40px rgba(21,22,34,.18)',
                      padding: 5, animation: 'enjIn .14s ease both',
                    }}>
                      {MONTH_NAMES.map((name, i) => (
                        <div key={name} onClick={() => { setCalMonth(i); setMonthDropdownOpen(false); }} style={{
                          display: 'flex', alignItems: 'center', height: 34, padding: '0 10px',
                          borderRadius: 9,
                          background: i === calMonth ? 'rgba(244,87,77,.1)' : 'transparent',
                          fontSize: 13.5, fontWeight: 800,
                          color: i === calMonth ? CORAL : TEXT,
                          cursor: 'pointer',
                        }}
                          onMouseEnter={e => { if (i !== calMonth) (e.currentTarget.style.background = 'rgba(244,87,77,.08)'); }}
                          onMouseLeave={e => { if (i !== calMonth) (e.currentTarget.style.background = 'transparent'); }}
                        >{name}</div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ position: 'relative', flex: 'none', width: 86 }}>
                  <div onClick={() => { setYearDropdownOpen(o => !o); setMonthDropdownOpen(false); }} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    height: 34, borderRadius: 10,
                    border: `1.5px solid ${yearDropdownOpen ? 'rgba(35,37,58,.28)' : 'rgba(35,37,58,.14)'}`,
                    background: '#fff', fontSize: 14, fontWeight: 900, cursor: 'pointer',
                    transition: 'border-color .15s',
                  }}>
                    {calYear}
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(35,37,58,.5)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${yearDropdownOpen ? '180deg' : '0deg'})`, transition: 'transform .18s ease' }}><polyline points="6 9.5 12 15.5 18 9.5" /></svg>
                  </div>
                  {yearDropdownOpen && (
                    <div style={{
                      position: 'absolute', top: 40, left: 0, right: 0, zIndex: 50,
                      maxHeight: 200, overflowY: 'auto',
                      background: '#fff', borderRadius: 12,
                      border: '1px solid rgba(35,37,58,.08)',
                      boxShadow: '0 16px 40px rgba(21,22,34,.18)',
                      padding: 5, animation: 'enjIn .14s ease both',
                    }}>
                      {Array.from({ length: 5 }, (_, i) => calYear - 2 + i).map(y => (
                        <div key={y} onClick={() => { setCalYear(y); setYearDropdownOpen(false); }} style={{
                          display: 'flex', alignItems: 'center', height: 34, padding: '0 10px',
                          borderRadius: 9,
                          background: y === calYear ? 'rgba(244,87,77,.1)' : 'transparent',
                          fontSize: 13.5, fontWeight: 800,
                          color: y === calYear ? CORAL : TEXT,
                          cursor: 'pointer',
                        }}
                          onMouseEnter={e => { if (y !== calYear) (e.currentTarget.style.background = 'rgba(244,87,77,.08)'); }}
                          onMouseLeave={e => { if (y !== calYear) (e.currentTarget.style.background = 'transparent'); }}
                        >{y}</div>
                      ))}
                    </div>
                  )}
                </div>

                <div onClick={() => {
                  if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
                  else setCalMonth(m => m + 1);
                  setMonthDropdownOpen(false); setYearDropdownOpen(false);
                }} style={{
                  flex: 'none', width: 32, height: 32, borderRadius: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(35,37,58,.5)', cursor: 'pointer',
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18" /></svg>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginTop: 10 }}>
                {WEEKDAYS.map(w => (
                  <div key={w} style={{ height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900, color: 'rgba(35,37,58,.35)' }}>{w}</div>
                ))}
                {(() => {
                  const totalDays = daysInMonth(calYear, calMonth);
                  const offset = startDayOfMonth(calYear, calMonth);
                  const cells: React.ReactNode[] = [];

                  for (let i = 0; i < offset; i++) {
                    cells.push(<div key={`empty-${i}`} style={{ height: 36 }} />);
                  }

                  for (let day = 1; day <= totalDays; day++) {
                    const date = new Date(calYear, calMonth, day);
                    date.setHours(0, 0, 0, 0);
                    const isStart = isSameDay(date, customFrom);
                    const isEnd   = isSameDay(date, customTo);
                    const isInRange = isBetween(date, customFrom, customTo);
                    const isSelected = isStart || isEnd;

                    let bandBg = 'transparent';
                    let bandRadius = '0';
                    if (isStart && customTo && !isSameDay(customFrom, customTo)) {
                      bandBg = 'rgba(244,87,77,.1)';
                      bandRadius = '10px 0 0 10px';
                    } else if (isEnd && customFrom && !isSameDay(customFrom, customTo)) {
                      bandBg = 'rgba(244,87,77,.1)';
                      bandRadius = '0 10px 10px 0';
                    } else if (isStart && isEnd) {
                      bandBg = 'transparent';
                      bandRadius = '10px';
                    } else if (isInRange) {
                      bandBg = 'rgba(244,87,77,.1)';
                      bandRadius = '0';
                    }

                    const circleBg = isSelected ? CORAL : 'transparent';
                    const circleFg = isSelected ? '#fff' : TEXT;
                    const weight = isSelected ? 900 : 700;

                    cells.push(
                      <div key={day} onClick={() => pickDay(day)} style={{
                        height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: bandBg, borderRadius: bandRadius, cursor: 'pointer',
                      }}>
                        <div
                          onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(35,37,58,.06)'; }}
                          onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                          style={{
                            width: 32, height: 32, borderRadius: 10,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: circleBg, color: circleFg,
                            fontSize: 13.5, fontWeight: weight,
                            transition: 'background .12s',
                          }}
                        >{day}</div>
                      </div>
                    );
                  }
                  return cells;
                })()}
              </div>

              <div style={{ fontSize: 12.5, fontWeight: 800, color: 'rgba(35,37,58,.45)', marginTop: 14 }}>
                {customFrom && customTo
                  ? `${formatDateShort(customFrom)}  \u2013  ${formatDateShort(customTo)}`
                  : customFrom
                    ? `${formatDateShort(customFrom)}  \u2013  ...`
                    : t('analytics.selectDateRange')}
              </div>

              <div style={{ display: 'flex', gap: 9, marginTop: 14 }}>
                <div onClick={() => setCustomOpen(false)} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: 42, borderRadius: 12, background: '#fff',
                  border: '1.5px solid rgba(35,37,58,.14)',
                  fontSize: 14, fontWeight: 800, cursor: 'pointer',
                }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(35,37,58,.3)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(35,37,58,.14)')}
                >{t('analytics.cancel')}</div>
                <div onClick={applyCustomRange} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: 42, borderRadius: 12,
                  background: customFrom && customTo ? CORAL : 'rgba(244,87,77,.4)',
                  color: '#fff', fontSize: 14, fontWeight: 800,
                  cursor: customFrom && customTo ? 'pointer' : 'default',
                  boxShadow: customFrom && customTo ? '0 6px 16px rgba(244,87,77,.28)' : 'none',
                }}
                  onMouseEnter={e => { if (customFrom && customTo) e.currentTarget.style.background = '#E6483E'; }}
                  onMouseLeave={e => { if (customFrom && customTo) e.currentTarget.style.background = CORAL; }}
                >{t('analytics.apply')}</div>
              </div>
            </div>
          )}
        </div>
      </div>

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

      {activeTab === 'overview' && (
        <div style={{ marginTop: 24 }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 64 }}>
              <svg width="32" height="32" viewBox="0 0 24 24" style={{ animation: 'spin 1s linear infinite' }}>
                <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(35,37,58,.15)" strokeWidth="3" />
                <path d="M12 2a10 10 0 0 1 10 10" fill="none" stroke={CORAL} strokeWidth="3" strokeLinecap="round" />
              </svg>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(196px,1fr))', gap: 16 }}>
                {[
                  { label: t('analytics.profileViews'), value: ovTotalProfileViews },
                  { label: t('analytics.menuViews'),    value: ovTotalMenuOpens },
                  { label: t('analytics.qrCodeUse'),    value: ovTotalQrScans },
                ].map(m => (
                  <div key={m.label} style={{ ...cardStyle, padding: 20 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: '.3px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.45)' }}>{m.label}</div>
                    <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: '-1.1px', marginTop: 8 }}>{fmt(m.value)}</div>
                  </div>
                ))}
              </div>

              <div style={{ ...cardStyle, marginTop: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ fontSize: 17, fontWeight: 900 }}>{t('analytics.profileViewsOverTime')}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <LegendChip name={t('analytics.profileViewsLegend')} color={CORAL}  active={ovProfile} onClick={() => setOvProfile(v => !v)} />
                    <LegendChip name={t('analytics.menuViewsLegend')}    color={BLUE}   active={ovMenu}    onClick={() => setOvMenu(v => !v)} />
                    <LegendChip name={t('analytics.qrScansLegend')}      color={GREEN}  active={ovQr}      onClick={() => setOvQr(v => !v)} />
                  </div>
                </div>
                {ovSeries.length > 0 ? (
                  <LineChart series={ovSeries} labels={xLabels} />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(35,37,58,.35)', fontSize: 14, fontWeight: 700 }}>
                    {t('analytics.noData')}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'discounts' && (
        <div style={{ marginTop: 24 }}>
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>{t('analytics.qrScansPerDiscount')}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {discountSeries.map((s, i) => (
                  <LegendChip key={s.name} name={s.name} color={s.color} active={discToggles[i]} onClick={() => toggleDisc(i)} />
                ))}
              </div>
            </div>
            <LineChart series={discSeries} labels={discLabels} />
          </div>

          <div style={{ ...cardStyle, padding: '8px 24px', marginTop: 20 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '16px 0 12px',
              fontSize: 11.5, fontWeight: 900, letterSpacing: '.5px',
              textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.4)',
            }}>
              <div style={{ flex: 1 }}>{t('analytics.discount')}</div>
              <div style={{ width: 96, textAlign: 'right' as const }}>{t('analytics.total')}</div>
            </div>
            {discountSeries.map((s, i) => (
              <DiscountRow key={s.name} name={s.name} color={s.color} total={s.total}
                active={discToggles[i]} onClick={() => toggleDisc(i)} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'menu' && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
            <div style={cardStyle}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>{t('analytics.mostViewedDishes')}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, paddingBottom: 2 }}>
                <div style={{ flex: 1 }} />
                <div style={{ flexShrink: 0, width: 74, textAlign: 'right' as const, fontSize: 11.5, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.4)' }}>{t('analytics.views')}</div>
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

            <div style={cardStyle}>
              <div style={{ fontSize: 17, fontWeight: 900 }}>{t('analytics.mostLikedDishes')}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, paddingBottom: 2 }}>
                <div style={{ flex: 1 }} />
                <div style={{ flexShrink: 0, width: 74, textAlign: 'right' as const, fontSize: 11.5, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.4)' }}>{t('analytics.likes')}</div>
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
            <div style={{ fontSize: 18, fontWeight: 900, color: 'rgba(35,37,58,.5)' }}>{t('analytics.comingSoon')}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(35,37,58,.35)', marginTop: 6 }}>
              {t('analytics.loyaltyComingSoon')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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
