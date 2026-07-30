const BASE_URL = '/api';

async function request(method, path, body) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return data;
}

// Customers
export const customersApi = {
  getAll: () => request('GET', '/customers'),
  getById: (id) => request('GET', `/customers/${id}`),
  create: (data) => request('POST', '/customers', data),
  update: (id, data) => request('PUT', `/customers/${id}`, data),
  delete: (id) => request('DELETE', `/customers/${id}`),
};

// Vehicles
export const vehiclesApi = {
  getAll: (customerId) =>
    request('GET', customerId ? `/vehicles?customerId=${customerId}` : '/vehicles'),
  getById: (id) => request('GET', `/vehicles/${id}`),
  create: (data) => request('POST', '/vehicles', data),
  update: (id, data) => request('PUT', `/vehicles/${id}`, data),
  delete: (id) => request('DELETE', `/vehicles/${id}`),
};

// Service Types
export const serviceTypesApi = {
  getAll: () => request('GET', '/service-types'),
  getById: (id) => request('GET', `/service-types/${id}`),
  create: (data) => request('POST', '/service-types', data),
  update: (id, data) => request('PUT', `/service-types/${id}`, data),
  delete: (id) => request('DELETE', `/service-types/${id}`),
};

// Bookings
export const bookingsApi = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.customerId) params.append('customerId', filters.customerId);
    if (filters.status) params.append('status', filters.status);
    if (filters.date) params.append('date', filters.date);
    const qs = params.toString();
    return request('GET', `/bookings${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => request('GET', `/bookings/${id}`),
  create: (data) => request('POST', '/bookings', data),
  update: (id, data) => request('PUT', `/bookings/${id}`, data),
  updateStatus: (id, status) => request('PATCH', `/bookings/${id}/status`, { status }),
  delete: (id) => request('DELETE', `/bookings/${id}`),
  getAvailableSlots: (date) => request('GET', `/bookings/available-slots/${date}`),
};
