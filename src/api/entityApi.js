import api from "./axios";

const entityApi = {
  list(endpoint, params) {
    return api.get(endpoint, { params });
  },

  getById(endpoint, id) {
    return api.get(`${endpoint}/${id}`);
  },

  create(endpoint, payload, isFormData = false) {
    return api.post(endpoint, payload, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : {}
    });
  },

  update(endpoint, id, payload, isFormData = false) {
    return api.put(`${endpoint}/${id}`, payload, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : {}
    });
  },

  remove(endpoint, id) {
    return api.delete(`${endpoint}/${id}`);
  },

  upload(endpoint, id, payload, imageRoute = "image") {
    return api.put(`${endpoint}/${id}/${imageRoute}`, payload, {
      headers: { "Content-Type": "multipart/form-data" }
    });
  },

  getRelated(endpoint, id, relation) {
    return api.get(`${endpoint}/${id}/${relation}`);
  },

  assign(endpoint, id, relation, ids) {
    return api.post(`${endpoint}/${id}/${relation}`, { ids });
  }
};

export default entityApi;
