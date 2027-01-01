import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { platformAdminApi } from '../api';
import { Restaurant } from '../types';

const tableHeaderStyle: React.CSSProperties = {
  padding: '12px 16px',
  textAlign: 'left',
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: '.5px',
  textTransform: 'uppercase',
  color: 'rgba(35,37,58,.45)',
  borderBottom: '2px solid rgba(35,37,58,.08)',
};

const tableCellStyle: React.CSSProperties = {
  padding: '14px 16px',
  fontSize: 14,
  fontWeight: 600,
  color: '#23253A',
  borderBottom: '1px solid rgba(35,37,58,.06)',
};

const badgeActive: React.CSSProperties = {
  display: 'inline-block',
  padding: '4px 12px',
  borderRadius: 99,
  fontSize: 12,
  fontWeight: 800,
  background: 'rgba(52,168,83,.1)',
  color: '#34A853',
};

const badgeInactive: React.CSSProperties = {
  display: 'inline-block',
  padding: '4px 12px',
  borderRadius: 99,
  fontSize: 12,
  fontWeight: 800,
  background: 'rgba(244,87,77,.1)',
  color: '#F4574D',
};

const btnToggle = (active: boolean): React.CSSProperties => ({
  padding: '6px 16px',
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 800,
  border: 'none',
  cursor: 'pointer',
  background: active ? 'rgba(244,87,77,.1)' : 'rgba(52,168,83,.1)',
  color: active ? '#F4574D' : '#34A853',
  transition: 'all .15s',
});

const btnBack: React.CSSProperties = {
  padding: '8px 20px',
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 800,
  border: '1.5px solid rgba(35,37,58,.13)',
  background: '#fff',
  color: 'rgba(35,37,58,.6)',
  cursor: 'pointer',
};

interface PlatformAdminProps {
  onBack: () => void;
}

export default function PlatformAdmin({ onBack }: PlatformAdminProps) {
  const { setRestaurantId } = useRestaurant();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggling, setToggling] = useState<string | null>(null);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const data = await platformAdminApi.listRestaurants();
      setRestaurants(data.content);
      setError('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load restaurants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleToggle = async (restaurant: Restaurant) => {
    setToggling(restaurant.id);
    try {
      if (restaurant.active) {
        await platformAdminApi.deactivate(restaurant.id);
      } else {
        await platformAdminApi.activate(restaurant.id);
      }
      await fetchRestaurants();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to update restaurant');
    } finally {
      setToggling(null);
    }
  };

  const handleNavigate = (id: string) => {
    setRestaurantId(id);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#FAF1E8', padding: '32px 48px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-.6px', color: '#23253A' }}>
              Platform Administration
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.45)', marginTop: 4 }}>
              Manage all restaurants on the Enjoy's platform
            </div>
          </div>
          <button onClick={onBack} style={btnBack}>Sign Out</button>
        </div>

        {error && (
          <div style={{
            marginBottom: 16, padding: '11px 14px', borderRadius: 14,
            background: 'rgba(244,87,77,.09)', border: '1px solid rgba(244,87,77,.25)',
            fontSize: 14, fontWeight: 800, color: '#F4574D',
          }}>{error}</div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', paddingTop: 60 }}>
            <div style={{
              width: 40, height: 40, margin: '0 auto',
              border: '4px solid rgba(244,87,77,.2)', borderTopColor: '#F4574D',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'rgba(35,37,58,.5)', marginTop: 20 }}>
              Loading restaurants...
            </div>
          </div>
        ) : (
          <div style={{
            background: '#fff',
            borderRadius: 18,
            boxShadow: '0 4px 24px rgba(35,37,58,.06)',
            overflow: 'hidden',
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={tableHeaderStyle}>Restaurant Name</th>
                  <th style={tableHeaderStyle}>Type</th>
                  <th style={tableHeaderStyle}>Email / Sub</th>
                  <th style={tableHeaderStyle}>Status</th>
                  <th style={tableHeaderStyle}>Created</th>
                  <th style={tableHeaderStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ ...tableCellStyle, textAlign: 'center', color: 'rgba(35,37,58,.4)', padding: '40px 16px' }}>
                      No restaurants found
                    </td>
                  </tr>
                ) : (
                  restaurants.map(r => (
                    <tr key={r.id} style={{ transition: 'background .1s' }}>
                      <td style={tableCellStyle}>
                        <span
                          onClick={() => handleNavigate(r.id)}
                          style={{
                            cursor: 'pointer',
                            color: '#F4574D',
                            fontWeight: 800,
                            textDecoration: 'none',
                          }}
                          onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                          onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
                        >
                          {r.name}
                        </span>
                      </td>
                      <td style={{ ...tableCellStyle, color: 'rgba(35,37,58,.6)' }}>{r.type}</td>
                      <td style={{ ...tableCellStyle, color: 'rgba(35,37,58,.5)', fontSize: 13 }}>{r.phone || '-'}</td>
                      <td style={tableCellStyle}>
                        <span style={r.active ? badgeActive : badgeInactive}>
                          {r.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ ...tableCellStyle, color: 'rgba(35,37,58,.5)', fontSize: 13 }}>
                        {formatDate(r.createdAt)}
                      </td>
                      <td style={tableCellStyle}>
                        <button
                          onClick={() => handleToggle(r)}
                          disabled={toggling === r.id}
                          style={{
                            ...btnToggle(r.active),
                            opacity: toggling === r.id ? 0.5 : 1,
                          }}
                        >
                          {toggling === r.id ? '...' : r.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
