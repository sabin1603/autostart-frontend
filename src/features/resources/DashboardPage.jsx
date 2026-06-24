import { useEffect, useMemo, useState } from 'react';
import { resourceApi } from './resourceApi';
import { formatCurrency } from '../../utils/formatters';
import { resourceConfigs } from './resourceConfig';

const cards = [
  { key: 'vehicles', label: 'Vehicule', icon: 'directions_car', path: '/vehicles' },
  { key: 'customers', label: 'Clienti', icon: 'groups', path: '/customers' },
  { key: 'contracts', label: 'Contracte', icon: 'contract', path: '/sale-contracts' },
  { key: 'payments', label: 'Plati', icon: 'payments', path: '/payments' },
];

export default function DashboardPage({ user, onNavigate }) {
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  const visibleCards = useMemo(
    () => cards.filter((card) => {
      const config = resourceConfigs[card.key === 'contracts' ? 'contracts' : card.key];
      return !config?.canAccess || config.canAccess(user);
    }),
    [user]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled(
      visibleCards.map((card) => resourceApi[card.key].list({ page: 0, size: 1 }).then((page) => [card.key, page.totalElements || 0]))
    )
      .then((results) => {
        if (!active) return;
        setSummary(Object.fromEntries(results.filter((item) => item.status === 'fulfilled').map((item) => item.value)));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [visibleCards]);

  return (
    <section className="resource-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AutoStart</p>
          <h1>Prezentare Generala</h1>
        </div>
      </div>

      <div className="summary-grid">
        {visibleCards.map((card) => (
          <button className="summary-card" type="button" key={card.key} onClick={() => onNavigate(card.path)}>
            <span className="material-symbols-outlined">{card.icon}</span>
            <small>{card.label}</small>
            <strong>{loading ? '-' : summary[card.key] ?? '-'}</strong>
          </button>
        ))}
        <article className="summary-card wide">
          <span className="material-symbols-outlined">verified_user</span>
          <small>Sesiune curenta</small>
          <strong>{user?.role || 'USER'}</strong>
          <p>{user?.email || 'Utilizator autentificat'}</p>
        </article>
      </div>

      <div className="dashboard-band">
        <div>
          <p className="eyebrow">Flux rapid</p>
          <h2>Operatiuni zilnice</h2>
        </div>
        <div className="quick-actions">
          <button type="button" onClick={() => onNavigate('/vehicles')}>
            <span className="material-symbols-outlined">inventory_2</span>
            Inventar
          </button>
          <button type="button" onClick={() => onNavigate('/sale-contracts')}>
            <span className="material-symbols-outlined">contract_edit</span>
            Contracte
          </button>
          <button type="button" onClick={() => onNavigate('/payments')}>
            <span className="material-symbols-outlined">point_of_sale</span>
            Plati
          </button>
        </div>
      </div>

      <div className="insight-grid">
        <article>
          <h3>Contract API</h3>
          <p>Toate listele folosesc paginarea backend-ului, iar formularele trimit campurile DTO exacte.</p>
        </article>
        <article>
          <h3>Moneda</h3>
          <p>Valorile monetare sunt afisate in RON, de exemplu {formatCurrency(42900)}.</p>
        </article>
      </div>
    </section>
  );
}
