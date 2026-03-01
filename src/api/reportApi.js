import axiosClient from "./axiosClient";

const reportApi = {
  getDashboard: () => axiosClient.get("/report"),
};

export default reportApi;
