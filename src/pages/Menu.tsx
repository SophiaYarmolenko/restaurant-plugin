import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { api } from '../api';
import { Category, Dish } from '../types';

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

const EMPTY_DISH = { name: '', description: '', price: '', categoryId: '', tags: '', allergens: '', ingredients: '', calories: '', weight: '', weightUnit: 'g' };
const TAGS = ['Vegan', 'Vegetarian', 'Spicy', 'Bestseller', 'Gluten-free'];

export default function Menu() {
  const { restaurantId } = useRestaurant();
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [newCatName, setNewCatName] = useState('');
  const [dishForm, setDishForm] = useState<typeof EMPTY_DISH | null>(null);
  const [dishId, setDishId] = useState<string | null>(null);
  const [scrollTo, setScrollTo] = useState<string | null>(null);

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
    if (!restaurantId || !confirm('Delete this category and all its dishes?')) return;
    await api.categories.delete(restaurantId, id); load();
  };
  const openDish = (catId: string, dish?: Dish) => {
    if (dish) {
      setDishId(dish.id);
      setDishForm({ name: dish.name, description: dish.description || '', price: String(dish.price), categoryId: dish.categoryId, tags: (dish.tags || []).join(', '), allergens: (dish.allergens || []).join(', '), ingredients: dish.ingredients || '', calories: dish.calories ? String(dish.calories) : '', weight: dish.weight ? String(dish.weight) : '', weightUnit: dish.weightUnit || 'g' });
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
      ingredients: dishForm.ingredients || null, calories: dishForm.calories ? parseInt(dishForm.calories) : null,
      weight: dishForm.weight ? parseInt(dishForm.weight) : null, weightUnit: dishForm.weightUnit || null, active: true,
    };
    if (dishId) await api.dishes.update(restaurantId, dishId, data);
    else await api.dishes.create(restaurantId, data);
    setDishForm(null); load();
  };
  const deleteDish = async (id: string) => {
    if (!restaurantId || !confirm('Delete this dish?')) return;
    await api.dishes.delete(restaurantId, id); load();
  };

  const f = dishForm;
  const setF = (field: string, value: string) => setDishForm(prev => prev ? { ...prev, [field]: value } : prev);

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Menu</div>

      {/* Categories editor */}
      <div style={{ ...cardStyle, marginTop: 26 }}>
        <div style={labelStyle}>Categories</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {categories.map(cat => (
            <div key={cat.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 104px 46px', gap: 10, alignItems: 'center' }}>
              <input defaultValue={cat.name} onBlur={e => { if (e.target.value !== cat.name && restaurantId) api.categories.update(restaurantId, cat.id, { name: e.target.value, sortOrder: cat.sortOrder }).then(load); }}
                style={inputStyle} />
              <button onClick={() => { setScrollTo(cat.id); setTimeout(() => setScrollTo(null), 1000); }} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 46,
                borderRadius: 12, background: '#fff', border: '1.5px solid rgba(35,37,58,.13)',
                color: '#23253A', fontSize: '13.5px', fontWeight: 800, cursor: 'pointer',
              }}>Go to <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="6 13 12 19 18 13"/></svg></button>
              <div onClick={() => deleteCategory(cat.id)} style={deleteBtnStyle}>{deleteIcon}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 11 }}>
          <input value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="New category name"
            onKeyDown={e => e.key === 'Enter' && addCategory()} style={{ ...inputStyle, flex: 1 }} />
          <button onClick={addCategory} style={addBtnStyle}>{plusIcon} Add category</button>
        </div>
      </div>

      {/* Category sections with dishes */}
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
                <button onClick={() => openDish(cat.id)} style={addBtnStyle}>{plusIcon} Add dish</button>
              </div>
              {catDishes.length === 0 && (
                <div style={{ border: '1.5px dashed rgba(35,37,58,.16)', borderRadius: 16, padding: '34px 24px', marginTop: 16, textAlign: 'center' as const }}>
                  <div style={{ fontSize: 15, fontWeight: 900 }}>Nothing in {cat.name} yet</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5 }}>Add your first dish and it will appear in the app instantly.</div>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(272px,1fr))', gap: 16, marginTop: catDishes.length > 0 ? 16 : 0 }}>
                {catDishes.map(d => (
                  <div key={d.id} onClick={() => openDish(cat.id, d)} style={{
                    display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 18,
                    overflow: 'hidden', border: '1px solid rgba(35,37,58,.1)', cursor: 'pointer',
                    transition: 'transform .15s, box-shadow .15s',
                  }}>
                    <div style={{ position: 'relative', height: 150, background: '#F3E9DC' }}>
                      {d.photoUrl && <img src={d.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                      <div onClick={e => { e.stopPropagation(); deleteDish(d.id); }} style={{
                        position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 9,
                        background: 'rgba(255,255,255,.94)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'rgba(35,37,58,.5)', boxShadow: '0 2px 8px rgba(0,0,0,.12)', cursor: 'pointer',
                      }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9L17.5 7"/></svg>
                      </div>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '14px 16px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                        <div style={{ fontSize: 16, fontWeight: 900, lineHeight: 1.2 }}>{d.name}</div>
                        <div style={{ flexShrink: 0, fontSize: 16, fontWeight: 900 }}>{d.price} PLN</div>
                      </div>
                      {d.description && <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(35,37,58,.5)', marginTop: 5, lineHeight: 1.35 }}>{d.description}</div>}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 11 }}>
                        {d.weight && <span style={{ fontSize: '11.5px', fontWeight: 800, color: 'rgba(35,37,58,.45)', background: 'rgba(35,37,58,.06)', padding: '3px 8px', borderRadius: 99 }}>{d.weight}{d.weightUnit}</span>}
                        {d.tags?.map(t => <span key={t} style={{ fontSize: '11.5px', fontWeight: 900, color: '#F4574D', background: 'rgba(244,87,77,.1)', padding: '3px 8px', borderRadius: 99 }}>{t}</span>)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dish editor modal */}
      {f && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <div onClick={() => setDishForm(null)} style={{ position: 'absolute', inset: 0, background: 'rgba(21,22,34,.5)' }} />
          <div style={{
            position: 'relative', width: 'min(840px,94vw)', maxHeight: 'calc(100vh - 64px)',
            display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 24,
            boxShadow: '0 28px 70px rgba(21,22,34,.34)', overflow: 'hidden', animation: 'enjPop .22s cubic-bezier(.2,1.2,.4,1) both',
          }}>
            {/* Header */}
            <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, padding: '20px 24px', borderBottom: '1px solid rgba(35,37,58,.08)' }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 900 }}>{dishId ? 'Edit dish' : 'New dish'}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 2 }}>{categories.find(c => c.id === f.categoryId)?.name}</div>
              </div>
              <div onClick={() => setDishForm(null)} style={{ width: 34, height: 34, borderRadius: 11, background: 'rgba(35,37,58,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.5)', cursor: 'pointer' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
              </div>
            </div>
            {/* Body */}
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '22px 24px 24px' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 'none', width: 132, height: 132, borderRadius: 14, border: '1.5px dashed rgba(35,37,58,.22)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 7, background: '#F3E9DC' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F4574D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 17V5"/><polyline points="7 10 12 5 17 10"/><path d="M4 17v2h16v-2"/></svg>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#F4574D' }}>Add photo</div>
                </div>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 13 }}>
                  <div><div style={labelStyle}>Name</div><input value={f.name} onChange={e => setF('name', e.target.value)} placeholder="e.g. Syrniki with berry sauce" style={{ ...inputStyle, height: 44 }} /></div>
                  <div><div style={labelStyle}>Description</div><textarea value={f.description} onChange={e => setF('description', e.target.value)} rows={2} placeholder="One line that makes it sound delicious" style={{ ...inputStyle, height: 'auto', padding: '11px 13px', resize: 'none' as const, lineHeight: 1.45, fontWeight: 700 }} /></div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 13, marginTop: 16 }}>
                <div><div style={labelStyle}>Price</div><input value={f.price} onChange={e => setF('price', e.target.value)} style={{ ...inputStyle, height: 44, fontWeight: 900 }} /></div>
                <div><div style={labelStyle}>Calories</div><input value={f.calories} onChange={e => setF('calories', e.target.value)} style={{ ...inputStyle, height: 44 }} /></div>
                <div>
                  <div style={labelStyle}>Weight / volume</div>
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
                <div style={labelStyle}>Labels</div>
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
                <div style={labelStyle}>Allergens</div>
                <input value={f.allergens} onChange={e => setF('allergens', e.target.value)} placeholder="gluten, dairy, nuts, eggs, soy..." style={inputStyle} />
              </div>
              <div style={{ marginTop: 16 }}>
                <div style={labelStyle}>Ingredients</div>
                <textarea value={f.ingredients} onChange={e => setF('ingredients', e.target.value)} rows={2} placeholder="Comma separated" style={{ ...inputStyle, height: 'auto', padding: '11px 13px', resize: 'none' as const, lineHeight: 1.45, fontWeight: 700 }} />
              </div>
            </div>
            {/* Footer */}
            <div style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 24px', borderTop: '1px solid rgba(35,37,58,.08)', background: 'rgba(250,241,232,.6)' }}>
              {dishId && <button onClick={() => { deleteDish(dishId); setDishForm(null); }} style={{
                display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 18px',
                borderRadius: 12, background: 'rgba(244,87,77,.09)', border: '1.5px solid rgba(244,87,77,.28)',
                color: '#F4574D', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
              }}>{deleteIcon} Delete dish</button>}
              <div style={{ flex: 1 }} />
              <button onClick={() => setDishForm(null)} style={{
                height: 44, padding: '0 18px', borderRadius: 12, background: '#fff',
                border: '1.5px solid rgba(35,37,58,.13)', fontSize: '14.5px', fontWeight: 800, cursor: 'pointer',
              }}>Cancel</button>
              <button onClick={saveDish} style={{
                height: 44, padding: '0 22px', borderRadius: 12, background: '#F4574D', color: '#fff',
                fontSize: '14.5px', fontWeight: 800, border: 'none', cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(244,87,77,.28)',
              }}>Save dish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
