import { NAV_ITEMS } from '../../features/resources/resourceConfig';

export default function AppShell({ route, user, clientOnly = false, onNavigate, onLogout, children }) {
  return (
    <main className="dashboard">
      <aside className="side-nav">
        <div className="logo">
          <span className="material-symbols-outlined">directions_car</span>
          <div>
            <strong>AutoStart</strong>
            <small>Dealership Management</small>
          </div>
        </div>
        {!clientOnly && (
          <nav aria-label="Navigare principala">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                className={route === item.route ? 'active' : ''}
                type="button"
                onClick={() => onNavigate(item.path)}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        )}
        <div className="aside-footer">
          <span>{user?.email || 'Sesiune activa'}</span>
          <button type="button" onClick={onLogout}>
            <span className="material-symbols-outlined">logout</span>
            Logout
          </button>
        </div>
      </aside>
      <section className="workspace">{children}</section>
    </main>
  );
}
