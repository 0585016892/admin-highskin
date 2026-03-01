import axiosClient from "./axiosClient";

const customerApi = {
  // 📋 Danh sách khách hàng (có phân trang, tìm kiếm)
  getAll: (params) =>
    axiosClient.get("/customers", { params }),

  // 📄 Chi tiết hồ sơ khách hàng
  getById: (id) =>
    axiosClient.get(`/customers/${id}`),

  // ➕ Thêm khách hàng
  create: (data) =>
    axiosClient.post("/customers", data),

  // ✏️ Cập nhật khách hàng
  update: (id, data) =>
    axiosClient.put(`/customers/${id}`, data),

  // ❌ Xoá khách hàng
  delete: (id) =>
    axiosClient.delete(`/customers/${id}`),

  // 📅 Lịch hẹn của khách hàng
  getAppointments: (customerId) =>
    axiosClient.get(`/customers/${customerId}/appointments`),

  // ➕ Thêm lịch hẹn
  createAppointment: (customerId, data) =>
    axiosClient.post(`/customers/${customerId}/appointments`, data),

  // 💳 Danh sách hoá đơn của khách hàng
  getInvoices: (customerId) =>
    axiosClient.get(`/customers/${customerId}/invoices`),

  // 📄 Chi tiết hoá đơn
  getInvoiceDetail: (invoiceId) =>
    axiosClient.get(`/invoices/${invoiceId}`),
};

export default customerApi;
