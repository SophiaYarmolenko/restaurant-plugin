import { useState, useEffect, useMemo } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Discount, Dish, Category } from '../types';

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box' as const, height: 44, padding: '0 13px',
  border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 12,
  fontSize: 15, fontWeight: 800, color: '#23253A', outline: 'none',
  transition: 'border-color .15s, box-shadow .15s',
};
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const,
  color: 'rgba(35,37,58,.45)', marginBottom: 6,
};

interface TimeSlot { from: string; to: string }

const CARD_TYPES = ['ALL', 'MEMBER', 'STUDENT', 'PENSIONER', 'BUSINESS'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EMPTY = {
  name: '', description: '', longDescription: '', discountType: 'PERCENTAGE' as Discount['discountType'],
  value: '', cardTypes: ['ALL'], startAt: '', endAt: '',
  recurring: false, recurringDays: [] as number[],
  timeSlots: [{ from: '', to: '' }] as TimeSlot[],
  dishIds: [] as string[],
  wholeMenu: true,
};

type FilterTab = 'all' | 'active' | 'inactive';

function badgeColor(type: Discount['discountType']): string {
  if (type === 'PERCENTAGE') return '#F4574D';
  if (type === 'FIXED_AMOUNT') return '#3B82F6';
  return '#22C55E';
}

function badgeText(d: Discount): string {
  if (d.discountType === 'PERCENTAGE') return `-${d.value}%`;
  if (d.discountType === 'FIXED_AMOUNT') return `-${d.value} PLN`;
  return 'Free item';
}

function windowLabel(d: Discount): string {
  if (d.recurring) {
    const days = (d.recurringDays || []).map(i => DAY_NAMES[i]).join(', ');
    const time = d.recurringStartTime && d.recurringEndTime
      ? ` ${d.recurringStartTime}\u2013${d.recurringEndTime}`
      : '';
    return days ? `${days}${time}` : 'Recurring';
  }
  if (d.startAt) {
    const start = new Date(d.startAt).toLocaleDateString();
    const end = d.endAt ? ` \u2013 ${new Date(d.endAt).toLocaleDateString()}` : '';
    return `${start}${end}`;
  }
  return 'Always active';
}

export default function Discounts() {
  const { restaurantId } = useRestaurant();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  /* Search & filter */
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  /* Modal item search */
  const [itemQuery, setItemQuery] = useState('');
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set());

  /* Dropdown state */
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);

  /* Confirmation dialog */
  const [confirmDialog, setConfirmDialog] = useState<{ discountId: string } | null>(null);

  const load = async () => {
    if (!restaurantId) return;
    const [d, ds, cats] = await Promise.all([
      api.discounts.list(restaurantId),
      api.dishes.list(restaurantId),
      api.categories.list(restaurantId),
    ]);
    setDiscounts(d); setDishes(ds); setCategories(cats);
  };
  useEffect(() => { load(); }, [restaurantId]);

  const openForm = (d?: Discount) => {
    if (d) {
      setEditId(d.id);
      const initialSlot: TimeSlot = {
        from: d.recurringStartTime || '',
        to: d.recurringEndTime || '',
      };
      setForm({
        name: d.name, description: d.description || '', longDescription: '',
        discountType: d.discountType,
        value: d.value ? String(d.value) : '', cardTypes: d.cardTypes,
        startAt: d.startAt ? d.startAt.slice(0, 16) : '', endAt: d.endAt ? d.endAt.slice(0, 16) : '',
        recurring: d.recurring, recurringDays: d.recurringDays || [],
        timeSlots: (initialSlot.from || initialSlot.to) ? [initialSlot] : [{ from: '', to: '' }],
        dishIds: d.dishIds || [],
        wholeMenu: !d.dishIds || d.dishIds.length === 0,
      });
    } else { setEditId(null); setForm({ ...EMPTY, timeSlots: [{ from: '', to: '' }] }); }
    setItemQuery('');
    setOpenCategories(new Set());
    setTypeDropdownOpen(false);
  };

  const save = async () => {
    if (!restaurantId || !form) return;
    const firstSlot = form.timeSlots[0] || { from: '', to: '' };
    const data = {
      name: form.name, description: form.description || null, discountType: form.discountType,
      value: form.value ? parseFloat(form.value) : null, cardTypes: form.cardTypes,
      startAt: form.startAt ? new Date(form.startAt).toISOString() : new Date().toISOString(),
      endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
      recurring: form.recurring, recurringDays: form.recurringDays,
      recurringStartTime: firstSlot.from || null, recurringEndTime: firstSlot.to || null,
      dishIds: form.wholeMenu ? [] : form.dishIds, active: true,
    };
    if (editId) await api.discounts.update(restaurantId, editId, data);
    else await api.discounts.create(restaurantId, data);
    setForm(null); load();
  };

  const confirmRemove = (id: string) => {
    setConfirmDialog({ discountId: id });
  };

  const executeRemove = async () => {
    if (!restaurantId || !confirmDialog) return;
    await api.discounts.delete(restaurantId, confirmDialog.discountId);
    setConfirmDialog(null);
    setForm(null);
    load();
  };

  const toggleIn = (arr: string[], val: string) => arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];
  const toggleDay = (day: number) => { if (!form) return; setForm({ ...form, recurringDays: form.recurringDays.includes(day) ? form.recurringDays.filter(d => d !== day) : [...form.recurringDays, day] }); };

  const addTimeSlot = () => { if (!form) return; setForm({ ...form, timeSlots: [...form.timeSlots, { from: '', to: '' }] }); };
  const removeTimeSlot = (index: number) => { if (!form) return; const next = form.timeSlots.filter((_, i) => i !== index); setForm({ ...form, timeSlots: next.length > 0 ? next : [{ from: '', to: '' }] }); };
  const updateTimeSlot = (index: number, field: 'from' | 'to', value: string) => { if (!form) return; const next = form.timeSlots.map((s, i) => i === index ? { ...s, [field]: value } : s); setForm({ ...form, timeSlots: next }); };

  /* Filtered discounts */
  const activeCount = discounts.filter(d => d.active).length;
  const inactiveCount = discounts.filter(d => !d.active).length;

  const filteredDiscounts = useMemo(() => {
    let list = discounts;
    if (filterTab === 'active') list = list.filter(d => d.active);
    if (filterTab === 'inactive') list = list.filter(d => !d.active);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q));
    }
    return list;
  }, [discounts, filterTab, searchQuery]);

  /* Category tree for the modal item picker */
  const menuTree = useMemo(() => {
    const q = itemQuery.toLowerCase();
    return categories
      .map(cat => {
        const catDishes = dishes.filter(d => d.categoryId === cat.id && (!q || d.name.toLowerCase().includes(q)));
        return { ...cat, dishes: catDishes };
      })
      .filter(cat => cat.dishes.length > 0);
  }, [categories, dishes, itemQuery]);

  const f = form;

  const discTypeLabel = (t: Discount['discountType']) => {
    if (t === 'PERCENTAGE') return 'Percentage (%)';
    if (t === 'FIXED_AMOUNT') return 'Fixed amount (PLN)';
    return 'Free item';
  };

  const totalDishCount = dishes.length;
  const selectedDishCount = f ? f.dishIds.length : 0;

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Discounts</div>
        <div
          onClick={() => openForm()}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 20px',
            borderRadius: 13, background: '#F4574D', color: '#fff',
            fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
            boxShadow: '0 6px 16px rgba(244,87,77,.28)',
          }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Create discount
        </div>
      </div>

      {/* Search + Filter pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
        {/* Search bar */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 9, height: 38, padding: '0 14px',
          borderRadius: 99, background: '#fff',
          border: `1.5px solid ${searchFocused ? '#F4574D' : 'rgba(35,37,58,.13)'}`,
          boxShadow: searchFocused ? '0 0 0 3px rgba(244,87,77,.14)' : 'none',
          minWidth: 250, transition: 'border-color .15s, box-shadow .15s',
        }}>
          <svg style={{ flex: 'none' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(35,37,58,.45)" strokeWidth="2.6" strokeLinecap="round"><circle cx="11" cy="11" r="6.5"/><line x1="16" y1="16" x2="20" y2="20"/></svg>
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search discounts by name"
            style={{
              flex: 1, minWidth: 0, border: 'none', background: 'transparent',
              fontSize: 14, fontWeight: 800, color: '#23253A', outline: 'none',
            }}
          />
          {searchQuery && (
            <div
              onClick={() => setSearchQuery('')}
              style={{
                flex: 'none', width: 20, height: 20, borderRadius: '50%',
                background: 'rgba(35,37,58,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'rgba(35,37,58,.5)', cursor: 'pointer',
              }}
            >
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
            </div>
          )}
        </div>

        {/* Filter pills */}
        {([
          { key: 'all' as FilterTab, label: 'All', count: discounts.length },
          { key: 'active' as FilterTab, label: 'Active', count: activeCount },
          { key: 'inactive' as FilterTab, label: 'Inactive', count: inactiveCount },
        ]).map(pill => {
          const active = filterTab === pill.key;
          return (
            <div
              key={pill.key}
              onClick={() => setFilterTab(pill.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 15px',
                borderRadius: 99, cursor: 'pointer', transition: 'all .15s',
                fontSize: '13.5px', fontWeight: 800,
                background: active ? '#F4574D' : '#fff',
                color: active ? '#fff' : 'rgba(35,37,58,.55)',
                border: active ? '1.5px solid #F4574D' : '1.5px solid rgba(35,37,58,.13)',
              }}
            >
              {pill.label}
              <span style={{
                fontSize: '11.5px', fontWeight: 900, padding: '2px 7px', borderRadius: 99,
                background: active ? 'rgba(255,255,255,.25)' : 'rgba(35,37,58,.08)',
              }}>{pill.count}</span>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {filteredDiscounts.length === 0 && !f && (
        <div style={{
          background: '#fff', borderRadius: 20, border: '1.5px dashed rgba(35,37,58,.16)',
          padding: '56px 30px', marginTop: 20, textAlign: 'center' as const,
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: 18, background: 'rgba(244,87,77,.1)',
            color: '#F4574D', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>
          </div>
          <div style={{ fontSize: 19, fontWeight: 900, marginTop: 16 }}>No discounts yet</div>
          <div style={{
            fontSize: '14.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6,
            maxWidth: 360, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.45,
          }}>Create your first offer and it will appear in the app instantly.</div>
          <div
            onClick={() => openForm()}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 20px',
              borderRadius: 13, background: '#F4574D', color: '#fff',
              fontSize: '14.5px', fontWeight: 800, marginTop: 20,
              boxShadow: '0 6px 16px rgba(244,87,77,.28)', cursor: 'pointer',
            }}
          >Create your first discount</div>
        </div>
      )}

      {/* Discount cards grid */}
      {filteredDiscounts.length > 0 && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 16, marginTop: 20,
        }}>
          {filteredDiscounts.map(d => {
            const isHovered = hoveredCard === d.id;
            return (
              <div
                key={d.id}
                onClick={() => openForm(d)}
                onMouseEnter={() => setHoveredCard(d.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  background: '#fff', borderRadius: 20, padding: 20,
                  boxShadow: isHovered ? '0 10px 26px rgba(35,37,58,.11)' : '0 2px 12px rgba(35,37,58,.06)',
                  border: '1px solid rgba(35,37,58,.05)', cursor: 'pointer',
                  transition: 'transform .15s, box-shadow .15s',
                  transform: isHovered ? 'translateY(-3px)' : 'none',
                }}
              >
                {/* Badge + Status */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{
                    fontSize: 19, fontWeight: 900, color: '#fff',
                    background: badgeColor(d.discountType),
                    padding: '6px 14px', borderRadius: 99,
                  }}>{badgeText(d)}</div>
                  <div style={{
                    fontSize: 11, fontWeight: 900, letterSpacing: '.4px', textTransform: 'uppercase' as const,
                    padding: '5px 10px', borderRadius: 99,
                    color: d.active ? '#1B8553' : 'rgba(35,37,58,.5)',
                    background: d.active ? 'rgba(52,168,83,.12)' : 'rgba(35,37,58,.06)',
                  }}>{d.active ? 'Active' : 'Inactive'}</div>
                </div>

                {/* Name */}
                <div style={{ fontSize: '17.5px', fontWeight: 900, marginTop: 15, lineHeight: 1.2 }}>{d.name}</div>

                {/* Description */}
                {d.description && (
                  <div style={{
                    fontSize: '13.5px', fontWeight: 600, color: 'rgba(35,37,58,.55)',
                    marginTop: 6, lineHeight: 1.4,
                  }}>{d.description}</div>
                )}

                {/* Clock + window */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontSize: 13, fontWeight: 800, color: 'rgba(35,37,58,.5)', marginTop: 13,
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7.5 12 12 15.5 14"/></svg>
                  {windowLabel(d)}
                </div>

                {/* Footer: QR icon + scans + items */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(35,37,58,.07)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 800, color: 'rgba(35,37,58,.5)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><line x1="14" y1="14" x2="14" y2="17"/></svg>
                    0 scans
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'rgba(35,37,58,.45)' }}>
                    {d.dishIds && d.dishIds.length > 0 ? `${d.dishIds.length} items` : 'Entire menu'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal editor */}
      {f && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 70,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32,
        }}>
          {/* Overlay */}
          <div
            onClick={() => setForm(null)}
            style={{ position: 'absolute', inset: 0, background: 'rgba(21,22,34,.5)' }}
          />

          {/* Modal card */}
          <div style={{
            position: 'relative', width: 'min(900px, 94vw)',
            maxHeight: 'calc(100vh - 64px)', background: '#FAF1E8', borderRadius: 24,
            boxShadow: '0 28px 70px rgba(21,22,34,.34)', overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
            animation: 'enjPop .22s cubic-bezier(.2,1.2,.4,1) both',
          }}>
            {/* Modal header */}
            <div style={{
              flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 14, padding: '20px 24px', borderBottom: '1px solid rgba(35,37,58,.08)',
            }}>
              <div style={{ fontSize: 20, fontWeight: 900 }}>{editId ? 'Edit discount' : 'New discount'}</div>
              <div
                onClick={() => setForm(null)}
                style={{
                  width: 34, height: 34, borderRadius: 11, background: 'rgba(35,37,58,.06)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(35,37,58,.5)', cursor: 'pointer',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
              </div>
            </div>

            {/* Modal body (scrollable) */}
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '22px 24px 24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                {/* Name / Description section */}
                <div style={{
                  background: '#fff', borderRadius: 18, padding: 20,
                  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
                }}>
                  <div>
                    <div style={labelStyle}>Name</div>
                    <input
                      value={f.name}
                      onChange={e => setForm({ ...f, name: e.target.value })}
                      placeholder='e.g. Lunch -15%'
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                      <div style={labelStyle}>Short description</div>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)' }}>shown on the discount card</div>
                    </div>
                    <textarea
                      value={f.description}
                      onChange={e => setForm({ ...f, description: e.target.value })}
                      rows={2}
                      placeholder="One line the customer sees on the card"
                      style={{
                        ...inputStyle, height: 'auto', padding: '11px 13px',
                        resize: 'none' as const, lineHeight: 1.45, fontWeight: 700,
                      }}
                    />
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                      <div style={labelStyle}>Full description</div>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)' }}>shown when the discount is opened</div>
                    </div>
                    <textarea
                      value={f.longDescription}
                      onChange={e => setForm({ ...f, longDescription: e.target.value })}
                      rows={4}
                      placeholder="Terms, what's included, anything a guest should know before showing the QR."
                      style={{
                        ...inputStyle, height: 'auto', padding: '11px 13px',
                        resize: 'vertical' as const, lineHeight: 1.45, fontWeight: 700,
                      }}
                    />
                  </div>
                </div>

                {/* Discount type section */}
                <div style={{
                  background: '#fff', borderRadius: 18, padding: 20,
                  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
                }}>
                  <div style={{ fontSize: 16, fontWeight: 900, marginBottom: 14 }}>Discount type</div>
                  <div style={{ maxWidth: 280, position: 'relative' }}>
                    <div
                      onClick={() => setTypeDropdownOpen(!typeDropdownOpen)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10, height: 46, padding: '0 12px 0 14px',
                        border: `1.5px solid ${typeDropdownOpen ? '#F4574D' : 'rgba(35,37,58,.13)'}`,
                        borderRadius: 12, background: '#fff', cursor: 'pointer',
                        boxShadow: typeDropdownOpen ? '0 0 0 3px rgba(244,87,77,.14)' : 'none',
                        transition: 'border-color .15s, box-shadow .15s',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 800, color: '#23253A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {discTypeLabel(f.discountType)}
                      </div>
                      <div style={{
                        flex: 'none', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'rgba(35,37,58,.5)', transform: typeDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform .18s ease',
                      }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9.5 12 15.5 18 9.5"/></svg>
                      </div>
                    </div>
                    {typeDropdownOpen && (
                      <div style={{
                        position: 'absolute', top: 52, left: 0, right: 0, zIndex: 30,
                        background: '#fff', borderRadius: 14, border: '1px solid rgba(35,37,58,.08)',
                        boxShadow: '0 16px 40px rgba(21,22,34,.18)', padding: 6,
                        animation: 'enjIn .14s ease both',
                      }}>
                        {(['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_ITEM'] as Discount['discountType'][]).map(opt => {
                          const isSelected = f.discountType === opt;
                          return (
                            <div
                              key={opt}
                              onClick={() => { setForm({ ...f, discountType: opt }); setTypeDropdownOpen(false); }}
                              style={{
                                display: 'flex', alignItems: 'center', height: 40, padding: '0 11px', borderRadius: 10,
                                background: isSelected ? 'rgba(244,87,77,.08)' : 'transparent',
                                fontSize: '14.5px', fontWeight: 800,
                                color: isSelected ? '#F4574D' : '#23253A', cursor: 'pointer',
                                transition: 'background .12s',
                              }}
                            >{discTypeLabel(opt)}</div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {f.discountType !== 'FREE_ITEM' && (
                    <div style={{ marginTop: 14, maxWidth: 220 }}>
                      <div style={labelStyle}>{f.discountType === 'PERCENTAGE' ? 'Percentage' : 'Amount'}</div>
                      <div style={{
                        display: 'flex', alignItems: 'center', height: 44,
                        border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 12, background: '#fff', overflow: 'hidden',
                      }}>
                        <input
                          value={f.value}
                          onChange={e => setForm({ ...f, value: e.target.value })}
                          inputMode="decimal"
                          style={{
                            flex: 1, minWidth: 0, height: '100%', padding: '0 13px',
                            border: 'none', background: 'transparent', fontSize: 15, fontWeight: 900,
                            color: '#23253A', outline: 'none',
                          }}
                        />
                        <div style={{
                          flex: 'none', height: '100%', display: 'flex', alignItems: 'center', padding: '0 14px',
                          background: 'rgba(35,37,58,.05)', borderLeft: '1.5px solid rgba(35,37,58,.1)',
                          fontSize: 14, fontWeight: 900, color: 'rgba(35,37,58,.55)',
                        }}>{f.discountType === 'PERCENTAGE' ? '%' : 'PLN'}</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Schedule section */}
                <div style={{
                  background: '#fff', borderRadius: 18, padding: 20,
                  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
                }}>
                  <div style={{ fontSize: 16, fontWeight: 900 }}>Schedule</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 13 }}>
                    {[
                      { key: true, label: 'Recurring', hint: 'Repeats every week on selected days & times.' },
                      { key: false, label: 'One-time', hint: 'Runs between specific start & end dates.' },
                    ].map(opt => {
                      const selected = f.recurring === opt.key;
                      return (
                        <div
                          key={String(opt.key)}
                          onClick={() => setForm({ ...f, recurring: opt.key })}
                          style={{
                            padding: '13px 15px', borderRadius: 14, cursor: 'pointer', transition: 'all .15s',
                            border: `1.5px solid ${selected ? '#F4574D' : 'rgba(35,37,58,.13)'}`,
                            background: selected ? 'rgba(244,87,77,.06)' : '#fff',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <div style={{
                              flex: 'none', width: 17, height: 17, borderRadius: '50%',
                              border: `2px solid ${selected ? '#F4574D' : 'rgba(35,37,58,.2)'}`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
                            }}>
                              <div style={{ width: 8, height: 8, borderRadius: '50%', background: selected ? '#F4574D' : 'transparent' }} />
                            </div>
                            <div style={{ fontSize: '14.5px', fontWeight: 900, color: selected ? '#F4574D' : '#23253A' }}>{opt.label}</div>
                          </div>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5, paddingLeft: 26, lineHeight: 1.35 }}>{opt.hint}</div>
                        </div>
                      );
                    })}
                  </div>

                  {f.recurring && (
                    <>
                      <div style={{ marginTop: 16 }}>
                        <div style={{ ...labelStyle, marginBottom: 7 }}>Repeats on</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {DAY_NAMES.map((name, i) => {
                            const on = f.recurringDays.includes(i);
                            return (
                              <div
                                key={i}
                                onClick={() => toggleDay(i)}
                                style={{
                                  width: 44, height: 44, borderRadius: 12,
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  fontSize: '12.5px', fontWeight: 900, cursor: 'pointer', transition: 'all .15s',
                                  background: on ? '#F4574D' : 'transparent',
                                  color: on ? '#fff' : 'rgba(35,37,58,.5)',
                                  border: on ? 'none' : '1.5px solid rgba(35,37,58,.13)',
                                }}
                              >{name}</div>
                            );
                          })}
                        </div>
                      </div>
                      <div style={{ marginTop: 16 }}>
                        <div style={{ ...labelStyle, marginBottom: 7 }}>Time intervals</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {f.timeSlots.map((slot, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                              <input
                                type="time"
                                value={slot.from}
                                onChange={e => updateTimeSlot(idx, 'from', e.target.value)}
                                style={{ ...inputStyle, width: 'auto', boxSizing: 'border-box' }}
                              />
                              <div style={{ fontSize: 14, fontWeight: 800, color: 'rgba(35,37,58,.35)' }}>to</div>
                              <input
                                type="time"
                                value={slot.to}
                                onChange={e => updateTimeSlot(idx, 'to', e.target.value)}
                                style={{ ...inputStyle, width: 'auto', boxSizing: 'border-box' }}
                              />
                              <div style={{ flex: 1 }} />
                              <div
                                onClick={() => removeTimeSlot(idx)}
                                style={{
                                  flex: 'none', width: 44, height: 44, borderRadius: 12,
                                  background: 'rgba(244,87,77,.09)', border: '1.5px solid rgba(244,87,77,.28)',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  color: '#F4574D', cursor: 'pointer', transition: 'all .15s',
                                }}
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/><path d="M10.5 10.5v6M13.5 10.5v6"/></svg>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div
                          onClick={addTimeSlot}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8, height: 40,
                            padding: '0 15px', borderRadius: 12, border: '1.5px dashed rgba(35,37,58,.2)',
                            color: '#F4574D', fontSize: '13.5px', fontWeight: 800, marginTop: 9,
                            cursor: 'pointer', transition: 'all .15s',
                          }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                          Add time interval
                        </div>
                      </div>
                    </>
                  )}

                  {!f.recurring && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
                      <div>
                        <div style={labelStyle}>Starts</div>
                        <input type="date" value={f.startAt ? f.startAt.slice(0, 10) : ''} onChange={e => setForm({ ...f, startAt: e.target.value })} style={inputStyle} />
                      </div>
                      <div>
                        <div style={labelStyle}>Ends</div>
                        <input type="date" value={f.endAt ? f.endAt.slice(0, 10) : ''} onChange={e => setForm({ ...f, endAt: e.target.value })} style={inputStyle} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Applies to section */}
                <div style={{
                  background: '#fff', borderRadius: 18, padding: 20,
                  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
                }}>
                  <div style={{ fontSize: 16, fontWeight: 900 }}>Applies to</div>
                  <div style={{ marginTop: 13 }}>
                    <div style={labelStyle}>Customer types</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {CARD_TYPES.map(ct => {
                        const active = f.cardTypes.includes(ct);
                        return (
                          <div
                            key={ct}
                            onClick={() => { const next = toggleIn(f.cardTypes, ct); setForm({ ...f, cardTypes: next.length > 0 ? next : ['ALL'] }); }}
                            style={{
                              display: 'flex', alignItems: 'center', height: 38, padding: '0 15px',
                              borderRadius: 99, fontSize: '13.5px', fontWeight: 800, cursor: 'pointer', transition: 'all .15s',
                              background: active ? 'rgba(244,87,77,.12)' : 'transparent',
                              color: active ? '#F4574D' : 'rgba(35,37,58,.5)',
                              border: active ? '1.5px solid rgba(244,87,77,.3)' : '1.5px solid rgba(35,37,58,.13)',
                            }}
                          >{ct}</div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Whole menu toggle */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(35,37,58,.07)',
                  }}>
                    <div>
                      <div style={{ fontSize: '14.5px', fontWeight: 900 }}>Applies to the entire menu</div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>Turn off to pick individual dishes.</div>
                    </div>
                    <div onClick={() => setForm({ ...f, wholeMenu: !f.wholeMenu })} style={{ cursor: 'pointer' }}>
                      <div style={{
                        width: 52, height: 30, borderRadius: 99, position: 'relative', transition: 'background .2s',
                        background: f.wholeMenu ? '#F4574D' : 'rgba(35,37,58,.18)',
                      }}>
                        <div style={{
                          position: 'absolute', top: 3, left: f.wholeMenu ? 25 : 3,
                          width: 24, height: 24, borderRadius: '50%', background: '#fff',
                          boxShadow: '0 2px 6px rgba(35,37,58,.25)', transition: 'left .2s',
                        }} />
                      </div>
                    </div>
                  </div>

                  {/* Item picker */}
                  {!f.wholeMenu && (
                    <div style={{ marginTop: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                        <div style={{
                          flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 9,
                          height: 42, padding: '0 13px', borderRadius: 12,
                          border: '1.5px solid rgba(35,37,58,.13)', background: '#fff',
                        }}>
                          <svg style={{ flex: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(35,37,58,.42)" strokeWidth="2.6" strokeLinecap="round"><circle cx="11" cy="11" r="6.5"/><line x1="16" y1="16" x2="20" y2="20"/></svg>
                          <input
                            value={itemQuery}
                            onChange={e => setItemQuery(e.target.value)}
                            placeholder="Search by dish"
                            style={{
                              flex: 1, minWidth: 0, border: 'none', background: 'transparent',
                              fontSize: '14.5px', fontWeight: 800, color: '#23253A', outline: 'none',
                            }}
                          />
                          {itemQuery && (
                            <div
                              onClick={() => setItemQuery('')}
                              style={{
                                flex: 'none', width: 22, height: 22, borderRadius: '50%',
                                background: 'rgba(35,37,58,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'rgba(35,37,58,.55)', cursor: 'pointer',
                              }}
                            >
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>
                            </div>
                          )}
                        </div>
                        <div style={{ flex: 'none', fontSize: 13, fontWeight: 800, color: 'rgba(35,37,58,.5)', whiteSpace: 'nowrap' }}>
                          {selectedDishCount} of {totalDishCount} selected
                        </div>
                      </div>

                      <div style={{
                        border: '1.5px solid rgba(35,37,58,.1)', borderRadius: 14,
                        overflow: 'hidden', maxHeight: 340, overflowY: 'auto',
                      }}>
                        {menuTree.map(cat => {
                          const catOpen = openCategories.has(cat.id);
                          const allOn = cat.dishes.every(d => f.dishIds.includes(d.id));
                          const someOn = !allOn && cat.dishes.some(d => f.dishIds.includes(d.id));
                          const toggleCatAll = () => {
                            if (allOn) {
                              const ids = cat.dishes.map(d => d.id);
                              setForm({ ...f, dishIds: f.dishIds.filter(id => !ids.includes(id)) });
                            } else {
                              const ids = new Set([...f.dishIds, ...cat.dishes.map(d => d.id)]);
                              setForm({ ...f, dishIds: Array.from(ids) });
                            }
                          };
                          const toggleCatOpen = () => {
                            const next = new Set(openCategories);
                            if (catOpen) next.delete(cat.id); else next.add(cat.id);
                            setOpenCategories(next);
                          };
                          const selectedInCat = cat.dishes.filter(d => f.dishIds.includes(d.id)).length;
                          return (
                            <div key={cat.id} style={{ borderTop: '1px solid rgba(35,37,58,.06)' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px', background: 'rgba(35,37,58,.03)' }}>
                                <div
                                  onClick={toggleCatAll}
                                  style={{
                                    flex: 'none', width: 20, height: 20, borderRadius: 6, boxSizing: 'border-box',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff',
                                    background: allOn ? '#F4574D' : someOn ? '#F4574D' : 'transparent',
                                    border: `1.5px solid ${allOn || someOn ? '#F4574D' : 'rgba(35,37,58,.2)'}`,
                                  }}
                                >
                                  {allOn && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="5 12.5 10 17.5 19 7"/></svg>}
                                  {someOn && <div style={{ width: 9, height: 2.5, borderRadius: 2, background: '#fff' }} />}
                                </div>
                                <div onClick={toggleCatOpen} style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer' }}>
                                  <div style={{ fontSize: '14.5px', fontWeight: 900 }}>{cat.name}</div>
                                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: 'rgba(35,37,58,.42)' }}>{selectedInCat}/{cat.dishes.length}</div>
                                </div>
                                <div onClick={toggleCatOpen} style={{
                                  flex: 'none', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  color: 'rgba(35,37,58,.42)', cursor: 'pointer',
                                  transform: catOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform .18s ease',
                                }}>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9.5 12 15.5 18 9.5"/></svg>
                                </div>
                              </div>
                              {catOpen && cat.dishes.map(d => {
                                const on = f.dishIds.includes(d.id);
                                return (
                                  <div
                                    key={d.id}
                                    onClick={() => setForm({ ...f, dishIds: toggleIn(f.dishIds, d.id) })}
                                    style={{
                                      display: 'flex', alignItems: 'center', gap: 12, padding: '9px 13px 9px 34px',
                                      borderTop: '1px solid rgba(35,37,58,.06)', cursor: 'pointer',
                                    }}
                                  >
                                    <div style={{
                                      flex: 'none', width: 20, height: 20, borderRadius: 6, boxSizing: 'border-box',
                                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                                      background: on ? '#F4574D' : 'transparent',
                                      border: `1.5px solid ${on ? '#F4574D' : 'rgba(35,37,58,.2)'}`,
                                    }}>
                                      {on && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="5 12.5 10 17.5 19 7"/></svg>}
                                    </div>
                                    {d.photoUrl && (
                                      <div style={{ flex: 'none', width: 34, height: 34, borderRadius: 9, overflow: 'hidden', background: '#F3E9DC' }}>
                                        <img src={d.photoUrl} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                      </div>
                                    )}
                                    <div style={{ flex: 1, minWidth: 0, fontSize: '14.5px', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.name}</div>
                                    <div style={{ flex: 'none', fontSize: 14, fontWeight: 900, width: 64, textAlign: 'right' }}>{d.price} PLN</div>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                        {menuTree.length === 0 && itemQuery && (
                          <div style={{ padding: '26px 16px', textAlign: 'center', fontSize: 14, fontWeight: 800, color: 'rgba(35,37,58,.42)' }}>
                            No categories match "{itemQuery}".
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div style={{
              flex: 'none', display: 'flex', alignItems: 'center', gap: 12,
              padding: '16px 24px', borderTop: '1px solid rgba(35,37,58,.08)',
              background: 'rgba(255,255,255,.7)',
            }}>
              {editId && (
                <div
                  onClick={() => confirmRemove(editId)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px',
                    borderRadius: 12, background: 'rgba(244,87,77,.09)', border: '1.5px solid rgba(244,87,77,.28)',
                    color: '#F4574D', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer', transition: 'all .15s',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/><path d="M10.5 10.5v6M13.5 10.5v6"/></svg>
                  Delete discount
                </div>
              )}
              <div style={{ flex: 1 }} />
              <div
                onClick={() => setForm(null)}
                style={{
                  display: 'flex', alignItems: 'center', height: 44, padding: '0 18px',
                  borderRadius: 12, background: '#fff', border: '1.5px solid rgba(35,37,58,.13)',
                  fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
                }}
              >Cancel</div>
              <div
                onClick={save}
                style={{
                  display: 'flex', alignItems: 'center', height: 44, padding: '0 22px',
                  borderRadius: 12, background: '#F4574D', color: '#fff',
                  fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
                  boxShadow: '0 6px 16px rgba(244,87,77,.28)',
                }}
              >Save discount</div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation dialog */}
      {confirmDialog && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 80,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32,
        }}>
          <div
            onClick={() => setConfirmDialog(null)}
            style={{ position: 'absolute', inset: 0, background: 'rgba(21,22,34,.5)' }}
          />
          <div style={{
            position: 'relative', width: '100%', maxWidth: 400,
            background: '#fff', borderRadius: 20, padding: '28px 24px 20px',
            boxShadow: '0 28px 70px rgba(21,22,34,.34)',
            animation: 'enjPop .22s cubic-bezier(.2,1.2,.4,1) both',
          }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#23253A' }}>Delete discount?</div>
            <div style={{
              fontSize: '14.5px', fontWeight: 700, color: 'rgba(35,37,58,.55)',
              marginTop: 8, lineHeight: 1.45,
            }}>This action cannot be undone.</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 22, justifyContent: 'flex-end' }}>
              <div
                onClick={() => setConfirmDialog(null)}
                style={{
                  display: 'flex', alignItems: 'center', height: 44, padding: '0 18px',
                  borderRadius: 12, background: '#fff', border: '1.5px solid rgba(35,37,58,.13)',
                  fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
                }}
              >Cancel</div>
              <div
                onClick={executeRemove}
                style={{
                  display: 'flex', alignItems: 'center', height: 44, padding: '0 20px',
                  borderRadius: 12, background: '#F4574D', color: '#fff',
                  fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
                  boxShadow: '0 6px 16px rgba(244,87,77,.28)',
                }}
              >Delete</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
