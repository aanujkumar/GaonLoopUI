import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import Header from './Header';
import Footer from './Footer';
import BottomNav from './BottomNav';

export default function Layout() {
  const { toast, apiError } = useApp();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <Header />
      {apiError && <div className="api-error">⚠️ {apiError}</div>}
      <main><Outlet /></main>
      <Footer />
      <BottomNav />
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
