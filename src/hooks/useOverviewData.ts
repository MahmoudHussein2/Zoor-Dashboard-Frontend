import { useState, useEffect, useCallback } from "react";
import api from "../services/api/axios";

const BASE = "/overview";

// ─────────────────────────────────────────────
// Generic fetch hook — single fetch, no polling
// ─────────────────────────────────────────────
function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(url);
      setData(res.data.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
export interface DashboardStats {
  totalUsers: number;
  totalTrips: number;
  totalGuides: number;
  activeTrips: number;
  totalRevenue: number;
  monthlyGrowth: number;
  currentMonthTrips: number;
  lastMonthTrips: number;
}

export interface MonthlyBookings {
  totalBookings: number;
  target: number;
  progress: number;
}

export interface Booking {
  id: string;
  traveler: string;
  service: string;
  location: string;
  booked: string;
  price: number;
  status: string;
}

export interface Destination {
  destination: string;
  count: number;
}

export interface Category {
  category: string;
  count: number;
}

export interface TourGuide {
  id: string;
  name: string;
  rating: number;
  avatar: string | null;
  trips: number;
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  avatar: string | null;
  requests: number;
}

// ─────────────────────────────────────────────
// Named hooks — one per widget
// ─────────────────────────────────────────────
export const useDashboardStats = () =>
  useFetch<DashboardStats>(`${BASE}/stats`);

export const useMonthlyBookings = () =>
  useFetch<MonthlyBookings>(`${BASE}/monthly-bookings`);

export const useRecentBookings = () =>
  useFetch<Booking[]>(`${BASE}/recent-bookings`);

export const useTopDestinations = () =>
  useFetch<Destination[]>(`${BASE}/top-destinations`);

export const useCategoryDistribution = () =>
  useFetch<Category[]>(`${BASE}/category-distribution`);

export const useTopTourGuides = () =>
  useFetch<TourGuide[]>(`${BASE}/top-tour-guides`);

export const useTopDrivers = () =>
  useFetch<Driver[]>(`${BASE}/top-drivers`);