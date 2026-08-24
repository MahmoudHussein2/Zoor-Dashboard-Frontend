// components/tour-guide/TourGuidesTable.tsx
import { useState } from "react";
import { motion } from "framer-motion";

export interface VerificationDoc {
  key: string;
  label: string;
  type: string;
  dataUri: string | null;
  isPdf: boolean;
  updatedAt?: any;
}

export interface TourGuide {
  id: string;
  name: string;
  email?: string;
  location: string;
  rating: number;
  confirmedTrips: number;
  rejectedTrips: number;
  pendingTrips: number;
  status: "Verified" | "Rejected" | "Pending";
  phone?: string;
  age?: number;
  faculty?: string;
  major?: string;
  languages?: string[];
  address?: string;
  totalIncome?: number;
  joinedSince?: string;
  graduationDate?: string;
  profileImage?: string | null;
  carAvailability?: string;
  verificationImages?: VerificationDoc[];
}

const statusConfig: Record<
  TourGuide["status"],
  { label: string; classes: string; dot: string }
> = {
  Verified: {
    label: "Verified",
    classes: "bg-emerald-50 text-emerald-600 border border-emerald-200",
    dot: "bg-emerald-500",
  },
  Rejected: {
    label: "Rejected",
    classes: "bg-red-50 text-red-500 border border-red-200",
    dot: "bg-red-500",
  },
  Pending: {
    label: "Pending",
    classes: "bg-amber-50 text-amber-600 border border-amber-200",
    dot: "bg-amber-400",
  },
};

const avatarColors = [
  "bg-gradient-to-br from-[#C58940] to-[#9A6B2F]",
  "bg-gradient-to-br from-[#F87171] to-[#DC2626]",
  "bg-gradient-to-br from-[#34D399] to-[#059669]",
  "bg-gradient-to-br from-[#60A5FA] to-[#2563EB]",
  "bg-gradient-to-br from-[#A78BFA] to-[#7C3AED]",
];

const ITEMS = 10;

// ── Avatar ──────────────────────────────────────────────────────────────────
function Avatar({ guide, idx }: { guide: TourGuide; idx: number }) {
  const [broken, setBroken] = useState(false);
  const avBg = avatarColors[idx % avatarColors.length];
  const initials = guide.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  if (guide.profileImage && !broken) {
    return (
      <img
        src={guide.profileImage}
        alt={guide.name}
        onError={() => setBroken(true)}
        className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-white ring-1 ring-[#F0EDE4]"
      />
    );
  }

  return (
    <div
      className={`w-8 h-8 rounded-full ${avBg} flex items-center justify-center flex-shrink-0`}
    >
      <span className="text-[11px] font-bold text-white">{initials}</span>
    </div>
  );
}

// ── Rating ───────────────────────────────────────────────────────────────────
function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#374151]">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="#C58940">
        <path d="M12 2l2.9 6.26 6.9.6-5.2 4.63 1.6 6.75L12 16.9l-6.2 3.34 1.6-6.75L2.2 8.86l6.9-.6z" />
      </svg>
      {value > 0 ? value.toFixed(1) : "—"}
    </span>
  );
}

// ── Skeleton ─────────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-[#F9FAFB]">
      {[170, 110, 60, 90, 90, 90, 90].map((w, i) => (
        <td key={i} className="px-5 py-3.5">
          <div className="h-3 rounded-full bg-[#F5F0E8] animate-pulse" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

// ── Empty state ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <tr>
      <td colSpan={7}>
        <div className="flex flex-col items-center justify-center py-14 gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF8F1] border border-[#F0EDE4] flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#C58940"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
            </svg>
          </div>
          <p className="text-[13px] font-semibold text-[#374151]">No tour guides yet</p>
          <p className="text-[11px] text-[#9CA3AF]">New applications will appear here</p>
        </div>
      </td>
    </tr>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────
interface Props {
  guides: TourGuide[];
  selectedGuide: TourGuide | null;
  onSelectGuide: (guide: TourGuide) => void;
  loading?: boolean;
}

export default function TourGuidesTable({ guides, selectedGuide, onSelectGuide, loading }: Props) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const filtered = guides.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      (g.email || "").toLowerCase().includes(search.toLowerCase()) ||
      g.status.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS));
  const paginated = filtered.slice((page - 1) * ITEMS, page * ITEMS);

  return (
    <div className="bg-white rounded-[18px] border border-[#ECECEC] overflow-hidden shadow-sm">
      {/* Header / Toolbar */}
      <div className="px-6 py-4 border-b border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-[15px] font-semibold text-[#111827]">Tour Guides Table</h2>
          <span className="text-[12px] text-[#9CA3AF] bg-[#F9FAFB] border border-[#F3F4F6] rounded-full px-3 py-0.5">
            {filtered.length} guides
          </span>
        </div>
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search guides..."
            className="pl-8 pr-4 py-2 text-[13px] rounded-xl border border-[#F0EDE4] bg-[#FAF8F1] focus:outline-none focus:ring-2 focus:ring-[#C58940]/20 focus:border-[#C58940] transition-all w-full sm:w-52 placeholder:text-[#C4B89A]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#F3F4F6] bg-[#FAFAFA]">
              {["Name", "Location", "Rating", "Confirmed", "Rejected", "Pending", "Status"].map(
                (col) => (
                  <th
                    key={col}
                    className="px-5 py-3 text-left text-[11px] font-semibold tracking-wider text-[#9CA3AF] uppercase whitespace-nowrap"
                  >
                    {col}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
            ) : paginated.length === 0 ? (
              <EmptyState />
            ) : (
              paginated.map((guide, idx) => {
                const st = statusConfig[guide.status];
                const isSelected = selectedGuide?.id === guide.id;
                const globalIdx = (page - 1) * ITEMS + idx;

                return (
                  <motion.tr
                    key={guide.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    onDoubleClick={() => onSelectGuide(guide)}
                    className={`border-b border-[#F9FAFB] last:border-0 cursor-pointer transition-colors ${
                      isSelected ? "bg-[#FBF5EC]" : "hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar guide={guide} idx={globalIdx} />
                        <span className="text-[13px] font-semibold text-[#111827] whitespace-nowrap">
                          {guide.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[#6B7280]">{guide.location}</td>
                    <td className="px-5 py-3.5">
                      <Rating value={guide.rating} />
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[#6B7280]">{guide.confirmedTrips}</td>
                    <td className="px-5 py-3.5 text-[13px] text-[#6B7280]">{guide.rejectedTrips}</td>
                    <td className="px-5 py-3.5 text-[13px] text-[#6B7280]">{guide.pendingTrips}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${st.classes}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && filtered.length > ITEMS && (
        <div className="flex items-center justify-between border-t border-[#F3F4F6] px-6 py-4">
          <p className="text-[12px] text-[#9CA3AF]">
            Showing {(page - 1) * ITEMS + 1}–{Math.min(page * ITEMS, filtered.length)} of{" "}
            {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-[12px] text-[#6B7280] hover:bg-[#F9FAFB] transition-colors disabled:opacity-40"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`h-8 w-8 rounded-lg text-[12px] font-medium transition-colors ${
                  page === p
                    ? "bg-[#C58940] text-white shadow-sm"
                    : "border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F9FAFB]"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-[12px] text-[#6B7280] hover:bg-[#F9FAFB] transition-colors disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
