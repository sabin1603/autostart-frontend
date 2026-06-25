import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import FormField from '../../components/forms/FormField';
import DataTable from '../../components/tables/DataTable';
import Pagination from '../../components/tables/Pagination';
import ErrorPage from '../../pages/ErrorPage';
import { ApiError } from '../../lib/apiClient';
import { resourceApi } from './resourceApi';
import { fromLocalDateTimeInput, toLocalDateTimeInput } from '../../utils/formatters';

const emptyPage = { content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true };
const dateTimeFields = new Set(['contractDate', 'paymentDate']);
const numberTypes = new Set(['number']);
const relationSorts = {
  brands: 'name',
  contracts: 'contractDate',
  extraOptions: 'name',
  options: 'name',
  payments: 'paymentDate',
  users: 'email',
  vehicles: 'vin',
};

function normalizePage(page) {
  return page || emptyPage;
}

function blankValue(field) {
  if (field.type === 'checkboxes') return [];
  if (field.type === 'select') return field.options?.[0]?.value || '';
  if (field.name === 'status' && field.options?.[0]) return field.options[0].value;
  return '';
}

function buildInitial(config) {
  return Object.fromEntries(config.fields.map((field) => [field.name, blankValue(field)]));
}

function prepareForm(config, row) {
  const mapped = config.toForm ? config.toForm(row) : { ...row };
  config.fields.forEach((field) => {
    if (dateTimeFields.has(field.name)) mapped[field.name] = toLocalDateTimeInput(mapped[field.name]);
  });
  return { ...buildInitial(config), ...mapped };
}

function cleanPayload(values, fields, editing) {
  const payload = {};
  fields.forEach((field) => {
    if (editing && field.createOnly) return;
    let value = values[field.name];
    if (value === '') {
      if (!field.required || editing) return;
    }
    if (dateTimeFields.has(field.name)) value = fromLocalDateTimeInput(value);
    if (numberTypes.has(field.type) && value !== '') value = Number(value);
    payload[field.name] = value;
  });
  return payload;
}

function fieldOptions(field, relations) {
  if (field.options) return field.options;
  if (!field.relation) return [];
  return (relations[field.relation] || []).map((row) => ({
    value: relationValue(field, row),
    label: field.labelFrom ? field.labelFrom(row) : row.name || row.email || row.id || row.userId,
  }));
}

function relationValue(field, row) {
  return row[field.relation === 'vehicles' ? 'vin' : field.relation === 'contracts' ? 'id' : 'id'] || row.userId;
}

function ResourceForm({ config, row, relations, serverErrors, busy, onSubmit, onClose }) {
  const editing = Boolean(row);
  const [values, setValues] = useState(() => (row ? prepareForm(config, row) : buildInitial(config)));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(row ? prepareForm(config, row) : buildInitial(config));
    setErrors({});
  }, [config, row]);

  function update(name, value, event) {
    setValues((current) => {
      const field = config.fields.find((item) => item.name === name);
      if (field?.type === 'checkboxes') {
        const next = new Set(current[name] || []);
        if (event.target.checked) next.add(value);
        else next.delete(value);
        return { ...current, [name]: Array.from(next) };
      }
      const nextValues = { ...current, [name]: value };
      if (!editing && field?.autofill && field.relation) {
        const selected = (relations[field.relation] || [])
          .find((item) => String(relationValue(field, item)) === String(value));
        const autofill = field.autofill(selected, current);
        Object.entries(autofill || {}).forEach(([key, nextValue]) => {
          if (nextValue !== undefined && nextValue !== null && nextValue !== '') {
            nextValues[key] = nextValue;
          }
        });
      }
      return nextValues;
    });
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function submit(event) {
    event.preventDefault();
    const nextErrors = config.validate ? config.validate(values, editing) : {};
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(cleanPayload(values, config.fields, editing));
  }

  return (
    <form className="form-panel" onSubmit={submit} noValidate>
      {serverErrors.form && <div className="alert error">{serverErrors.form}</div>}
      <div className="form-grid two">
        {config.fields
          .filter((field) => !(editing && field.createOnly))
          .map((field) => (
            <FormField
              key={field.name}
              field={field}
              value={values[field.name]}
              error={errors[field.name] || serverErrors[field.name]}
              options={fieldOptions(field, relations)}
              onChange={update}
            />
          ))}
      </div>
      <div className="form-actions">
        <button className="secondary" type="button" onClick={onClose} disabled={busy}>Renunta</button>
        <button className="primary" type="submit" disabled={busy}>Salveaza</button>
      </div>
    </form>
  );
}

export default function ResourcePage({ route, config, user }) {
  const api = resourceApi[config.apiKey];
  const [page, setPage] = useState(emptyPage);
  const [pageIndex, setPageIndex] = useState(0);
  const [size, setSize] = useState(10);
  const [sortBy, setSortBy] = useState(config.defaultSort);
  const [direction, setDirection] = useState(config.defaultDirection || 'asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [formRow, setFormRow] = useState(undefined);
  const [deleteRow, setDeleteRow] = useState(null);
  const [serverErrors, setServerErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [relations, setRelations] = useState({});

  const canAccess = !config.canAccess || config.canAccess(user);
  const canMutate = !config.canMutate || config.canMutate(user);
  const canDelete = config.canDelete ? config.canDelete(user) : canMutate;
  const relationNames = useMemo(
    () => canMutate ? Array.from(new Set(config.fields.map((field) => field.relation).filter(Boolean))) : [],
    [canMutate, config]
  );

  useEffect(() => {
    if (!canAccess) return;
    let active = true;
    setLoading(true);
    setError('');
    const list = config.list ? config.list(api, user) : api.list;
    list({ page: pageIndex, size, sortBy, direction })
      .then((data) => { if (active) setPage(normalizePage(data)); })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Serverul nu este disponibil momentan.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [api, canAccess, config, direction, pageIndex, reloadKey, size, sortBy, user]);

  useEffect(() => {
    if (!canAccess || relationNames.length === 0) return;
    let active = true;
    Promise.allSettled(
      relationNames.map((name) => resourceApi[name].list({ page: 0, size: 100, sortBy: relationSorts[name] || 'name', direction: 'asc' }).then((result) => [name, result.content || []]))
    ).then((results) => {
      if (!active) return;
      setRelations(Object.fromEntries(results.filter((item) => item.status === 'fulfilled').map((item) => item.value)));
    });
    return () => { active = false; };
  }, [canAccess, relationNames]);

  if (!canAccess) return <ErrorPage status={403} />;

  async function save(payload) {
    setBusy(true);
    setServerErrors({});
    setNotice('');
    try {
      const id = formRow ? formRow[config.idField] : null;
      if (id) await api.update(id, payload);
      else await api.create(payload);
      setFormRow(undefined);
      setNotice(id ? 'Inregistrarea a fost actualizata.' : 'Inregistrarea a fost creata.');
      setReloadKey((value) => value + 1);
    } catch (err) {
      if (err instanceof ApiError) setServerErrors({ ...err.validationErrors, form: err.message });
      else setServerErrors({ form: 'Serverul nu este disponibil momentan.' });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!deleteRow) return;
    setBusy(true);
    setError('');
    try {
      await api.delete(deleteRow[config.idField]);
      setDeleteRow(null);
      setNotice('Inregistrarea a fost stearsa.');
      if (page.content.length === 1 && pageIndex > 0) setPageIndex((value) => value - 1);
      else setReloadKey((value) => value + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Stergerea nu a reusit.');
    } finally {
      setBusy(false);
    }
  }

  const title = formRow === null ? `Adauga - ${config.title}` : `Editeaza - ${config.title}`;

  return (
    <section className="resource-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{config.subtitle}</p>
          <h1>{config.title}</h1>
        </div>
        {canMutate && (
          <button className="primary" type="button" onClick={() => { setFormRow(null); setServerErrors({}); }}>
            <span className="material-symbols-outlined">add</span>
            Adauga
          </button>
        )}
      </div>

      <div className="toolbar">
        <label>
          Sorteaza dupa
          <select value={sortBy} onChange={(event) => { setSortBy(event.target.value); setPageIndex(0); }}>
            {config.sortOptions.map((field) => <option key={field} value={field}>{field}</option>)}
          </select>
        </label>
        <label>
          Directie
          <select value={direction} onChange={(event) => { setDirection(event.target.value); setPageIndex(0); }}>
            <option value="asc">Crescator</option>
            <option value="desc">Descrescator</option>
          </select>
        </label>
      </div>

      {notice && <div className="alert success">{notice}</div>}
      {error && <div className="alert error">{error}</div>}

      {!loading && page.content.length === 0 ? (
        <EmptyState
          title="Nu exista inregistrari"
          message={canMutate ? 'Adauga prima inregistrare sau schimba criteriile de listare.' : 'Nu exista inregistrari pentru criteriile curente.'}
        />
      ) : (
        <DataTable
          columns={config.columns}
          rows={page.content}
          loading={loading}
          getRowKey={(row) => row[config.idField]}
          actions={canMutate ? (row) => (
            <>
              <button type="button" onClick={() => { setFormRow(row); setServerErrors({}); }} aria-label="Editeaza">
                <span className="material-symbols-outlined">edit</span>
              </button>
              {canDelete && (
                <button className="danger-link" type="button" onClick={() => setDeleteRow(row)} aria-label="Sterge">
                  <span className="material-symbols-outlined">delete</span>
                </button>
              )}
            </>
          ) : null}
        />
      )}

      <Pagination page={page} size={size} onPage={setPageIndex} onSize={(value) => { setSize(value); setPageIndex(0); }} />

      {formRow !== undefined && (
        <Modal title={title} onClose={() => setFormRow(undefined)}>
          <ResourceForm
            config={config}
            row={formRow}
            relations={relations}
            serverErrors={serverErrors}
            busy={busy}
            onSubmit={save}
            onClose={() => setFormRow(undefined)}
          />
        </Modal>
      )}

      {deleteRow && (
        <ConfirmDialog
          title="Confirmare stergere"
          message={`Stergi ${deleteRow.name || deleteRow.model || deleteRow.email || deleteRow[config.idField]}?`}
          busy={busy}
          onConfirm={remove}
          onCancel={() => setDeleteRow(null)}
        />
      )}
    </section>
  );
}
