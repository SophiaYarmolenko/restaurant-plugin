import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Restaurant } from '../types';
import { api } from '../api';

interface RestaurantContextValue {
  restaurant: Restaurant | null;
  restaurantId: string | null;
  setRestaurantId: (id: string) => void;
  refresh: () => Promise<void>;
  logout: () => void;
}

const RestaurantContext = createContext<RestaurantContextValue>(null!);

export function useRestaurant() {
  return useContext(RestaurantContext);
}

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const [restaurantId, setId] = useState<string | null>(localStorage.getItem('restaurantId'));
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);

  const setRestaurantId = (id: string) => {
    localStorage.setItem('restaurantId', id);
    setId(id);
  };

  const logout = () => {
    localStorage.removeItem('restaurantId');
    localStorage.removeItem('enjoys_id_token');
    setId(null);
    setRestaurant(null);
  };

  const refresh = useCallback(async () => {
    if (!restaurantId) return;
    try {
      setRestaurant(await api.restaurants.get(restaurantId));
    } catch {
      logout();
    }
  }, [restaurantId]);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <RestaurantContext.Provider value={{ restaurant, restaurantId, setRestaurantId, refresh, logout }}>
      {children}
    </RestaurantContext.Provider>
  );
}
