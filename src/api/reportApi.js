import axiosClient from "./axiosClient";

const reportApi = {
  getDashboard: () => axiosClient.get("/report"),

  getCorporateTax: (params) =>
    axiosClient.get("/report/corporate", { params }),
};

export default reportApi;