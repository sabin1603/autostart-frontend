import { apiRequest, withPagination } from '../../lib/apiClient';

function crud(path) {
  return {
    list(params) {
      return apiRequest(withPagination(path, params));
    },
    get(id) {
      return apiRequest(`${path}/${encodeURIComponent(id)}`);
    },
    create(payload) {
      return apiRequest(path, { method: 'POST', body: payload });
    },
    update(id, payload) {
      return apiRequest(`${path}/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
    },
    delete(id) {
      return apiRequest(`${path}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
}

export const resourceApi = {
  users: crud('/users'),
  customers: crud('/customers'),
  employees: crud('/employees'),
  brands: crud('/brands'),
  options: crud('/extra-options'),
  vehicles: crud('/vehicles'),
  contracts: {
    ...crud('/sale-contracts'),
    listMine(params) {
      return apiRequest(withPagination('/sale-contracts/my', params));
    },
  },
  payments: crud('/payments'),
};
