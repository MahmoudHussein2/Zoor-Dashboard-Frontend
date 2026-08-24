import { motion } from "framer-motion";
import { useRecentBookings } from "../../hooks/useOverviewData";
import type { Booking } from "../../hooks/useOverviewData";

// ─────────────────────────────────────────────
// Status Config
// ─────────────────────────────────────────────
const STATUS_STYLES: Record<string, { dot: string; bg: string; text: string }> = {
  Available:    { dot: "#16A34A", bg: "#DCFCE7", text: "#16A34A" },
  Unavailable:  { dot: "#DC2626", bg: "#FEE2E2", text: "#DC2626" },
  Confirmed:    { dot: "#16A34A", bg: "#DCFCE7", text: "#16A34A" },
  Cancelled:    { dot: "#DC2626", bg: "#FEE2E2", text: "#DC2626" },
  Pending:      { dot: "#F59E0B", bg: "#FEF3C7", text: "#D97706" },
  Completed:    { dot: "#6366F1", bg: "#EEF2FF", text: "#4F46E5" },
};

function getStatus(status: string) {
  return STATUS_STYLES[status] ?? STATUS_STYLES["Confirmed"];
}

// ─────────────────────────────────────────────
// Avatar
// ─────────────────────────────────────────────
const AVATAR_PALETTE = [
  ["#FEF3E2", "#C58940"],
  ["#EEF2FF", "#4F46E5"],
  ["#F0FDF4", "#16A34A"],
  ["#FEF2F2", "#DC2626"],
  ["#F5F3FF", "#7C3AED"],
  ["#E0F2FE", "#0284C7"],
  ["#FFF7ED", "#EA580C"],
];

function TravelerAvatar({ name, index }: { name: string; index: number }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0] ?? "")
    .join("")
    .toUpperCase();
  const [bg, fg] = AVATAR_PALETTE[index % AVATAR_PALETTE.length];
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
      style={{ background: bg, color: fg }}
    >
      {initials}
    </div>
  );
}

// ─────────────────────────────────────────────
// Skeleton
// ─────────────────────────────────────────────
function TableSkeleton() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="w-36 h-4 rounded bg-[#F5F0E8] animate-pulse" />
        <div className="w-20 h-6 rounded-full bg-[#F5F0E8] animate-pulse" />
      </div>
      <div className="flex flex-col gap-3">
        {/* Header row */}
        <div className="flex gap-4 pb-3 border-b border-[#F5F0E8]">
          {[120, 80, 80, 80, 60, 70].map((w, i) => (
            <div key={i} className="h-3 rounded bg-[#F5F0E8] animate-pulse" style={{ width: w }} />
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-2">
            <div className="flex items-center gap-2" style={{ width: 120 }}>
              <div className="w-8 h-8 rounded-full bg-[#F5F0E8] animate-pulse flex-shrink-0" />
              <div className="w-20 h-3 rounded bg-[#F5F0E8] animate-pulse" />
            </div>
            {[80, 80, 80, 60, 70].map((w, j) => (
              <div key={j} className="h-3 rounded bg-[#F5F0E8] animate-pulse" style={{ width: w }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Empty State
// ─────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <h3 className="text-[15px] font-semibold text-[#111827] mb-1">
        Recent Bookings
      </h3>
      <div className="flex flex-col items-center justify-center h-40 gap-3">
        <div className="w-12 h-12 rounded-full bg-[#FAF8F1] flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="2" y="3" width="18" height="16" rx="2" stroke="#C58940" strokeWidth="1.8" />
            <path d="M7 8h8M7 12h5" stroke="#C58940" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-[13px] text-[#9CA3AF]">No bookings yet</p>
        <p className="text-[11px] text-[#C4B89A]">
          Trips will appear here as they are created
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Single Row
// ─────────────────────────────────────────────
function BookingRow({ booking, index }: { booking: Booking; index: number }) {
  const s = getStatus(booking.status);
  return (
    <motion.tr
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.05 * index, ease: "easeOut" }}
      whileHover={{ backgroundColor: "#FAF8F1" }}
      className="group border-b border-[#FAFAF8] last:border-0 transition-colors"
    >
      {/* Traveler */}
      <td className="py-3 pr-4">
        <div className="flex items-center gap-2.5">
          <TravelerAvatar name={booking.traveler} index={index} />
          <span className="text-[13px] font-semibold text-[#111827] truncate max-w-[120px]">
            {booking.traveler}
          </span>
        </div>
      </td>

      {/* Service / Type */}
      <td className="py-3 pr-4">
        <span className="text-[11px] font-semibold bg-[#FAEAB1] text-[#92621A] px-2.5 py-1 rounded-full">
          {booking.service}
        </span>
      </td>

      {/* Location */}
      <td className="py-3 pr-4">
        <span className="text-[13px] text-[#6B7280]">{booking.location}</span>
      </td>

      {/* Date */}
      <td className="py-3 pr-4">
        <span className="text-[12px] text-[#9CA3AF]">{booking.booked}</span>
      </td>

      {/* Price */}
      <td className="py-3 pr-4">
        <span className="text-[13px] font-semibold text-[#111827]">
          ${booking.price.toLocaleString()}
        </span>
      </td>

      {/* Status */}
      <td className="py-3">
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full"
          style={{ background: s.bg, color: s.text }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: s.dot }}
          />
          {booking.status}
        </span>
      </td>
    </motion.tr>
  );
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
export default function RecentBookings() {
  const { data: bookings, loading, error } = useRecentBookings();

  if (loading) return <TableSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-[#FEE2E2] bg-white p-6">
        <h3 className="text-[15px] font-semibold text-[#111827] mb-2">
          Recent Bookings
        </h3>
        <p className="text-[13px] text-[#DC2626]">{error}</p>
      </div>
    );
  }

  if (!bookings || bookings.length === 0) return <EmptyState />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut", delay: 0.2 }}
      className="rounded-2xl border border-[#F0EDE4] bg-white p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">
            Recent Bookings
          </h3>
          <p className="text-[12px] text-[#9CA3AF] mt-0.5">
            Latest {bookings.length} bookings from Firestore
          </p>
        </div>
        <span className="text-[10px] font-semibold bg-[#DCFCE7] text-[#16A34A] px-3 py-1 rounded-full">
          Live data
        </span>
      </div>

      {/* Table — horizontal scroll on mobile */}
      <div className="overflow-x-auto -mx-1 px-1">
        <table className="w-full min-w-[600px]" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr className="border-b border-[#F5F0E8]">
              {["Traveler", "Type", "Location", "Date", "Price", "Status"].map((h) => (
                <th
                  key={h}
                  className="pb-3 pr-4 text-left text-[10px] font-semibold uppercase tracking-[0.5px] text-[#9CA3AF]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, i) => (
              <BookingRow key={booking.id} booking={booking} index={i} />
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
