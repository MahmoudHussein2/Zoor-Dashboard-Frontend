// pages/TourGuideManagement.tsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageMeta from "../components/common/PageMeta";
import TourGuidesTable, { type TourGuide } from "../components/tour-guide/TourGuidesTable";
import TourGuideDetailsCard from "../components/tour-guide/TourGuideDetailsCard";
import {
  getTourGuides,
  getTourGuideDetails,
  updateTourGuideStatus,
  deleteTourGuide,
} from "../services/api/tourGuidesApi";

// ── Helpers ──────────────────────────────────────────────────────────────────
function resolveImage(value?: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("http") || value.startsWith("data:")) return value;
  return `data:image/jpeg;base64,${value}`;
}

function formatDate(seconds?: number): string {
  if (!seconds) return "N/A";
  return new Date(seconds * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function mapLightGuide(guide: any): TourGuide {
  return {
    id: guide.id,
    name: guide.full_name || "—",
    email: guide.email || "—",
    location: guide.address || "Egypt",
    rating: Number(guide.rating) || 0,
    confirmedTrips: guide.confirmedTrips || 0,
    rejectedTrips: guide.rejectedTrips || 0,
    pendingTrips: guide.pendingTrips || 0,
    status: guide.status || "Pending",
    phone: guide.phone,
    age: guide.age,
    faculty: guide.factulyOf,
    major: guide.major,
    languages: guide.tourGuide_languages || [],
    address: guide.address,
    profileImage: resolveImage(guide.profileImage),
    joinedSince: guide.createdAt ? formatDate(guide.createdAt._seconds) : "N/A",
  };
}

export default function TourGuideManagement() {
  const [guides, setGuides] = useState<TourGuide[]>([]);
  const [guidesLoading, setGuidesLoading] = useState(true);

  const [selectedGuide, setSelectedGuide] = useState<TourGuide | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    fetchTourGuides();
  }, []);

  // ── Fetch all guides (lightweight, no verification images) ─────────────────
  async function fetchTourGuides() {
    setGuidesLoading(true);
    try {
      const response = await getTourGuides();
      setGuides(response.map(mapLightGuide));
    } catch (error) {
      console.log(error);
    } finally {
      setGuidesLoading(false);
    }
  }

  // ── Fetch full details (with verification documents) on selection ──────────
  async function handleSelectGuide(guide: TourGuide) {
    setSelectedGuide(guide);
    setDetailLoading(true);
    setDetailError(null);

    try {
      const response = await getTourGuideDetails(guide.id);
      const full = response?.data || response;

      setSelectedGuide({
        ...guide,
        name: full.full_name || guide.name,
        email: full.email || guide.email,
        phone: full.phone,
        age: full.age,
        faculty: full.factulyOf,
        major: full.major,
        languages: full.tourGuide_languages || [],
        address: full.address,
        status: full.status || guide.status,
        carAvailability: full.carAvailability,
        profileImage: resolveImage(full.profileImage) ?? guide.profileImage,
        joinedSince: full.createdAt ? formatDate(full.createdAt._seconds) : guide.joinedSince,
        graduationDate: full.graduationAt ? formatDate(full.graduationAt._seconds) : undefined,
        verificationImages: (full.verificationImages || []).map((doc: any) => ({
          key: doc.key,
          label: doc.label,
          type: doc.type,
          dataUri: doc.dataUri,
          isPdf: doc.isPdf,
          updatedAt: doc.updatedAt,
        })),
      });
    } catch (error: any) {
      setDetailError(error?.message || "Failed to load tour guide details");
    } finally {
      setDetailLoading(false);
    }
  }

  // ── Status changes ───────────────────────────────────────────────────────
  async function handleStatusChange(id: string, status: TourGuide["status"]) {
    try {
      await updateTourGuideStatus(id, status);

      setGuides((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)));
      setSelectedGuide((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    } catch (error) {
      console.log(error);
      throw error; // let the details card know the update failed so it can revert
    }
  }

  function handleConfirm(id: string) {
    return handleStatusChange(id, "Verified");
  }

  function handleReject(id: string) {
    return handleStatusChange(id, "Rejected");
  }

  // ── Delete account ───────────────────────────────────────────────────────
  async function handleDelete(id: string) {
    try {
      await deleteTourGuide(id);

      setGuides((prev) => prev.filter((g) => g.id !== id));

      if (selectedGuide?.id === id) {
        setSelectedGuide(null);
      }
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <>
      <PageMeta
        title="Tour Guide Management"
        description="Review and verify tour guide applications"
      />

      <div className="space-y-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-[22px] font-bold text-[#111827] tracking-tight">
              Tour Guide Management
            </h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              Review and verify tour guide applications
            </p>
          </div>

          <button className="flex items-center gap-2 rounded-[10px] border border-[#E5E7EB] bg-white px-4 py-2 text-[13px] font-medium text-[#374151] shadow-sm transition-colors hover:bg-[#F9FAFB]">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            Filter
          </button>
        </motion.div>

        {/* Content */}
        <div
          className={`grid gap-5 transition-all duration-300 ease-in-out ${
            selectedGuide ? "grid-cols-1 xl:grid-cols-[1fr_380px]" : "grid-cols-1"
          }`}
        >
          {/* Table */}
          <div className="min-w-0">
            <TourGuidesTable
              guides={guides}
              selectedGuide={selectedGuide}
              onSelectGuide={handleSelectGuide}
              loading={guidesLoading}
            />
            {!guidesLoading && !selectedGuide && (
              <p className="mt-3 text-center text-[12px] text-[#C9C9C9]">
                Double-click any row to view tour guide details
              </p>
            )}
          </div>

          {/* Details panel */}
          <AnimatePresence>
            {selectedGuide && (
              <motion.div
                key={selectedGuide.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.3 }}
                className="xl:sticky xl:top-6 xl:self-start max-h-[calc(100vh-120px)] overflow-hidden flex flex-col"
              >
                <TourGuideDetailsCard
                  guide={selectedGuide}
                  loading={detailLoading}
                  error={detailError}
                  onRetry={() => handleSelectGuide(selectedGuide)}
                  onClose={() => setSelectedGuide(null)}
                  onStatusChange={handleStatusChange}
                  onConfirm={handleConfirm}
                  onReject={handleReject}
                  onDelete={handleDelete}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
