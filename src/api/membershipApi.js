import axiosClient from "./axiosClient";

const membershipApi = {
  // Lấy danh sách membership
  getAll() {
    return axiosClient.get("/membership");
  },

  // Lấy chi tiết 1 membership
  getById(id) {
    return axiosClient.get(`/membership/${id}`);
  },

  // Tạo membership mới
  create(data) {
    return axiosClient.post("/membership", data);
  },

  // Cập nhật membership
  update(id, data) {
    return axiosClient.put(`/membership/${id}`, data);
  },

  // Xóa membership
  delete(id) {
    return axiosClient.delete(`/membership/${id}`);
  },
};

export default membershipApi;
