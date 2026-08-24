import api from "./axios";

export const getUsers = async () => {
  const res = await api.get("/users");
  // backend returns { success, data: { totalUsers, users } }
  // keep backward-compat: if res.data.data exists use it, else res.data
  return res.data.data ?? res.data;
};

export const createUser = async (data: any) => {
  const res = await api.post("/users", data);
  return res.data;
};

export const updateUser = async (id: string, data: any) => {
  const res = await api.patch(`/users/${id}`, data);
  return res.data;
};

export const deleteUser = async (id: string) => {
  const res = await api.delete(`/users/${id}`);
  return res.data;
};

export const getUserDetails = async (id: string) => {
  const res = await api.get(`/users/${id}/details`);
  return res.data; // { success, data: { user, profile, favorites, ... } }
};

export const getUserFavorites = async (id: string, type?: string) => {
  const params = type && type !== "all" ? `?type=${type}` : "";
  const res = await api.get(`/users/${id}/favorites${params}`);
  return res.data.data ?? [];
};
