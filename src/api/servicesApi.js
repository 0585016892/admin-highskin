import axiosClient from "./axiosClient";

const servicesApi = {
  // Danh sách + search + pagination
  getAll: (params) =>
    axiosClient.get("/services", { params }),

  // Chi tiết
  getById: (id) =>
    axiosClient.get(`/services/${id}`),

  // Thêm
  create: (data) =>
    axiosClient.post("/services", data),

  // Sửa
  update: (id, data) =>
    axiosClient.put(`/services/${id}`, data),

  // Bật / tắt
  updateStatus: (id, status) =>
    axiosClient.patch(`/services/${id}/status`, { status }),

  // Xoá
  delete: (id) =>
    axiosClient.delete(`/services/${id}`),

  // Dịch vụ đang hoạt động (cho lịch hẹn)
  getActive: () =>
    axiosClient.get("/services/active/list"),
};

export default servicesApi;
