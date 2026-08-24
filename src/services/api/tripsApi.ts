import api from "./axios";

// ================= GET ALL TRIPS =================

export const getTrips = async () => {
  const response = await api.get("/trips");
  return response.data;
};

// ================= GET TRIP DETAILS =================

export const getTripDetails = async (id: string) => {
  const response = await api.get(`/trips/${id}`);
  return response.data;
};

// ================= CREATE TRIP =================

export const createTrip = async (data: {
  title: string;
  destination: string;
  category: string;
  days: number;
  nights: number;
  start_date: string;
  end_date: string;
  group_size: number;
  price: number;
  main_image?: string;
  detail_images?: string[];
  short_description?: string;
  full_description?: string;
  inclusions?: string[];
  exclusions?: string[];
  itinerary?: {
    day_number: number;
    starting_time?: string;
    activities: { title: string; description?: string }[];
  }[];
  available?: boolean;
  url?: string;
}) => {
  const response = await api.post("/trips", data);
  return response.data;
};

// ================= UPDATE TRIP =================

export const updateTrip = async (
  id: string,
  data: Partial<{
    title: string;
    destination: string;
    category: string;
    days: number;
    nights: number;
    start_date: string;
    end_date: string;
    group_size: number;
    price: number;
    main_image: string;
    detail_images: string[];
    short_description: string;
    full_description: string;
    inclusions: string[];
    exclusions: string[];
    itinerary: {
      day_number: number;
      starting_time?: string;
      activities: { title: string; description?: string }[];
    }[];
    available: boolean;
    rating: number;
    reviews: number;
    url: string;
  }>
) => {
  const response = await api.patch(`/trips/${id}`, data);
  return response.data;
};

// ================= DELETE TRIP =================

export const deleteTrip = async (id: string) => {
  const response = await api.delete(`/trips/${id}`);
  return response.data;
};
