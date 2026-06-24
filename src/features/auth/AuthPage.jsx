import { useState } from 'react';
import { ApiError } from '../../lib/apiClient';
import { login, register } from './authApi';

const emptyLogin = { email: '', password: '', rememberMe: false };
const emptyRegister = { email: '', firstName: '', lastName: '', phone: '', password: '' };

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(emptyLogin);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setForm(nextMode === 'login' ? emptyLogin : emptyRegister);
    setErrors({});
    setNotice('');
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  }

  function validate() {
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email || '')) next.email = 'Introdu o adresa de email valida.';
    if (!form.password || form.password.length < 6) next.password = mode === 'login' ? 'Introdu parola.' : 'Parola trebuie sa aiba minimum 6 caractere.';
    if (mode === 'register') {
      if (!form.firstName?.trim()) next.firstName = 'Prenumele este obligatoriu.';
      if (!form.lastName?.trim()) next.lastName = 'Numele este obligatoriu.';
      if (!form.phone?.trim()) next.phone = 'Telefonul este obligatoriu.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    setNotice('');
    if (!validate()) return;
    setBusy(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password, rememberMe: Boolean(form.rememberMe) });
        onAuthenticated();
      } else {
        await register(form);
        setNotice('Cont creat cu succes. Te poti autentifica acum.');
        switchMode('login');
        setForm({ email: form.email, password: '' });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const message = mode === 'login' && error.status === 401
          ? 'Email sau parola incorecta.'
          : error.message || 'Date incorecte.';
        setErrors({ ...error.validationErrors, form: message });
      }
      else setErrors({ form: 'Serverul nu este disponibil momentan.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual" aria-label="AutoStart">
        <div className="brand-wordmark">AutoStart</div>
        <div>
          <p className="eyebrow">Dealership Management</p>
          <h1>Eficienta in fiecare tranzactie.</h1>
          <p>Platforma pentru gestionarea inventarului, clientilor, contractelor si platilor auto.</p>
        </div>
        <small>(c) 2026 AutoStart Romania</small>
      </section>
      <section className="auth-panel">
        <form className="auth-card" onSubmit={submit} noValidate>
          <div className="tab-row" role="tablist" aria-label="Autentificare">
            <button className={mode === 'login' ? 'active' : ''} type="button" onClick={() => switchMode('login')}>Autentificare</button>
            <button className={mode === 'register' ? 'active' : ''} type="button" onClick={() => switchMode('register')}>Inregistrare</button>
          </div>

          {notice && <div className="alert success">{notice}</div>}
          {errors.form && <div className="alert error">{errors.form}</div>}

          {mode === 'register' && (
            <div className="form-grid two">
              <label className="field">
                <span>Prenume</span>
                <input value={form.firstName || ''} onChange={(event) => update('firstName', event.target.value)} autoComplete="given-name" />
                {errors.firstName && <small>{errors.firstName}</small>}
              </label>
              <label className="field">
                <span>Nume</span>
                <input value={form.lastName || ''} onChange={(event) => update('lastName', event.target.value)} autoComplete="family-name" />
                {errors.lastName && <small>{errors.lastName}</small>}
              </label>
            </div>
          )}

          <label className="field">
            <span>Adresa Email</span>
            <input value={form.email || ''} onChange={(event) => update('email', event.target.value)} type="email" autoComplete="email" />
            {errors.email && <small>{errors.email}</small>}
          </label>
          {mode === 'register' && (
            <label className="field">
              <span>Telefon</span>
              <input value={form.phone || ''} onChange={(event) => update('phone', event.target.value)} autoComplete="tel" />
              {errors.phone && <small>{errors.phone}</small>}
            </label>
          )}
          <label className="field">
            <span>Parola</span>
            <input value={form.password || ''} onChange={(event) => update('password', event.target.value)} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            {errors.password && <small>{errors.password}</small>}
          </label>
          {mode === 'login' && (
            <label className="remember-row">
              <input
                checked={Boolean(form.rememberMe)}
                onChange={(event) => update('rememberMe', event.target.checked)}
                type="checkbox"
              />
              <span>Tine-ma autentificat</span>
            </label>
          )}
          <button className="primary wide" type="submit" disabled={busy}>{mode === 'login' ? 'Conectare in cont' : 'Creeaza cont nou'}</button>
        </form>
      </section>
    </main>
  );
}
