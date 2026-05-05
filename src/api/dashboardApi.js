import axios from "./axiosClient";

const dashboardApi = {
  getDashboard() {
    return axios.get("/dashboard");
  },

  search(q) {
    return axios.get("/dashboard/search", {
      params: { q },
    });
  },
   getDetail(type, id) {
    return axios.get(`/dashboard/detail/${type}/${id}`);
  },
  
};

export default dashboardApi;
