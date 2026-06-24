import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import AuthPage from './features/auth/AuthPage';
import DashboardPage from './features/resources/DashboardPage';
import ResourcePage from './features/resources/ResourcePage';
import ErrorPage from './pages/ErrorPage';
import AppShell from './components/layout/AppShell';
import { authStorage } from './lib/authStorage';
import { userFromToken } from './lib/jwt';
import { setUnauthorizedHandler } from './lib/apiClient';
import { logout } from './features/auth/authApi';
import { ROUTES, resourceConfigs } from './features/resources/resourceConfig';

function getRoute() {
  return ROUTES[window.location.pathname] || null;
}

function App() {
  const [, setSessionVersion] = useState(0);
  const [route, setRoute] = useState(getRoute());
  const accessToken = authStorage.getAccessToken();
  const user = useMemo(() => userFromToken(accessToken), [accessToken]);
  const authenticated = authStorage.hasSession();

  const navigate = useCallback((path) => {
    window.history.pushState({}, '', path);
    setRoute(getRoute());
  }, []);

  const clearSession = useCallback(() => {
    authStorage.clear();
    setSessionVersion((value) => value + 1);
    window.history.pushState({}, '', '/');
    setRoute(getRoute());
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    const onPop = () => setRoute(getRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [clearSession]);

  if (!route) {
    return <ErrorPage status={404} onBack={() => navigate('/')} />;
  }

  if (!authenticated) {
    return <AuthPage onAuthenticated={() => setSessionVersion((value) => value + 1)} />;
  }

  const config = resourceConfigs[route];
  const content = route === 'dashboard'
    ? <DashboardPage user={user} onNavigate={navigate} />
    : <ResourcePage key={route} route={route} config={config} user={user} onNavigate={navigate} />;

  return (
    <AppShell
      route={route}
      user={user}
      onNavigate={navigate}
      onLogout={async () => {
        await logout();
        setSessionVersion((value) => value + 1);
      }}
    >
      {content}
    </AppShell>
  );
}

export default App;
