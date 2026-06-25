import { CUSTOMER_STATUSES, EMPLOYEE_POSITIONS, USER_ROLES, VEHICLE_STATUSES, CONTRACT_STATUSES, PAYMENT_STATUSES, PAYMENT_TYPES, enumLabel } from '../../constants/enums';
import { formatCurrency, formatDate, formatDateTime, formatMileage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import { canDeleteSales, canManageCatalog, canManagePayments, canManagePeople, canManageSales, isClientUser } from '../../lib/permissions';

export const NAV_ITEMS = [
  { route: 'dashboard', path: '/', label: 'Prezentare Generala', icon: 'dashboard' },
  { route: 'vehicles', path: '/vehicles', label: 'Inventar Vehicule', icon: 'directions_car' },
  { route: 'brands', path: '/brands', label: 'Branduri', icon: 'branding_watermark' },
  { route: 'options', path: '/extra-options', label: 'Optiuni si Dotari', icon: 'tune' },
  { route: 'contracts', path: '/sale-contracts', label: 'Contracte de Vanzare', icon: 'contract' },
  { route: 'payments', path: '/payments', label: 'Plati', icon: 'payments' },
  { route: 'customers', path: '/customers', label: 'Clienti', icon: 'groups' },
  { route: 'employees', path: '/employees', label: 'Angajati', icon: 'badge' },
  { route: 'users', path: '/users', label: 'Utilizatori', icon: 'admin_panel_settings' },
];

export const ROUTES = Object.fromEntries(NAV_ITEMS.map((item) => [item.path, item.route]));
ROUTES['/index.html'] = 'dashboard';

const enumOptions = (values) => values.map((value) => ({ value, label: enumLabel(value) }));
const required = (label) => `${label} este obligatoriu.`;

function text(field, label, extras = {}) {
  return { name: field, label, type: 'text', ...extras };
}

function number(field, label, extras = {}) {
  return { name: field, label, type: 'number', ...extras };
}

function userDisplayName(user) {
  return [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();
}

function personAutofill(user) {
  return {
    name: userDisplayName(user),
    phone: user?.phone,
    cnp: user?.cnp,
  };
}

export const resourceConfigs = {
  users: {
    title: 'Administrare Utilizatori',
    subtitle: 'Conturi si roluri de sistem',
    apiKey: 'users',
    idField: 'id',
    defaultSort: 'email',
    canAccess: canManagePeople,
    canMutate: canManagePeople,
    columns: [
      { key: 'email', label: 'Email' },
      { key: 'firstName', label: 'Prenume' },
      { key: 'lastName', label: 'Nume' },
      { key: 'phone', label: 'Telefon' },
      { key: 'role', label: 'Rol', render: (row) => <StatusBadge value={row.role} /> },
      { key: 'createdAt', label: 'Creat la', render: (row) => formatDate(row.createdAt) },
    ],
    sortOptions: ['email', 'firstName', 'lastName', 'role', 'createdAt'],
    fields: [
      text('email', 'Email', { type: 'email', required: true }),
      text('firstName', 'Prenume', { required: true }),
      text('lastName', 'Nume', { required: true }),
      text('phone', 'Telefon', { required: true }),
      text('password', 'Parola', { type: 'password', createOnly: true, required: true, help: 'Nu se completeaza la editare decat pentru schimbarea parolei.' }),
      { name: 'role', label: 'Rol', type: 'select', options: enumOptions(USER_ROLES) },
    ],
    validate(values, editing) {
      const errors = {};
      if (!values.email) errors.email = required('Email');
      if (!values.firstName) errors.firstName = required('Prenume');
      if (!values.lastName) errors.lastName = required('Nume');
      if (!values.phone) errors.phone = required('Telefon');
      if (!editing && (!values.password || values.password.length < 6)) errors.password = 'Parola trebuie sa aiba minimum 6 caractere.';
      return errors;
    },
  },
  customers: {
    title: 'Gestionare Clienti',
    subtitle: 'Profiluri client conectate la utilizatori',
    apiKey: 'customers',
    idField: 'userId',
    defaultSort: 'name',
    canAccess: canManagePeople,
    canMutate: canManagePeople,
    columns: [
      { key: 'name', label: 'Nume' },
      { key: 'cnp', label: 'CNP' },
      { key: 'phone', label: 'Telefon' },
      { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
      { key: 'userId', label: 'User ID' },
    ],
    sortOptions: ['name', 'cnp', 'phone', 'status'],
    fields: [
      { name: 'userId', label: 'Utilizator', type: 'select', relation: 'users', labelFrom: (row) => `${row.firstName} ${row.lastName} - ${row.email}`, autofill: personAutofill, createOnly: true, required: true },
      text('name', 'Nume', { required: true }),
      text('cnp', 'CNP', { required: true, maxLength: 13 }),
      text('phone', 'Telefon', { required: true }),
      { name: 'status', label: 'Status', type: 'select', options: enumOptions(CUSTOMER_STATUSES), required: true },
    ],
    validate(values, editing) {
      const errors = {};
      if (!editing && !values.userId) errors.userId = required('Utilizator');
      if (!values.name) errors.name = required('Nume');
      if (!/^\d{13}$/.test(values.cnp || '')) errors.cnp = 'CNP trebuie sa contina exact 13 cifre.';
      if (!values.phone || values.phone.length < 10) errors.phone = 'Telefonul trebuie sa aiba minimum 10 caractere.';
      if (!values.status) errors.status = required('Status');
      return errors;
    },
  },
  employees: {
    title: 'Manager Angajati',
    subtitle: 'Personal, pozitii si compensatii',
    apiKey: 'employees',
    idField: 'userId',
    defaultSort: 'name',
    canAccess: canManagePeople,
    canMutate: canManagePeople,
    columns: [
      { key: 'name', label: 'Nume' },
      { key: 'position', label: 'Pozitie', render: (row) => enumLabel(row.position) },
      { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status || 'ACTIVE'} /> },
      { key: 'baseSalary', label: 'Salariu', align: 'right', render: (row) => formatCurrency(row.baseSalary) },
      { key: 'hireDate', label: 'Angajat la', render: (row) => formatDate(row.hireDate) },
    ],
    sortOptions: ['name', 'position', 'status', 'baseSalary', 'hireDate'],
    fields: [
      { name: 'userId', label: 'Utilizator', type: 'select', relation: 'users', labelFrom: (row) => `${row.firstName} ${row.lastName} - ${row.email}`, autofill: personAutofill, createOnly: true, required: true },
      text('name', 'Nume', { required: true }),
      { name: 'position', label: 'Pozitie', type: 'select', options: enumOptions(EMPLOYEE_POSITIONS), required: true },
      text('cnp', 'CNP', { required: true, maxLength: 13 }),
      text('status', 'Status', { placeholder: 'ACTIVE' }),
      number('baseSalary', 'Salariu baza', { min: 0, step: '0.01', required: true }),
      number('bonus', 'Bonus', { min: 0, step: '0.01' }),
      text('hireDate', 'Data angajarii', { type: 'date', required: true }),
    ],
    validate(values, editing) {
      const errors = {};
      if (!editing && !values.userId) errors.userId = required('Utilizator');
      if (!values.name) errors.name = required('Nume');
      if (!values.position) errors.position = required('Pozitie');
      if (!/^\d{13}$/.test(values.cnp || '')) errors.cnp = 'CNP trebuie sa contina exact 13 cifre.';
      if (Number(values.baseSalary) < 0 || values.baseSalary === '') errors.baseSalary = 'Salariul trebuie sa fie zero sau pozitiv.';
      if (!values.hireDate) errors.hireDate = required('Data angajarii');
      return errors;
    },
  },
  brands: {
    title: 'Evidenta Branduri',
    subtitle: 'Producatori si tara de origine',
    apiKey: 'brands',
    idField: 'id',
    defaultSort: 'name',
    canAccess: () => true,
    canMutate: canManageCatalog,
    columns: [
      { key: 'name', label: 'Nume' },
      { key: 'country', label: 'Tara' },
      { key: 'foundedYear', label: 'An fondare' },
    ],
    sortOptions: ['name', 'country', 'foundedYear'],
    fields: [text('name', 'Nume', { required: true }), text('country', 'Tara', { required: true }), number('foundedYear', 'An fondare', { min: 1800, required: true })],
    validate(values) {
      const errors = {};
      if (!values.name) errors.name = required('Nume');
      if (!values.country) errors.country = required('Tara');
      if (Number(values.foundedYear) < 1800) errors.foundedYear = 'Anul fondarii trebuie sa fie cel putin 1800.';
      return errors;
    },
  },
  options: {
    title: 'Optiuni si Dotari',
    subtitle: 'Extra optiuni disponibile pentru vehicule',
    apiKey: 'options',
    idField: 'id',
    defaultSort: 'name',
    canAccess: () => true,
    canMutate: canManageCatalog,
    columns: [
      { key: 'name', label: 'Nume' },
      { key: 'description', label: 'Descriere' },
      { key: 'price', label: 'Pret', align: 'right', render: (row) => formatCurrency(row.price) },
    ],
    sortOptions: ['name', 'price'],
    fields: [text('name', 'Nume', { required: true }), text('description', 'Descriere', { type: 'textarea', full: true, maxLength: 500 }), number('price', 'Pret', { min: 0, step: '0.01', required: true })],
    validate(values) {
      const errors = {};
      if (!values.name) errors.name = required('Nume');
      if (Number(values.price) <= 0) errors.price = 'Pretul trebuie sa fie pozitiv.';
      return errors;
    },
  },
  vehicles: {
    title: 'Inventar Vehicule',
    subtitle: 'Vehicule, status si configuratii',
    apiKey: 'vehicles',
    idField: 'vin',
    defaultSort: 'vin',
    canAccess: () => true,
    canMutate: canManageCatalog,
    columns: [
      { key: 'vin', label: 'VIN' },
      { key: 'model', label: 'Model' },
      { key: 'brand', label: 'Brand', render: (row) => row.brand?.name || '-' },
      { key: 'basePrice', label: 'Pret', align: 'right', render: (row) => formatCurrency(row.basePrice) },
      { key: 'year', label: 'An' },
      { key: 'mileage', label: 'Km', render: (row) => formatMileage(row.mileage) },
      { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
    ],
    sortOptions: ['vin', 'model', 'basePrice', 'year', 'status', 'color', 'mileage'],
    fields: [
      text('vin', 'VIN', { createOnly: true, required: true, maxLength: 17 }),
      text('model', 'Model', { required: true }),
      number('basePrice', 'Pret baza', { min: 0, step: '0.01', required: true }),
      number('year', 'An fabricatie', { min: 1900, required: true }),
      { name: 'status', label: 'Status', type: 'select', options: enumOptions(VEHICLE_STATUSES), required: true },
      text('color', 'Culoare', { required: true }),
      number('mileage', 'Kilometraj', { min: 0, required: true }),
      { name: 'brandId', label: 'Brand', type: 'select', relation: 'brands', labelFrom: (row) => row.name },
      { name: 'extraOptionIds', label: 'Dotari optionale', type: 'checkboxes', relation: 'options', labelFrom: (row) => `${row.name} - ${formatCurrency(row.price)}`, full: true },
    ],
    toForm(row) {
      return { ...row, brandId: row.brand?.id || '', extraOptionIds: (row.extraOptions || []).map((item) => item.id) };
    },
    validate(values, editing) {
      const errors = {};
      if (!editing && String(values.vin || '').trim().length !== 17) errors.vin = 'VIN trebuie sa aiba exact 17 caractere.';
      if (!values.model) errors.model = required('Model');
      if (Number(values.basePrice) <= 0) errors.basePrice = 'Pretul trebuie sa fie pozitiv.';
      if (Number(values.year) < 1900) errors.year = 'Anul trebuie sa fie cel putin 1900.';
      if (!values.status) errors.status = required('Status');
      if (!values.color) errors.color = required('Culoare');
      if (Number(values.mileage) < 0 || values.mileage === '') errors.mileage = 'Kilometrajul nu poate fi negativ.';
      return errors;
    },
  },
  contracts: {
    title: 'Contracte de Vanzare',
    subtitle: 'Contracte active, finalizate si anulate',
    apiKey: 'contracts',
    idField: 'id',
    defaultSort: 'contractDate',
    defaultDirection: 'desc',
    canAccess: (user) => canManageSales(user) || isClientUser(user),
    canMutate: canManageSales,
    canDelete: canDeleteSales,
    list: (api, user) => isClientUser(user) ? api.listMine : api.list,
    columns: [
      { key: 'id', label: 'Contract ID' },
      { key: 'contractDate', label: 'Data', render: (row) => formatDateTime(row.contractDate) },
      { key: 'vehicleVin', label: 'Vehicul VIN' },
      { key: 'salePrice', label: 'Pret', align: 'right', render: (row) => formatCurrency(row.salePrice) },
      { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
    ],
    sortOptions: ['id', 'contractDate', 'salePrice', 'status'],
    fields: [
      text('contractDate', 'Data contract', { type: 'datetime-local', required: true }),
      number('salePrice', 'Pret vanzare', { min: 0, step: '0.01', required: true }),
      { name: 'status', label: 'Status', type: 'select', options: enumOptions(CONTRACT_STATUSES), required: true },
      { name: 'vehicleVin', label: 'Vehicul', type: 'select', relation: 'vehicles', labelFrom: (row) => `${row.vin} - ${row.model}`, createOnly: true, required: true },
      { name: 'customerId', label: 'Client', type: 'select', relation: 'customers', labelFrom: (row) => `${row.name} - ${row.phone}`, createOnly: true, required: true },
      { name: 'employeeId', label: 'Angajat', type: 'select', relation: 'employees', labelFrom: (row) => `${row.name} - ${enumLabel(row.position)}`, createOnly: true, required: true },
      text('notes', 'Note', { type: 'textarea', maxLength: 1000, full: true }),
    ],
    validate(values, editing) {
      const errors = {};
      if (!values.contractDate) errors.contractDate = required('Data contract');
      if (Number(values.salePrice) <= 0) errors.salePrice = 'Pretul de vanzare trebuie sa fie pozitiv.';
      if (!values.status) errors.status = required('Status');
      if (!editing && !values.vehicleVin) errors.vehicleVin = required('Vehicul');
      if (!editing && !values.customerId) errors.customerId = required('Client');
      if (!editing && !values.employeeId) errors.employeeId = required('Angajat');
      return errors;
    },
  },
  payments: {
    title: 'Monitorizare Plati',
    subtitle: 'Incasari si statusuri de plata',
    apiKey: 'payments',
    idField: 'id',
    defaultSort: 'paymentDate',
    defaultDirection: 'desc',
    canAccess: canManagePayments,
    canMutate: canManagePayments,
    columns: [
      { key: 'id', label: 'Plata ID' },
      { key: 'contractId', label: 'Contract' },
      { key: 'amount', label: 'Suma', align: 'right', render: (row) => formatCurrency(row.amount) },
      { key: 'type', label: 'Tip', render: (row) => enumLabel(row.type) },
      { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
      { key: 'paymentDate', label: 'Data', render: (row) => formatDateTime(row.paymentDate) },
    ],
    sortOptions: ['id', 'amount', 'type', 'status', 'paymentDate'],
    fields: [
      number('amount', 'Suma', { min: 0, step: '0.01', required: true }),
      { name: 'type', label: 'Tip plata', type: 'select', options: enumOptions(PAYMENT_TYPES), required: true },
      { name: 'status', label: 'Status', type: 'select', options: enumOptions(PAYMENT_STATUSES), required: true },
      text('paymentDate', 'Data plata', { type: 'datetime-local', required: true }),
      { name: 'contractId', label: 'Contract', type: 'select', relation: 'contracts', labelFrom: (row) => `${row.id} - ${row.vehicleVin} - ${formatCurrency(row.salePrice)}`, createOnly: true, required: true },
    ],
    validate(values, editing) {
      const errors = {};
      if (Number(values.amount) <= 0) errors.amount = 'Suma trebuie sa fie pozitiva.';
      if (!values.type) errors.type = required('Tip plata');
      if (!values.status) errors.status = required('Status');
      if (!values.paymentDate) errors.paymentDate = required('Data plata');
      if (!editing && !values.contractId) errors.contractId = required('Contract');
      return errors;
    },
  },
};
