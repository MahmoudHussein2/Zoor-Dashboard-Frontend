import api from "./axios";

export const getCars =
  async () => {

    const response =
      await api.get("/cars");

    return response.data;
};

export const createCar =
  async (data: any) => {

    const response =
      await api.post(
        "/cars",
        data
      );

    return response.data;
};

export const updateCar =
  async (
    id: string,
    data: any
  ) => {

    const response =
      await api.patch(
        `/cars/${id}`,
        data
      );

    return response.data;
};

export const deleteCar =
  async (id: string) => {

    const response =
      await api.delete(
        `/cars/${id}`
      );

    return response.data;
};