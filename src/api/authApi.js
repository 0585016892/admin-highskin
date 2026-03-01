// src/api/authApi.js
import axiosClient from "./axiosClient";

const authApi = {
  login(data) {
    return axiosClient.post("/auth/login", data);
  },
  getMe() {
    return axiosClient.get("/auth/me");
  },
  updateProfile(data) {
    return axiosClient.put("/auth", data);
  },
  changePassword(data) {
    return axiosClient.put("/auth/password", data);
  },
};

export default authApi;
