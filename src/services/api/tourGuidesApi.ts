import api from "./axios";

export const getTourGuides = async () => {
  const response = await api.get("/tour-guides");
  return response.data;
};

export const getTourGuideDetails = async (id: string) => {
  const response = await api.get(`/tour-guides/${id}`);
  return response.data;
};

export const updateTourGuideStatus = async (id: string, status: string) => {
  const response = await api.patch(`/tour-guides/${id}`, { status });
  return response.data;
};

export const deleteTourGuide = async (id: string) => {
  const response = await api.delete(`/tour-guides/${id}`);
  return response.data;
};
