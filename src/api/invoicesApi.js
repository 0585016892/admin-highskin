import axios from "./axiosClient";

const invoicesApi = {
  getAll: () => axios.get("/invoices"),
  getDetail: (id) => axios.get(`/invoices/${id}`),
  pay: (id, data) => axios.put(`/invoices/${id}/pay`, data),
};

export default invoicesApi;
