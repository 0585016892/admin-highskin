import axiosClient from "./axiosClient";

export const getProducts = (params) =>
  axiosClient.get("/products", { params });

export const deleteProduct = (id) =>
  axiosClient.delete(`/products/${id}`);


// ================= CREATE =================
export const createProduct = (data) => {
  const formData = new FormData();

  formData.append("name", data.name);
  formData.append("price", data.price);
  formData.append("stock", data.stock || 0);
  formData.append("description", data.description || "");
  formData.append("category_id", data.category_id || "");

  // 🔥 LẤY FILE ĐÚNG CÁCH
  if (data.image && data.image.length > 0) {
    formData.append("image", data.image[0].originFileObj);
  }

  return axiosClient.post("/products", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};


// ================= UPDATE =================
export const updateProduct = (id, data) => {
  const formData = new FormData();

  formData.append("name", data.name);
  formData.append("price", data.price);
  formData.append("stock", data.stock || 0);
  formData.append("description", data.description || "");
  formData.append("category_id", data.category_id || "");

  if (data.image && data.image.length > 0) {
    formData.append("image", data.image[0].originFileObj);
  }

  return axiosClient.put(`/products/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};