import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import Layout from './components/Layout';
import Setup from './pages/Setup';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Menu from './pages/Menu';
import Discounts from './pages/Discounts';
import Loyalty from './pages/Loyalty';

function AppRoutes() {
  const { restaurantId, restaurant } = useRestaurant();

  if (!restaurantId || !restaurant) return <Setup />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/discounts" element={<Discounts />} />
        <Route path="/loyalty" element={<Loyalty />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RestaurantProvider>
        <AppRoutes />
      </RestaurantProvider>
    </BrowserRouter>
  );
}
