import api from "./axios";

export const getDashboardStats =
  async () => {

    const response =
      await api.get("/overview/stats");

    return response.data;
};

export const getMonthlyBookings =
  async () => {

    const response =
      await api.get(
        "/overview/monthly-bookings"
      );

    return response.data;
};
export const getRecentBookings =
  async () => {

    const response =
      await api.get(
        "/overview/recent-bookings"
      );
    return response.data;
};