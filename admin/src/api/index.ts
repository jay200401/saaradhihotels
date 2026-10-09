import { adminApi } from './client';

export const authAdminApi = {
  login: (data: { email: string; password: string }) =>
    adminApi.post('/auth/login', data).then((r) => r.data.data),
  me: () => adminApi.get('/auth/me').then((r) => r.data.data),
  logout: () => adminApi.post('/auth/logout'),
};

export const menuAdminApiCalls = {
  categories: () => adminApi.get('/admin/menu/categories').then((r) => r.data.data),
  createCategory: (data: any) => adminApi.post('/admin/menu/categories', data).then((r) => r.data.data),
  updateCategory: (id: string, data: any) => adminApi.put(`/admin/menu/categories/${id}`, data).then((r) => r.data.data),
  deleteCategory: (id: string) => adminApi.delete(`/admin/menu/categories/${id}`),
  items: () => adminApi.get('/admin/menu/items').then((r) => r.data.data),
  createItem: (data: any) => adminApi.post('/admin/menu/items', data).then((r) => r.data.data),
  updateItem: (id: string, data: any) => adminApi.put(`/admin/menu/items/${id}`, data).then((r) => r.data.data),
  deleteItem: (id: string) => adminApi.delete(`/admin/menu/items/${id}`),
  setAvailability: (id: string, isAvailable: boolean) => adminApi.patch(`/admin/menu/items/${id}/availability`, { isAvailable }).then((r) => r.data.data),
};

export const ordersAdminApiCalls = {
  list: (params?: any) => adminApi.get('/admin/orders', { params }).then((r) => r.data),
  updateStatus: (id: string, status: string, note?: string) => adminApi.patch(`/admin/orders/${id}/status`, { status, note }).then((r) => r.data.data),
};

export const reservationsAdminApiCalls = {
  list: (params?: any) => adminApi.get('/admin/reservations', { params }).then((r) => r.data.data),
  updateStatus: (id: string, status: string) => adminApi.patch(`/admin/reservations/${id}/status`, { status }).then((r) => r.data.data),
  assignTables: (id: string, tableIds: string[]) => adminApi.patch(`/admin/reservations/${id}/assign-tables`, { tableIds }).then((r) => r.data.data),
  tables: () => adminApi.get('/admin/reservations/tables/all').then((r) => r.data.data),
  createTable: (data: any) => adminApi.post('/admin/reservations/tables', data).then((r) => r.data.data),
  updateTable: (id: string, data: any) => adminApi.put(`/admin/reservations/tables/${id}`, data).then((r) => r.data.data),
  deleteTable: (id: string) => adminApi.delete(`/admin/reservations/tables/${id}`),
};

export const waitlistAdminApiCalls = {
  list: (date?: string) => adminApi.get('/admin/waitlist', { params: date ? { date } : {} }).then((r) => r.data.data),
  updateStatus: (id: string, status: string) => adminApi.patch(`/admin/waitlist/${id}/status`, { status }).then((r) => r.data.data),
};

export const banquetAdminApiCalls = {
  halls: () => adminApi.get('/admin/banquets/halls').then((r) => r.data.data),
  createHall: (data: any) => adminApi.post('/admin/banquets/halls', data).then((r) => r.data.data),
  updateHall: (id: string, data: any) => adminApi.put(`/admin/banquets/halls/${id}`, data).then((r) => r.data.data),
  deleteHall: (id: string) => adminApi.delete(`/admin/banquets/halls/${id}`),
  packages: () => adminApi.get('/admin/banquets/packages').then((r) => r.data.data),
  createPackage: (data: any) => adminApi.post('/admin/banquets/packages', data).then((r) => r.data.data),
  updatePackage: (id: string, data: any) => adminApi.put(`/admin/banquets/packages/${id}`, data).then((r) => r.data.data),
  deletePackage: (id: string) => adminApi.delete(`/admin/banquets/packages/${id}`),
  bookings: (params?: any) => adminApi.get('/admin/banquets/bookings', { params }).then((r) => r.data.data),
  updateBookingStatus: (id: string, status: string, note?: string) => adminApi.patch(`/admin/banquets/bookings/${id}/status`, { status, note }).then((r) => r.data.data),
  inquiries: (params?: any) => adminApi.get('/admin/banquets/inquiries', { params }).then((r) => r.data.data),
  updateInquiryStatus: (id: string, status: string) => adminApi.patch(`/admin/banquets/inquiries/${id}/status`, { status }).then((r) => r.data.data),
};

export const couponsAdminApiCalls = {
  list: () => adminApi.get('/admin/coupons').then((r) => r.data.data),
  create: (data: any) => adminApi.post('/admin/coupons', data).then((r) => r.data.data),
  update: (id: string, data: any) => adminApi.put(`/admin/coupons/${id}`, data).then((r) => r.data.data),
  delete: (id: string) => adminApi.delete(`/admin/coupons/${id}`),
};

export const customersAdminApiCalls = {
  list: (search?: string, page = 1) => adminApi.get('/admin/customers', { params: { search, page } }).then((r) => r.data),
  get: (id: string) => adminApi.get(`/admin/customers/${id}`).then((r) => r.data.data),
};

export const reportsAdminApiCalls = {
  dashboard: () => adminApi.get('/admin/reports/dashboard').then((r) => r.data.data),
  revenue: (params?: any) => adminApi.get('/admin/reports/revenue', { params }).then((r) => r.data.data),
  topItems: (params?: any) => adminApi.get('/admin/reports/top-items', { params }).then((r) => r.data.data),
  noShowRate: (params?: any) => adminApi.get('/admin/reports/no-show-rate', { params }).then((r) => r.data.data),
  banquetRevenue: (params?: any) => adminApi.get('/admin/reports/banquet-revenue', { params }).then((r) => r.data.data),
};

export const settingsAdminApiCalls = {
  get: () => adminApi.get('/admin/settings').then((r) => r.data.data),
  update: (data: any) => adminApi.put('/admin/settings', data).then((r) => r.data.data),
};

export const reviewsAdminApiCalls = {
  list: (params?: any) => adminApi.get('/admin/reviews', { params }).then((r) => r.data.data),
  flag: (id: string, isFlagged: boolean) => adminApi.patch(`/admin/reviews/${id}/flag`, { isFlagged }).then((r) => r.data.data),
};

export const uploadAdminApiCalls = {
  image: (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return adminApi
      .post('/admin/uploads/image', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data as { url: string; filename: string; size: number });
  },
};
