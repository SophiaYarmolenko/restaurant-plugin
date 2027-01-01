import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Category, Dish } from '../types';
import { useTranslation } from '../i18n';

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box' as const, height: 46, padding: '0 14px',
  border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 12,
  fontSize: 15, fontWeight: 800, color: '#23253A', outline: 'none',
  transition: 'border-color .15s, box-shadow .15s',
};
const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const,
  color: '#23253A', marginBottom: 6,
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
const deleteBtnStyle: React.CSSProperties = {
  width: 46, height: 46, borderRadius: 12, background: 'rgba(244,87,77,.09)',
  border: '1.5px solid rgba(244,87,77,.28)', display: 'flex', alignItems: 'center',
  justifyContent: 'center', color: '#F4574D', cursor: 'pointer', flexShrink: 0,
};
const deleteIcon = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/><path d="M10.5 10.5v6M13.5 10.5v6"/></svg>;
const plusIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;

const EMPTY_DISH = { name: '', description: '', fullDescription: '', price: '', categoryId: '', tags: '', allergens: '', ingredients: '', calories: '', weight: '', weightUnit: 'g' };
const TAGS = ['Vegan', 'Vegetarian', 'Spicy', 'Bestseller', 'Gluten-free'];

export default function Menu() {
  const { restaurantId } = useRestaurant();
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [newCatName, setNewCatName] = useState('');
  const [dishForm, setDishForm] = useState<typeof EMPTY_DISH | null>(null);
  const [dishId, setDishId] = useState<string | null>(null);
  const [scrollTo, setScrollTo] = useState<string | null>(null);
  const [hoveredDishId, setHoveredDishId] = useState<string | null>(null);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);

  const load = async () => {
    if (!restaurantId) return;
    const [c, d] = await Promise.all([api.categories.list(restaurantId), api.dishes.list(restaurantId)]);
    setCategories(c); setDishes(d);
  };
  useEffect(() => { load(); }, [restaurantId]);

  const addCategory = async () => {
    if (!restaurantId || !newCatName.trim()) return;
    await api.categories.create(restaurantId, { name: newCatName.trim(), sortOrder: categories.length });
    setNewCatName(''); load();
  };
  const deleteCategory = async (id: string) => {
    if (!restaurantId || !confirm(t('menu.deleteCategory'))) return;
    await api.categories.delete(restaurantId, id); load();
  };
  const openDish = (catId: string, dish?: Dish) => {
    setCatDropdownOpen(false);
    if (dish) {
      setDishId(dish.id);
      setDishForm({ name: dish.name, description: dish.description || '', fullDescription: dish.ingredients || '', price: String(dish.price), categoryId: dish.categoryId, tags: (dish.tags || []).join(', '), allergens: (dish.allergens || []).join(', '), ingredients: dish.ingredients || '', calories: dish.calories ? String(dish.calories) : '', weight: dish.weight ? String(dish.weight) : '', weightUnit: dish.weightUnit || 'g' });
    } else {
      setDishId(null);
      setDishForm({ ...EMPTY_DISH, categoryId: catId });
    }
  };
  const saveDish = async () => {
    if (!restaurantId || !dishForm) return;
    const data = {
      categoryId: dishForm.categoryId, name: dishForm.name, description: dishForm.description || null,
      price: parseFloat(dishForm.price), tags: dishForm.tags ? dishForm.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      allergens: dishForm.allergens ? dishForm.allergens.split(',').map(t => t.trim()).filter(Boolean) : [],
      ingredients: dishForm.fullDescription || null, calories: dishForm.calories ? parseInt(dishForm.calories) : null,
      weight: dishForm.weight ? parseInt(dishForm.weight) : null, weightUnit: dishForm.weightUnit || null, active: true,
    };
    if (dishId) await api.dishes.update(restaurantId, dishId, data);
    else await api.dishes.create(restaurantId, data);
    setDishForm(null); load();
  };
  const deleteDish = async (id: string) => {
    if (!restaurantId || !confirm(t('menu.deleteDishConfirm'))) return;
    await api.dishes.delete(restaurantId, id); load();
  };

  const f = dishForm;
  const setF = (field: string, value: string) => setDishForm(prev => prev ? { ...prev, [field]: value } : prev);

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>{t('menu.title')}</div>

      <div style={{ ...cardStyle, marginTop: 26 }}>
        <div style={labelStyle}>{t('menu.categories')}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {categories.map(cat => (
            <div key={cat.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 104px 46px', gap: 10, alignItems: 'center' }}>
              <input defaultValue={cat.name} onBlur={e => { if (e.target.value !== cat.name && restaurantId) api.categories.update(restaurantId, cat.id, { name: e.target.value, sortOrder: cat.sortOrder }).then(load); }}
                style={inputStyle} />
              <button onClick={() => { setScrollTo(cat.id); setTimeout(() => setScrollTo(null), 1000); }} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 46,
                borderRadius: 12, background: '#fff', border: '1.5px solid rgba(35,37,58,.13)',
                color: '#23253A', fontSize: '13.5px', fontWeight: 800, cursor: 'pointer',
              }}>{t('menu.goTo')} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="6 13 12 19 18 13"/></svg></button>
              <div onClick={() => deleteCategory(cat.id)} style={deleteBtnStyle}>{deleteIcon}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 11 }}>
          <input value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder={t('menu.newCategoryName')}
            onKeyDown={e => e.key === 'Enter' && addCategory()} style={{ ...inputStyle, flex: 1 }} />
          <button onClick={addCategory} style={addBtnStyle}>{plusIcon} {t('menu.addCategory')}</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 20 }}>
        {categories.map(cat => {
          const catDishes = dishes.filter(d => d.categoryId === cat.id);
          return (
            <div key={cat.id} id={`cat-${cat.id}`} style={{
              ...cardStyle,
              outline: scrollTo === cat.id ? '2.5px solid #F4574D' : '2.5px solid transparent',
              outlineOffset: 3, transition: 'outline-color .4s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ fontSize: 19, fontWeight: 900 }}>{cat.name}</div>
                <button onClick={() => openDish(cat.id)} style={addBtnStyle}>{plusIcon} {t('menu.addDish')}</button>
              </div>
              {catDishes.length === 0 && (
                <div style={{ border: '1.5px dashed rgba(35,37,58,.16)', borderRadius: 16, padding: '34px 24px', marginTop: 16, textAlign: 'center' as const }}>
                  <div style={{ fontSize: 15, fontWeight: 900 }}>{t('menu.nothingInCategory', { name: cat.name })}</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>{t('menu.addFirstDish')}</div>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(272px,1fr))', gap: 16, marginTop: catDishes.length > 0 ? 16 : 0 }}>
                {catDishes.map(d => {
                  const isHovered = hoveredDishId === d.id;
                  const allergenCount = d.allergens?.length || 0;
                  return (
                  <div key={d.id} onClick={() => openDish(cat.id, d)}
                    onMouseEnter={() => setHoveredDishId(d.id)}
                    onMouseLeave={() => setHoveredDishId(null)}
                    style={{
                    display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' as const,
                    background: '#fff', borderRadius: 18,
                    overflow: 'hidden', border: '1px solid rgba(35,37,58,.1)', cursor: 'pointer',
                    transition: 'transform .15s, box-shadow .15s',
                    ...(isHovered ? { transform: 'translateY(-3px)', boxShadow: '0 10px 26px rgba(35,37,58,.11)' } : {}),
                  }}>
                    <div style={{ position: 'relative', height: 150, background: '#F3E9DC' }}>
                      {d.photoUrl && <img src={d.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                      <div onClick={e => { e.stopPropagation(); deleteDish(d.id); }} style={{
                        position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 9,
                        background: 'rgba(255,255,255,.94)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'rgba(35,37,58,.5)', boxShadow: '0 2px 8px rgba(0,0,0,.12)', cursor: 'pointer',
                      }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/></svg>
                      </div>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '14px 16px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                        <div style={{ fontSize: 16, fontWeight: 900, lineHeight: 1.2 }}>{d.name}</div>
                        <div style={{ flexShrink: 0, fontSize: 16, fontWeight: 900 }}>{d.price} PLN</div>
                      </div>
                      {d.description && <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(35,37,58,.5)', marginTop: 5, lineHeight: 1.35, textWrap: 'pretty' as const }}>{d.description}</div>}
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 11, marginBottom: 11 }}>
                        {d.weight && <span style={{ fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.45)', background: 'rgba(35,37,58,.06)', padding: '3px 8px', borderRadius: 99 }}>{d.weight}{d.weightUnit}</span>}
                        {d.tags?.map(t => <span key={t} style={{ fontSize: '11.5px', fontWeight: 900, color: '#F4574D', background: 'rgba(244,87,77,.1)', padding: '3px 8px', borderRadius: 99 }}>{t}</span>)}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 'auto', paddingTop: 11, borderTop: '1px solid rgba(35,37,58,.07)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                          {allergenCount > 0 && (<>
                            <svg style={{ flexShrink: 0 }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(35,37,58,.4)" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16.5"/><line x1="12" y1="7.8" x2="12" y2="7.81"/></svg>
                            <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textTransform: 'capitalize' as const }}>{allergenCount} allergen{allergenCount !== 1 ? 's' : ''}</span>
                          </>)}
                        </div>
                        <div style={{ flexShrink: 0 }} />
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {f && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <div onClick={() => setDishForm(null)} style={{ position: 'absolute', inset: 0, background: 'rgba(21,22,34,.5)' }} />
          <div style={{
            position: 'relative', width: 'min(840px,94vw)', maxHeight: 'calc(100vh - 64px)',
            display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 24,
            boxShadow: '0 28px 70px rgba(21,22,34,.34)', overflow: 'hidden', animation: 'enjPop .22s cubic-bezier(.2,1.2,.4,1) both',
          }}>
            <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, padding: '20px 24px', borderBottom: '1px solid rgba(35,37,58,.08)' }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 900 }}>{dishId ? t('menu.editDish') : t('menu.newDish')}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>{categories.find(c => c.id === f.categoryId)?.name}</div>
              </div>
              <div onClick={() => setDishForm(null)} style={{ width: 34, height: 34, borderRadius: 11, background: 'rgba(35,37,58,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.5)', cursor: 'pointer' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
              </div>
            </div>
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '22px 24px 24px' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 'none', width: 132, height: 132, borderRadius: 14, border: '1.5px dashed rgba(35,37,58,.22)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 7, background: '#F3E9DC' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F4574D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 17V5"/><polyline points="7 10 12 5 17 10"/><path d="M4 17v2h16v-2"/></svg>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#F4574D' }}>{t('menu.addPhoto')}</div>
                </div>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 13 }}>
                  <div><div style={labelStyle}>{t('menu.name')}</div><input value={f.name} onChange={e => setF('name', e.target.value)} placeholder="e.g. Syrniki with berry sauce" style={{ ...inputStyle, height: 44 }} /></div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                      <div style={{ ...labelStyle, marginBottom: 0 }}>{t('menu.shortDescription')}</div>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)' }}>{t('menu.shownInMenuList')}</div>
                    </div>
                    <textarea value={f.description} onChange={e => setF('description', e.target.value)} rows={2} placeholder={t('menu.brieflyDescribe')} style={{ ...inputStyle, height: 'auto', padding: '11px 13px', resize: 'none' as const, lineHeight: 1.45, fontWeight: 700 }} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                      <div style={{ ...labelStyle, marginBottom: 0 }}>{t('menu.fullDescription')}</div>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'rgba(35,37,58,.42)' }}>{t('menu.shownOnDishPage')}</div>
                    </div>
                    <textarea value={f.fullDescription} onChange={e => setF('fullDescription', e.target.value)} rows={4} placeholder={t('menu.detailedDescription')} style={{ ...inputStyle, height: 'auto', padding: '11px 13px', resize: 'vertical' as const, lineHeight: 1.45, fontWeight: 700 }} />
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 13, marginTop: 16 }}>
                <div>
                  <div style={labelStyle}>{t('menu.price')}</div>
                  <div style={{ display: 'flex', gap: 7 }}>
                    <input value={f.price} onChange={e => setF('price', e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 0, height: 44, fontWeight: 900 }} />
                    <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 64, height: 44, padding: '0 14px', border: '1.5px solid rgba(35,37,58,.1)', borderRadius: 12, background: 'rgba(35,37,58,.05)', fontSize: 15, fontWeight: 900, color: 'rgba(35,37,58,.5)' }}>PLN</div>
                  </div>
                </div>
                <div>
                  <div style={labelStyle}>{t('menu.category')}</div>
                  <div style={{ position: 'relative', minWidth: 0 }}>
                    <div onClick={() => setCatDropdownOpen(!catDropdownOpen)} style={{
                      display: 'flex', alignItems: 'center', gap: 10, height: 44, padding: '0 12px 0 14px',
                      border: catDropdownOpen ? '1.5px solid #F4574D' : '1.5px solid rgba(35,37,58,.13)',
                      borderRadius: 12, background: '#fff', cursor: 'pointer',
                      boxShadow: catDropdownOpen ? '0 0 0 3px rgba(244,87,77,.14)' : 'none',
                      transition: 'border-color .15s, box-shadow .15s',
                    }}>
                      <div style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 800, color: f.categoryId ? '#23253A' : 'rgba(35,37,58,.42)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {categories.find(c => c.id === f.categoryId)?.name || t('menu.selectCategory')}
                      </div>
                      <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.5)', transform: catDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform .18s ease' }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9.5 12 15.5 18 9.5"/></svg>
                      </div>
                    </div>
                    {catDropdownOpen && (
                      <div style={{ position: 'absolute', top: 50, left: 0, right: 0, zIndex: 30, background: '#fff', borderRadius: 16, border: '1px solid rgba(35,37,58,.08)', boxShadow: '0 16px 40px rgba(21,22,34,.18)', padding: 6, maxHeight: 266, overflowY: 'auto', animation: 'enjIn .14s ease both' }}>
                        {categories.map(c => {
                          const isSelected = c.id === f.categoryId;
                          return (
                            <div key={c.id} onClick={(e) => { e.stopPropagation(); setF('categoryId', c.id); setCatDropdownOpen(false); }} style={{
                              display: 'flex', alignItems: 'center', gap: 10, height: 40, padding: '0 11px',
                              borderRadius: 10, background: isSelected ? 'rgba(244,87,77,.08)' : 'transparent',
                              fontSize: '14.5px', fontWeight: 800, color: isSelected ? '#F4574D' : '#23253A', cursor: 'pointer',
                              transition: 'background .12s',
                            }}>
                              <div style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
                              {isSelected && <svg style={{ flexShrink: 0 }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F4574D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="5 12.5 10 17.5 19 7"/></svg>}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                <div><div style={labelStyle}>{t('menu.calories')}</div><input value={f.calories} onChange={e => setF('calories', e.target.value)} style={{ ...inputStyle, height: 44 }} /></div>
                <div>
                  <div style={labelStyle}>{t('menu.weightVolume')}</div>
                  <div style={{ display: 'flex', gap: 7 }}>
                    <input value={f.weight} onChange={e => setF('weight', e.target.value)} placeholder="220" style={{ ...inputStyle, flex: 1, height: 44 }} />
                    {['g', 'ml'].map(u => (
                      <div key={u} onClick={() => setF('weightUnit', u)} style={{
                        flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: 46, height: 44, borderRadius: 12, fontSize: 14, fontWeight: 900, cursor: 'pointer',
                        background: f.weightUnit === u ? '#F4574D' : 'transparent',
                        color: f.weightUnit === u ? '#fff' : 'rgba(35,37,58,.5)',
                        border: f.weightUnit === u ? '1.5px solid #F4574D' : '1.5px solid rgba(35,37,58,.13)',
                      }}>{u}</div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(35,37,58,.08)' }}>
                <div style={labelStyle}>{t('menu.labels')}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {TAGS.map(t => {
                    const tags = f.tags.split(',').map(s => s.trim().toLowerCase());
                    const active = tags.includes(t.toLowerCase());
                    return (
                      <div key={t} onClick={() => {
                        const next = active ? tags.filter(x => x !== t.toLowerCase()) : [...tags, t.toLowerCase()];
                        setF('tags', next.filter(Boolean).join(', '));
                      }} style={{
                        height: 36, padding: '0 15px', borderRadius: 99, display: 'flex', alignItems: 'center',
                        fontSize: '13.5px', fontWeight: 800, cursor: 'pointer',
                        background: active ? 'rgba(244,87,77,.12)' : 'transparent',
                        color: active ? '#F4574D' : 'rgba(35,37,58,.5)',
                        border: active ? '1.5px solid rgba(244,87,77,.3)' : '1.5px solid rgba(35,37,58,.13)',
                      }}>{t}</div>
                    );
                  })}
                </div>
              </div>
              <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(35,37,58,.08)' }}>
                <div style={labelStyle}>{t('menu.allergens')}</div>
                <input value={f.allergens} onChange={e => setF('allergens', e.target.value)} placeholder={t('menu.allergensPlaceholder')} style={inputStyle} />
              </div>
            </div>
            <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 24px', borderTop: '1px solid rgba(35,37,58,.08)', background: 'rgba(250,241,232,.6)' }}>
              {dishId && <button onClick={() => { deleteDish(dishId); setDishForm(null); }} style={{
                display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px',
                borderRadius: 12, background: 'rgba(244,87,77,.09)', border: '1.5px solid rgba(244,87,77,.28)',
                color: '#F4574D', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
              }}>{deleteIcon} {t('menu.deleteDish')}</button>}
              <div style={{ flex: 1 }} />
              <button onClick={() => setDishForm(null)} style={{
                height: 44, padding: '0 18px', borderRadius: 12, background: '#fff',
                border: '1.5px solid rgba(35,37,58,.13)', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
              }}>{t('menu.cancel')}</button>
              <button onClick={saveDish} style={{
                height: 44, padding: '0 22px', borderRadius: 12, background: '#F4574D', color: '#fff',
                fontSize: '14.5px', fontWeight: 800, border: 'none', cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(244,87,77,.28)',
              }}>{t('menu.saveDish')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
