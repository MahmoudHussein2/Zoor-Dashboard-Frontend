// pages/CarRentalManagement.tsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import {
  getCars,
  createCar,
  updateCar,
  deleteCar,
} from "../services/api/carsApi";
import PageMeta from "../components/common/PageMeta";
import { type Car } from "../components/car-rental/carData";
import {
  GOVERNORATE_DISPLAY,
  type GovernorateValue,
} from "../components/car-rental/carData";
import CarDetailCard from "../components/car-rental/CarDetailCard";
import CarModal from "../components/car-rental/CarModal";

// ─── Skeleton row ────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-[#F5F0E8]">
      {[140, 80, 90, 70, 80, 60].map((w, i) => (
        <td key={i} className="px-5 py-4">
          <div
            className="h-3 rounded-full bg-[#F5F0E8] animate-pulse"
            style={{ width: w }}
          />
        </td>
      ))}
    </tr>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────
function EmptyState({ onAdd, canAdd }: { onAdd: () => void; canAdd: boolean }) {
  return (
    <tr>
      <td colSpan={6}>
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF8F1] border border-[#F0EDE4] flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="7" width="20" height="13" rx="3" stroke="#C58940" strokeWidth="1.8" />
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke="#C58940" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M12 12v4M10 14h4" stroke="#E5BA73" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-[14px] font-semibold text-[#374151]">No cars listed yet</p>
            <p className="text-[12px] text-[#9CA3AF] mt-1">Add your first car to start managing your fleet</p>
          </div>
          {canAdd && (
            <button
              onClick={onAdd}
              className="flex items-center gap-2 rounded-xl bg-[#C58940] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#B07A38] transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
              Add First Car
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ─── Avatar color palette ─────────────────────────────────────────────────────
const AVATAR_COLORS = [
  ["#FEF3E2", "#C58940"],
  ["#EEF2FF", "#4F46E5"],
  ["#F0FDF4", "#16A34A"],
  ["#FEF2F2", "#DC2626"],
  ["#F5F3FF", "#7C3AED"],
  ["#E0F2FE", "#0284C7"],
];

const ITEMS_PER_PAGE = 8;

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CarRentalManagement() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const { isSuperAdmin } = useAuth();

  useEffect(() => { fetchCars(); }, []);

  async function fetchCars() {
    setLoading(true);
    try {
      const response = await getCars();
      const formatted = response.cars.map((car: any) => ({
        id: car.id,
        brandName: car.carName,
        location: car.governorate
          ? (GOVERNORATE_DISPLAY[car.governorate as GovernorateValue] ?? car.governorate)
          : "",
        description: car.category,
        driverAvailable: car.withDriver,
        driverName: car.driverName || "",
        driverProfileImage: car.driverProfileImage || "",
        governorate: car.governorate || "",
        phoneNumber: car.phoneNumber || "",
        status: car.available ? "Available" : "Not Available",
        price: car.pricePerDay,
        rating: car.rating || 0,
        driverRating: car.driverRating || 0,
        reviews: car.reviews || 0,
        tripsCount: car.tripsCount || 0,
        joinDate: car.createdAt
          ? new Date(car.createdAt._seconds * 1000).toLocaleDateString()
          : "N/A",
        keyDetails: car.keyDetails || [],
        photos: car.images || [],
      }));
      setCars(formatted);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(saved: Car) {
    try {
      const payload = {
        carName: saved.brandName,
        brand: saved.brandName,
        modelYear: 2024,
        category: saved.description,
        withDriver: saved.driverAvailable,
        driverName: saved.driverName,
        driverProfileImage: saved.driverProfileImage,
        governorate: saved.governorate,
        phoneNumber: saved.phoneNumber,
        pricePerDay: saved.price,
        priceWithDriver: saved.price + 500,
        available: saved.status === "Available",
        pickupLocation: "Cairo",
        dropoffLocation: "Airport",
        images: saved.photos,
        keyDetails: saved.keyDetails,
        rating: saved.rating,
        driverRating: saved.driverRating,
        reviews: saved.reviews,
        tripsCount: saved.tripsCount,
      };
      if (modalMode === "edit" && selectedCar) {
        await updateCar(selectedCar.id, payload);
      } else {
        await createCar(payload);
      }
      await fetchCars();
      if (modalMode === "edit" && selectedCar) {
        const updated = await getCars();
        const car = updated.cars.find((c: any) => c.id === selectedCar.id);
        if (car) {
          setSelectedCar({
            id: car.id,
            brandName: car.carName,
            location: car.governorate
              ? (GOVERNORATE_DISPLAY[car.governorate as GovernorateValue] ?? car.governorate)
              : "",
            description: car.category,
            driverAvailable: car.withDriver,
            driverName: car.driverName || "",
            driverProfileImage: car.driverProfileImage || "",
            governorate: car.governorate || "",
            phoneNumber: car.phoneNumber || "",
            status: car.available ? "Available" : "Not Available",
            price: car.pricePerDay,
            rating: car.rating || 0,
            driverRating: car.driverRating || 0,
            reviews: car.reviews || 0,
            tripsCount: car.tripsCount || 0,
            joinDate: car.createdAt
              ? new Date(car.createdAt._seconds * 1000).toLocaleDateString()
              : "N/A",
            keyDetails: car.keyDetails || [],
            photos: car.images || [],
          });
        }
      }
      setModalOpen(false);
    } catch (error) {
      console.log(error);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteCar(id);
      setCars((prev) => prev.filter((c) => c.id !== id));
      if (selectedCar?.id === id) setSelectedCar(null);
    } catch (error) {
      console.log(error);
    }
  }

  // ── Filtering + Pagination ──────────────────────────────────────────────────
  const filtered = cars.filter((c) =>
    c.brandName.toLowerCase().includes(search.toLowerCase()) ||
    c.location.toLowerCase().includes(search.toLowerCase()) ||
    c.description?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // ── Stats bar ───────────────────────────────────────────────────────────────
  const totalCars = cars.length;
  const availableCars = cars.filter((c) => c.status === "Available").length;
  const withDriver = cars.filter((c) => c.driverAvailable).length;
  const avgRating = cars.length
    ? (cars.reduce((s, c) => s + (c.rating || 0), 0) / cars.length).toFixed(1)
    : "—";

  return (
    <>
      <PageMeta title="Car Rental Management" description="Manage all rental cars" />

      <div className="space-y-5">
        {/* ── Page Header ──────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <h1 className="text-[22px] font-bold text-[#111827] tracking-tight">
              Car Rental Management
            </h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              Manage your entire fleet from one place
            </p>
          </div>
          {isSuperAdmin && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { setModalMode("add"); setModalOpen(true); }}
              className="flex items-center gap-2 rounded-xl bg-[#C58940] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm hover:bg-[#B07A38] transition-colors self-start sm:self-auto"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
              Add Car
            </motion.button>
          )}
        </motion.div>

        {/* ── KPI Strip ────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.05 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {[
            { label: "Total Cars", value: totalCars, icon: "🚗", color: "#C58940" },
            { label: "Available", value: availableCars, icon: "✅", color: "#16A34A" },
            { label: "With Driver", value: withDriver, icon: "👤", color: "#4F46E5" },
            { label: "Avg Rating", value: avgRating, icon: "⭐", color: "#F59E0B" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.05 }}
              whileHover={{ y: -2, boxShadow: "0 6px 20px rgba(197,137,64,0.10)" }}
              className="bg-white rounded-2xl border border-[#F0EDE4] px-5 py-4 flex items-center gap-3 cursor-default transition-shadow"
            >
              <span className="text-2xl leading-none">{stat.icon}</span>
              <div>
                <p className="text-[11px] font-medium text-[#9CA3AF] uppercase tracking-[0.5px]">{stat.label}</p>
                <p className="text-[22px] font-bold leading-tight tracking-tight" style={{ color: stat.color }}>
                  {loading ? <span className="inline-block w-8 h-5 rounded bg-[#F5F0E8] animate-pulse" /> : stat.value}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Content Grid ─────────────────────────────────────────────────── */}
        <div className={`grid gap-5 transition-all duration-300 ${selectedCar ? "grid-cols-1 xl:grid-cols-[1fr_360px]" : "grid-cols-1"}`}>

          {/* ── Table Card ─────────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-2xl border border-[#F0EDE4] shadow-sm overflow-hidden"
          >
            {/* Table toolbar */}
            <div className="px-6 py-4 border-b border-[#F5F0E8] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-[15px] font-semibold text-[#111827]">Fleet</h2>
                <span className="text-[11px] font-semibold text-[#92621A] bg-[#FAEAB1] px-2.5 py-0.5 rounded-full">
                  {filtered.length} cars
                </span>
              </div>
              {/* Search */}
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search cars..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                  className="pl-8 pr-4 py-2 text-[13px] rounded-xl border border-[#F0EDE4] bg-[#FAF8F1] focus:outline-none focus:ring-2 focus:ring-[#C58940]/20 focus:border-[#C58940] transition-all w-full sm:w-48 placeholder:text-[#C4B89A]"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F5F0E8] bg-[#FAF8F1]">
                    {["Car", "Driver", "Governorate", "Price / day", "Status", ""].map((col) => (
                      <th key={col} className="px-5 py-3 text-left text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                  ) : paginated.length === 0 ? (
                    <EmptyState
                      onAdd={() => { setModalMode("add"); setModalOpen(true); }}
                      canAdd={!!isSuperAdmin}
                    />
                  ) : (
                    paginated.map((car, idx) => {
                      const isSelected = selectedCar?.id === car.id;
                      const isAvailable = car.status === "Available";
                      const [avBg, avFg] = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                      const initials = car.brandName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
                      const govLabel = car.governorate
                        ? (GOVERNORATE_DISPLAY[car.governorate as GovernorateValue] ?? car.governorate)
                        : "—";

                      return (
                        <motion.tr
                          key={car.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.04 }}
                          whileHover={!isSelected ? { backgroundColor: "#FAF8F1" } : {}}
                          onClick={() => setSelectedCar(isSelected ? null : car)}
                          className={`border-b border-[#F5F0E8] last:border-0 cursor-pointer transition-colors ${isSelected ? "bg-[#FBF5EC]" : ""}`}
                        >
                          {/* Car */}
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 border border-[#F0EDE4]">
                                {car.photos[0] ? (
                                  <img src={car.photos[0]} alt={car.brandName} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[12px] font-bold" style={{ background: avBg, color: avFg }}>
                                    {initials}
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="text-[13px] font-semibold text-[#111827] leading-tight">{car.brandName}</p>
                                <p className="text-[11px] text-[#9CA3AF] mt-0.5">{car.description || "—"}</p>
                              </div>
                            </div>
                          </td>

                          {/* Driver */}
                          <td className="px-5 py-3.5">
                            {car.driverAvailable ? (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4F46E5] bg-[#EEF2FF] px-2.5 py-1 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" />
                                With Driver
                              </span>
                            ) : (
                              <span className="text-[12px] text-[#9CA3AF]">Self-drive</span>
                            )}
                          </td>

                          {/* Governorate */}
                          <td className="px-5 py-3.5">
                            <span className="text-[13px] text-[#6B7280]">{govLabel}</span>
                          </td>

                          {/* Price */}
                          <td className="px-5 py-3.5">
                            <span className="text-[13px] font-bold text-[#111827]">
                              EGP {car.price.toLocaleString()}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-5 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${isAvailable ? "bg-[#DCFCE7] text-[#16A34A]" : "bg-[#FEE2E2] text-[#DC2626]"}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? "bg-[#16A34A]" : "bg-[#DC2626]"}`} />
                              {car.status}
                            </span>
                          </td>

                          {/* Arrow */}
                          <td className="px-5 py-3.5">
                            <motion.div
                              animate={{ x: isSelected ? 2 : 0 }}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${isSelected ? "bg-[#C58940] text-white" : "bg-[#F5F0E8] text-[#C58940]"}`}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 18l6-6-6-6" />
                              </svg>
                            </motion.div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!loading && filtered.length > ITEMS_PER_PAGE && (
              <div className="flex items-center justify-between border-t border-[#F5F0E8] px-6 py-4">
                <p className="text-[12px] text-[#9CA3AF]">
                  Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filtered.length)}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-[#F0EDE4] px-3 py-1.5 text-[12px] text-[#6B7280] hover:bg-[#FAF8F1] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded-lg text-[12px] font-semibold transition-colors ${currentPage === page ? "bg-[#C58940] text-white shadow-sm" : "border border-[#F0EDE4] text-[#6B7280] hover:bg-[#FAF8F1]"}`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-[#F0EDE4] px-3 py-1.5 text-[12px] text-[#6B7280] hover:bg-[#FAF8F1] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </motion.div>

          {/* ── Detail Panel ───────────────────────────────────────────────── */}
          <AnimatePresence>
            {selectedCar && (
              <motion.div
                key="detail"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="xl:sticky xl:top-6 xl:self-start max-h-[calc(100vh-120px)] overflow-hidden flex flex-col"
              >
                <CarDetailCard
                  car={selectedCar}
                  onClose={() => setSelectedCar(null)}
                  onEdit={() => { setModalMode("edit"); setModalOpen(true); }}
                  onDelete={handleDelete}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!loading && !selectedCar && filtered.length > 0 && (
          <p className="text-center text-[12px] text-[#C9C9C9]">
            Click any row to view car details
          </p>
        )}
      </div>

      <CarModal
        isOpen={modalOpen}
        mode={modalMode}
        car={modalMode === "edit" ? selectedCar : null}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </>
  );
}
