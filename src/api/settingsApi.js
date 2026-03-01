import axiosClient from "./axiosClient";

/**
 * Lấy toàn bộ settings
 */
export const getSettingsAPI = () => {
  return axiosClient.get("/settings");
};

/**
 * Lấy 1 setting theo key
 * @param {string} key
 */
export const getSettingByKeyAPI = (key) => {
  return axiosClient.get(`/settings/${key}`);
};

/**
 * Tạo setting mới
 * @param {object} data { setting_key, setting_value, note }
 */
export const createSettingAPI = (data) => {
  return axiosClient.post("/settings", data);
};

/**
 * Update 1 setting theo key
 * @param {string} key
 * @param {object} data { setting_value, note }
 */
export const updateSettingByKeyAPI = (key, data) => {
  return axiosClient.put(`/settings/${key}`, data);
};

/**
 * Update nhiều settings cùng lúc
 * @param {object} data { site_name, bank_name, ... }
 */
export const updateSettingsAPI = (data) => {
  return axiosClient.put("/settings", data);
};

/**
 * Xoá setting
 * @param {string} key
 */
export const deleteSettingAPI = (key) => {
  return axiosClient.delete(`/settings/${key}`);
};
