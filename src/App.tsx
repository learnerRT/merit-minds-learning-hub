import { useCallback, useEffect, useState } from 'react';
import { BrandProvider } from './context/BrandContext';
import { ToastProvider } from './components/ui/Toast';
import { Home } from './pages/Home';
import { HowWeTeach } from './pages/HowWeTeach';
import { Admin } from './pages/Admin';

function normalizePath(pathname: string): string {
  if (pathname.startsWith('/admin')) return '/admin';
  if (pathname.startsWith('/how-we-teach')) return '/how-we-teach';
  return '/';
}

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPop = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: string) => {
    const target = normalizePath(next);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setPath(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <ToastProvider>
      <BrandProvider>
        {path === '/admin' ? (
          <Admin onNavigate={navigate} />
        ) : path === '/how-we-teach' ? (
          <HowWeTeach onNavigate={navigate} />
        ) : (
          <Home onNavigate={navigate} />
        )}
      </BrandProvider>
    </ToastProvider>
  );
}
