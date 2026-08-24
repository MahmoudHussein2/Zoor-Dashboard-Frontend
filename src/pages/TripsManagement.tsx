import { useEffect, useState } from "react";
import PageMeta from "../components/common/PageMeta";
import TripsTable, { type Trip } from "../components/trips/TripsTable";
import TripDetailsCard from "../components/trips/TripDetailsCard";
import { getTrips, deleteTrip, createTrip, updateTrip } from "../services/api/tripsApi";
import { useAuth } from "../context/AuthContext";

// ============================================================
// BLANK TRIP — for "Add Trip" modal
// ============================================================

const BLANK_TRIP: Trip = {
  id: Date.now().toString(),
  title: "",
  destination: "Cairo, Egypt",
  category: "Historical",
  days: 1,
  nights: 0,
  start_date: "",
  end_date: "",
  group_size: 10,
  price: 0,
  main_image: "",
  detail_images: [],
  short_description: "",
  full_description: "",
  inclusions: [],
  exclusions: [],
  itinerary: [],
  available: true,
};

// ============================================================
// COMPONENT
// ============================================================

export default function TripsManagement() {
  const { isSuperAdmin } = useAuth();

  const [isAddTripOpen, setIsAddTripOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ================= FETCH =================

  useEffect(() => {
    fetchTrips();
  }, []);

  async function fetchTrips() {
    try {
      const response = await getTrips();

      const formatted: Trip[] = response.trips.map((trip: any) => ({
        id: trip.id,

        // Core Info
        title: trip.title ?? "",
        destination: trip.destination ?? "",
        category: trip.category ?? "Historical",

        // Duration
        days: Number(trip.days ?? 1),
        nights: Number(trip.nights ?? 0),

        // Dates
        start_date: trip.start_date ?? "",
        end_date: trip.end_date ?? "",

        // Group & Pricing
        group_size: Number(trip.group_size ?? 10),
        price: Number(String(trip.price ?? 0).replace("$", "")),

        // Images
        main_image: trip.main_image ?? "",
        detail_images: trip.detail_images ?? [],

        // Descriptions
        short_description: trip.short_description ?? "",
        full_description: trip.full_description ?? "",

        // Lists
        inclusions: trip.inclusions ?? [],
        exclusions: trip.exclusions ?? [],

        // Itinerary — already in new format from backend
        itinerary: trip.itinerary ?? [],

        // Status
        available: trip.available ?? true,
        rating: trip.rating ?? 0,
        reviews: trip.reviews ?? 0,

        url: trip.url ?? "",
      }));

      setTrips(formatted);
    } catch (error) {
      console.error("Failed to fetch trips:", error);
    } finally {
      setIsLoading(false);
    }
  }

  // ================= DELETE =================

  async function handleDeleteTrip(id: string) {
    try {
      await deleteTrip(id);
      setTrips((prev) => prev.filter((t) => t.id !== id));
      if (selectedTrip?.id === id) setSelectedTrip(null);
    } catch (error) {
      console.error("Failed to delete trip:", error);
    }
  }

  // ================= UPDATE =================

  async function handleSaveTrip(updatedTrip: Trip) {
    try {
      await updateTrip(updatedTrip.id, {
        title:             updatedTrip.title,
        destination:       updatedTrip.destination,
        category:          updatedTrip.category,
        days:              updatedTrip.days,
        nights:            updatedTrip.nights,
        start_date:        updatedTrip.start_date,
        end_date:          updatedTrip.end_date,
        group_size:        updatedTrip.group_size,
        price:             Number(updatedTrip.price),
        main_image:        updatedTrip.main_image,
        detail_images:     updatedTrip.detail_images,
        short_description: updatedTrip.short_description,
        full_description:  updatedTrip.full_description,
        inclusions:        updatedTrip.inclusions,
        exclusions:        updatedTrip.exclusions,
        itinerary:         updatedTrip.itinerary,
        available:         updatedTrip.available,
      });

      setTrips((prev) =>
        prev.map((t) => (t.id === updatedTrip.id ? updatedTrip : t)),
      );
      setSelectedTrip(updatedTrip);
    } catch (error: any) {
      console.error("Failed to update trip:", error.response?.data ?? error.message);
      // Rethrow with the clearest message available so the modal can show it.
      throw new Error(
        error?.response?.data?.message || error?.message || "Failed to update trip",
      );
    }
  }

  // ================= CREATE =================

  async function handleCreateTrip(newTrip: Trip) {
    try {
      await createTrip({
        title:             newTrip.title,
        destination:       newTrip.destination,
        category:          newTrip.category,
        days:              newTrip.days,
        nights:            newTrip.nights,
        start_date:        newTrip.start_date,
        end_date:          newTrip.end_date,
        group_size:        newTrip.group_size,
        price:             Number(newTrip.price),
        main_image:        newTrip.main_image,
        detail_images:     newTrip.detail_images,
        short_description: newTrip.short_description,
        full_description:  newTrip.full_description,
        inclusions:        newTrip.inclusions,
        exclusions:        newTrip.exclusions,
        itinerary:         newTrip.itinerary,
        available:         newTrip.available ?? true,
        url:               newTrip.url,
      });

      await fetchTrips();
      setSelectedTrip(null);
      setIsAddTripOpen(false);
    } catch (error: any) {
      console.error("Failed to create trip:", error.response?.data ?? error.message);
      // Rethrow so the "Add Trip" modal can show a visible error instead
      // of silently doing nothing when validation fails on the server.
      throw new Error(
        error?.response?.data?.message || error?.message || "Failed to create trip",
      );
    }
  }

  // ================= LOADING =================

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#C58940] border-t-transparent" />
      </div>
    );
  }

  // ================= RENDER =================

  return (
    <>
      <PageMeta
        title="Trips Management"
        description="Manage all trips in the Zoor platform"
      />

      <div className="space-y-5">
        {/* ── PAGE HEADER ── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[22px] font-bold text-[#111827]">Trips Management</h1>
            <p className="mt-0.5 text-[13px] text-[#6B7280]">
              {trips.length} trip{trips.length !== 1 ? "s" : ""} total
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isSuperAdmin && (
              <button
                onClick={() => {
                  setSelectedTrip(null);
                  setIsAddTripOpen(true);
                }}
                className="flex items-center gap-2 rounded-[10px] bg-[#C58940] px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#B07A38]"
              >
                <span>+</span> Add Trip
              </button>
            )}
          </div>
        </div>

        {/* ── CONTENT GRID ── */}
        <div
          className={`grid gap-5 transition-all duration-300 ease-in-out ${
            selectedTrip ? "grid-cols-1 xl:grid-cols-[1fr_360px]" : "grid-cols-1"
          }`}
        >
          {/* Table */}
          <div className="min-w-0">
            <TripsTable
              trips={trips}
              selectedTrip={selectedTrip}
              onSelectTrip={setSelectedTrip}
            />
          </div>

          {/* Side Details Card */}
          {selectedTrip && !isAddTripOpen && (
            <div className="xl:sticky xl:top-6 xl:self-start">
              <TripDetailsCard
                trip={selectedTrip}
                onClose={() => setSelectedTrip(null)}
                onDelete={handleDeleteTrip}
                onSave={handleSaveTrip}
              />
            </div>
          )}
        </div>
      </div>

      {/* ── ADD TRIP MODAL ── */}
      {isAddTripOpen && (
        <TripDetailsCard
          mode="add"
          trip={{ ...BLANK_TRIP, id: Date.now().toString() }}
          onClose={() => setIsAddTripOpen(false)}
          onDelete={() => {}}
          onSave={handleCreateTrip}
        />
      )}
    </>
  );
}