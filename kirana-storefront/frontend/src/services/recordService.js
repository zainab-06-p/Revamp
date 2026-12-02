import { apiClient } from './apiClient.js';

const pathFor = (slug) => `/api/shops/${encodeURIComponent(slug)}/records`;

export const recordService = {
  list(slug) {
    return apiClient.get(pathFor(slug));
  },
  create(slug, record) {
    return apiClient.post(pathFor(slug), record);
  },
  update(slug, recordId, patch) {
    return apiClient.put(`${pathFor(slug)}/${encodeURIComponent(recordId)}`, patch);
  },
  remove(slug, recordId) {
    return apiClient.delete(`${pathFor(slug)}/${encodeURIComponent(recordId)}`);
  }
};
