import { useState, useMemo } from "react";

// ============================================================
// TRIP INTERFACE — New Normalized Schema
// ============================================================

export interface TripActivity {
  title: string;
  description?: string;
}

export interface TripItineraryDay {
  day_number: number;
  starting_time?: string;
  activities: TripActivity[];
}

export interface Trip {
  id: string;

  // Core Info
  title: string;
  destination: string;
  category: "Historical" | "Adventure" | "Luxury" | "Cultural" | "Beach" | "Safari";

  // Duration
  days: number;
  nights: number;

  // Dates
  start_date: string;
  end_date: string;

  // Group & Pricing
  group_size: number;
  price: number;

  // Images
  main_image: string;
  detail_images?: string[];

  // Descriptions
  short_description?: string;
  full_description?: string;

  // Lists
  inclusions?: string[];
  exclusions?: string[];

  // Itinerary
  itinerary?: TripItineraryDay[];

  // Status
  available?: boolean;
  rating?: number;
  reviews?: number;

  // Optional
  url?: string;
}

// ============================================================
// HELPERS
// ============================================================

const CATEGORY_STYLES: Record<string, string> = {
  Historical: "bg-amber-50 text-amber-700 border-amber-200",
  Adventure:  "bg-green-50 text-green-700 border-green-200",
  Luxury:     "bg-purple-50 text-purple-700 border-purple-200",
  Cultural:   "bg-blue-50 text-blue-700 border-blue-200",
  Beach:      "bg-cyan-50 text-cyan-700 border-cyan-200",
  Safari:     "bg-orange-50 text-orange-700 border-orange-200",
};

const SORT_OPTIONS = [
  { value: "title",  label: "Name" },
  { value: "price",  label: "Price" },
  { value: "days",   label: "Duration" },
  { value: "group_size", label: "Group Size" },
];

// ============================================================
// PROPS
// ============================================================

interface Props {
  trips: Trip[];
  selectedTrip: Trip | null;
  onSelectTrip: (trip: Trip) => void;
}

// ============================================================
// COMPONENT
// ============================================================

export default function TripsTable({ trips, selectedTrip, onSelectTrip }: Props) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const PER_PAGE = 8;

  // ---- Filter + Sort ----
  const filtered = useMemo(() => {
    let result = [...trips];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.destination?.toLowerCase().includes(q) ||
          t.category?.toLowerCase().includes(q),
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter((t) => t.category === categoryFilter);
    }

    if (availabilityFilter !== "All") {
      result = result.filter((t) =>
        availabilityFilter === "Active" ? t.available !== false : t.available === false,
      );
    }

    result.sort((a, b) => {
      let aVal: any = a[sortBy as keyof Trip];
      let bVal: any = b[sortBy as keyof Trip];
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [trips, search, categoryFilter, availabilityFilter, sortBy, sortDir]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const categories = ["All", ...Array.from(new Set(trips.map((t) => t.category)))];

  function toggleSort(field: string) {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("asc");
    }
    setCurrentPage(1);
  }

  function SortIcon({ field }: { field: string }) {
    if (sortBy !== field) return <span className="text-[#D1D5DB] ml-1">↕</span>;
    return <span className="text-[#C58940] ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>;
  }

  return (
    <div className="rounded-[18px] border border-[#ECECEC] bg-white shadow-sm">
      {/* ── HEADER ── */}
      <div className="border-b border-[#F1F1F1] px-6 pt-6 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111827]">Current Trips</h2>
            <p className="mt-0.5 text-[12px] text-[#9CA3AF]">
              {filtered.length} trip{filtered.length !== 1 ? "s" : ""} found
            </p>
          </div>

          {/* Search */}
          <div className="relative min-w-[220px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-sm">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search trips, destinations…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="h-[38px] w-full rounded-[10px] border border-[#E5E7EB] pl-9 pr-4 text-[13px] text-[#374151] outline-none focus:border-[#C58940]"
            />
          </div>
        </div>

        {/* Filters row */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {/* Category pills */}
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setCategoryFilter(cat); setCurrentPage(1); }}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  categoryFilter === cat
                    ? "border-[#C58940] bg-[#C58940] text-white"
                    : "border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#C58940] hover:text-[#C58940]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Availability filter */}
            <select
              value={availabilityFilter}
              onChange={(e) => { setAvailabilityFilter(e.target.value); setCurrentPage(1); }}
              className="h-[34px] rounded-[8px] border border-[#E5E7EB] bg-white px-3 text-[12px] text-[#374151] outline-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
              className="h-[34px] rounded-[8px] border border-[#E5E7EB] bg-white px-3 text-[12px] text-[#374151] outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{`Sort: ${o.label}`}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ── TABLE ── */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#F1F1F1] bg-[#FAFAFA]">
              {[
                { label: "Trip",        field: "title",      w: "w-[260px]" },
                { label: "Destination", field: "destination",w: "" },
                { label: "Category",    field: "category",   w: "" },
                { label: "Duration",    field: "days",       w: "" },
                { label: "Group Size",  field: "group_size", w: "" },
                { label: "Price",       field: "price",      w: "" },
                { label: "Status",      field: "",           w: "" },
                { label: "Actions",     field: "",           w: "w-[80px]" },
              ].map(({ label, field, w }) => (
                <th
                  key={label}
                  onClick={() => field && toggleSort(field)}
                  className={`px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#9CA3AF] ${w} ${field ? "cursor-pointer select-none hover:text-[#C58940]" : ""}`}
                >
                  {label}
                  {field && <SortIcon field={field} />}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginated.length === 0 ? (
              /* ── EMPTY STATE ── */
              <tr>
                <td colSpan={8}>
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F9F7F3] text-3xl">
                      🗺️
                    </div>
                    <h3 className="text-[15px] font-semibold text-[#374151]">No trips found</h3>
                    <p className="mt-1 text-[13px] text-[#9CA3AF]">
                      {search
                        ? `No results for "${search}". Try a different search.`
                        : "No trips match the current filters."}
                    </p>
                    {(search || categoryFilter !== "All") && (
                      <button
                        onClick={() => { setSearch(""); setCategoryFilter("All"); }}
                        className="mt-4 rounded-[8px] bg-[#C58940] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#B07A38]"
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginated.map((trip) => {
                const isSelected = selectedTrip?.id === trip.id;
                const catStyle = CATEGORY_STYLES[trip.category] ?? "bg-gray-50 text-gray-600 border-gray-200";
                const isActive = trip.available !== false;

                return (
                  <tr
                    key={trip.id}
                    onDoubleClick={() => onSelectTrip(trip)}
                    className={`group cursor-pointer border-b border-[#F8F8F8] transition-all duration-150 ${
                      isSelected
                        ? "bg-[#FBF5EC] shadow-[inset_3px_0_0_#C58940]"
                        : "hover:bg-[#FDFAF6]"
                    }`}
                  >
                    {/* Trip Image + Title */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-[52px] w-[72px] shrink-0 overflow-hidden rounded-[10px]">
                          {trip.main_image ? (
                            <img
                              src={trip.main_image}
                              alt={trip.title}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#F3F4F6] text-xl">
                              🏜️
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold leading-tight text-[#111827] line-clamp-1">
                            {trip.title}
                          </p>
                          {trip.short_description && (
                            <p className="mt-0.5 text-[11px] text-[#9CA3AF] line-clamp-1">
                              {trip.short_description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Destination */}
                    <td className="px-4 py-4">
                      <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                        📍 <span className="text-[#374151] font-medium">{trip.destination}</span>
                      </span>
                    </td>

                    {/* Category Badge */}
                    <td className="px-4 py-4">
                      <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${catStyle}`}>
                        {trip.category}
                      </span>
                    </td>

                    {/* Duration */}
                    <td className="px-4 py-4">
                      <div className="text-[13px] font-medium text-[#374151]">
                        {trip.days}D / {trip.nights}N
                      </div>
                      <div className="text-[11px] text-[#9CA3AF]">
                        {trip.days} Days
                      </div>
                    </td>

                    {/* Group Size */}
                    <td className="px-4 py-4">
                      <span className="flex items-center gap-1 text-[13px] text-[#374151]">
                        👤 <span className="font-medium">{trip.group_size}</span>
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-4 py-4">
                      <span className="text-[14px] font-bold text-[#111827]">
                        ${trip.price.toLocaleString()}
                      </span>
                    </td>

                    {/* Availability Badge */}
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isActive
                            ? "bg-[#DCFCE7] text-[#16A34A]"
                            : "bg-[#FEE2E2] text-[#DC2626]"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-[#16A34A]" : "bg-[#DC2626]"}`} />
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-4">
                      <button
                        onClick={() => onSelectTrip(trip)}
                        className="rounded-[8px] border border-[#E5E7EB] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#374151] shadow-sm transition hover:border-[#C58940] hover:text-[#C58940]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── PAGINATION ── */}
      {filtered.length > PER_PAGE && (
        <div className="flex items-center justify-between border-t border-[#F1F1F1] px-6 py-4">
          <p className="text-[12px] text-[#9CA3AF]">
            Showing {(currentPage - 1) * PER_PAGE + 1}–
            {Math.min(currentPage * PER_PAGE, filtered.length)} of {filtered.length} trips
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="rounded-[8px] border border-[#E5E7EB] px-3 py-1.5 text-[12px] text-[#6B7280] disabled:opacity-40 hover:border-[#C58940] hover:text-[#C58940]"
            >
              ← Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
              .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`ellipsis-${i}`} className="px-1 text-[12px] text-[#9CA3AF]">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p as number)}
                    className={`h-8 w-8 rounded-[8px] text-[12px] font-medium transition ${
                      currentPage === p
                        ? "bg-[#C58940] text-white shadow-sm"
                        : "border border-[#E5E7EB] text-[#6B7280] hover:border-[#C58940] hover:text-[#C58940]"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="rounded-[8px] border border-[#E5E7EB] px-3 py-1.5 text-[12px] text-[#6B7280] disabled:opacity-40 hover:border-[#C58940] hover:text-[#C58940]"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
