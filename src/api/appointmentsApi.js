import axiosClient from "./axiosClient";

const appointmentsApi = {
  // Danh sách + filter + pagination
  getAll: (params) =>
    axiosClient.get("/appointments", { params }),

  // Tạo lịch hẹn
  create: (data) =>
    axiosClient.post("/appointments", data),

  // Cập nhật lịch hẹn
  update: (id, data) =>
    axiosClient.put(`/appointments/${id}`, data),

  // Huỷ lịch
  cancel: (id) =>
    axiosClient.put(`/appointments/${id}/cancel`),

  confirm:(id) =>
   axiosClient.put(`/appointments/${id}/confirm`),
  // Hoàn thành lịch
  complete: (id) =>
    axiosClient.put(`/appointments/${id}/complete`),

  // Lịch hẹn theo khách hàng
  getByCustomer: (customerId) =>
    axiosClient.get(`/appointments/customer/${customerId}`),
  assignStaff: (id, staff_id) => {
    return axiosClient.put(`/appointments/nhanvien/${id}`, { staff_id });
  },
};

export default appointmentsApi;
