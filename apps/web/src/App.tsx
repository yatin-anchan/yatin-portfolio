
import HomePage from './pages/homepage/HomePage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

function App() {
  const path = window.location.pathname;

  if (path === '/admin/login') {
    return <AdminLoginPage />;
  }

  if (path === '/admin/dashboard') {
    return <AdminDashboardPage />;
  }

  if (path === '/admin/profile') {
    return <AdminProfilePage />;
  }

  return <HomePage />;
}

export default App;
