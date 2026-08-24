import { useState } from "react";
import { createPortal } from "react-dom";
import type { Trip, TripItineraryDay, TripActivity } from "./TripsTable";
import { useAuth } from "../../context/AuthContext";

interface Props {
  trip: Trip;
  onClose: () => void;
  onDelete: (id: string) => void;
  onSave: (trip: Trip) => void | Promise<void>;
  mode?: "add" | "edit";
}

const CATEGORY_OPTIONS = ["Historical","Adventure","Luxury","Cultural","Beach","Safari"];
const DESTINATION_OPTIONS = ["Cairo, Egypt","Luxor, Egypt","Aswan, Egypt","Alexandria, Egypt","Hurghada, Egypt","Sharm El-Sheikh, Egypt","Siwa, Egypt"];
const TIME_OPTIONS = ["6 AM","7 AM","8 AM","9 AM","10 AM","12 PM","2 PM","4 PM","6 PM","8 PM"];

// ── shared classes ──
const LBL = "block mb-2 text-[11px] font-bold uppercase tracking-[1.5px] text-[#6B7280]";
const INP = "h-[52px] w-full rounded-[12px] border border-[#D9C4AA] bg-white px-4 text-[14px] text-[#2B2B2B] outline-none shadow-sm focus:border-[#C58940] transition";
const INP_ERROR = "border-red-400 focus:border-red-500";

// ── Section wrapper with title ──
function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[20px] border border-[#EBE7DF] bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-5 pb-4 border-b border-[#F1EDE6]">
        <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#C58940]/10 text-sm">{icon}</span>
        <h3 className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#5C4B3B]">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function buildInitialItinerary(days: number, existing: TripItineraryDay[]): TripItineraryDay[] {
  return Array.from({ length: days }, (_, i) => {
    const found = existing.find((d) => d.day_number === i + 1);
    return found ?? { day_number: i + 1, starting_time: "8 AM", activities: [{ title: "", description: "" }] };
  });
}

// ── Client-side validation before we ever hit the API ──
// Mirrors the backend Joi schema's required fields so the person gets
// immediate, specific feedback instead of a silent failure.
function validateTrip(t: {
  title: string;
  destination: string;
  category: string;
  days: number;
  nights: number;
  start_date: string;
  end_date: string;
  group_size: number;
  price: number;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!t.title.trim()) errors.title = "Trip title is required.";
  if (!t.destination.trim()) errors.destination = "Destination is required.";
  if (!t.category.trim()) errors.category = "Category is required.";
  if (!t.days || t.days < 1) errors.days = "Days must be at least 1.";
  if (t.nights === undefined || t.nights === null || t.nights < 0) errors.nights = "Nights can't be negative.";
  if (!t.start_date) errors.start_date = "Start date is required.";
  if (!t.end_date) errors.end_date = "End date is required.";
  if (t.start_date && t.end_date && t.end_date < t.start_date) {
    errors.end_date = "End date can't be before the start date.";
  }
  if (!t.group_size || t.group_size < 1) errors.group_size = "Group size must be at least 1.";
  if (t.price === undefined || t.price === null || t.price < 0) errors.price = "Price can't be negative.";

  return errors;
}

export default function TripDetailsCard({ trip, onClose, onDelete, onSave, mode = "edit" }: Props) {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const [isEditing, setIsEditing] = useState(mode === "add");

  const [editedTrip, setEditedTrip] = useState({
    id: trip.id,
    title: trip.title ?? "",
    destination: trip.destination ?? "Cairo, Egypt",
    category: trip.category ?? "Historical",
    days: trip.days ?? 1,
    nights: trip.nights ?? 0,
    start_date: trip.start_date ?? "",
    end_date: trip.end_date ?? "",
    group_size: trip.group_size ?? 10,
    price: trip.price ?? 0,
    main_image: trip.main_image ?? "",
    detail_images: trip.detail_images ?? [],
    short_description: trip.short_description ?? "",
    full_description: trip.full_description ?? "",
    inclusions: trip.inclusions ?? [],
    exclusions: trip.exclusions ?? [],
    itinerary: buildInitialItinerary(trip.days ?? 1, trip.itinerary ?? []),
    available: trip.available ?? true,
    url: trip.url ?? "",
  });

  const [newDetailImageUrl, setNewDetailImageUrl] = useState("");
  const [newInclusion, setNewInclusion] = useState("");
  const [newExclusion, setNewExclusion] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function setField<K extends keyof typeof editedTrip>(key: K, value: (typeof editedTrip)[K]) {
    setEditedTrip((prev) => ({ ...prev, [key]: value }));
    // Clear the error for this field as soon as the person edits it.
    setFieldErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  }

  function handleDaysChange(newDays: number) {
    const safeVal = Math.max(1, newDays);
    setField("days", safeVal);
    setField("itinerary", buildInitialItinerary(safeVal, editedTrip.itinerary));
  }

  function handleAddDetailImage() {
    const url = newDetailImageUrl.trim();
    if (!url) return;
    setField("detail_images", [...editedTrip.detail_images, url]);
    setNewDetailImageUrl("");
  }

  function handleRemoveDetailImage(index: number) {
    setField("detail_images", editedTrip.detail_images.filter((_, i) => i !== index));
  }

  function handleAddInclusion() {
    if (!newInclusion.trim()) return;
    setField("inclusions", [...editedTrip.inclusions, newInclusion.trim()]);
    setNewInclusion("");
  }

  function handleRemoveInclusion(index: number) {
    setField("inclusions", editedTrip.inclusions.filter((_, i) => i !== index));
  }

  function handleAddExclusion() {
    if (!newExclusion.trim()) return;
    setField("exclusions", [...editedTrip.exclusions, newExclusion.trim()]);
    setNewExclusion("");
  }

  function handleRemoveExclusion(index: number) {
    setField("exclusions", editedTrip.exclusions.filter((_, i) => i !== index));
  }

  function updateDayField(dayIndex: number, field: "starting_time", value: string) {
    const updated = [...editedTrip.itinerary];
    updated[dayIndex] = { ...updated[dayIndex], [field]: value };
    setField("itinerary", updated);
  }

  function updateActivity(dayIndex: number, actIndex: number, field: keyof TripActivity, value: string) {
    const updated = [...editedTrip.itinerary];
    const activities = [...updated[dayIndex].activities];
    activities[actIndex] = { ...activities[actIndex], [field]: value };
    updated[dayIndex] = { ...updated[dayIndex], activities };
    setField("itinerary", updated);
  }

  function addActivity(dayIndex: number) {
    const updated = [...editedTrip.itinerary];
    updated[dayIndex] = { ...updated[dayIndex], activities: [...updated[dayIndex].activities, { title: "", description: "" }] };
    setField("itinerary", updated);
  }

  function removeActivity(dayIndex: number, actIndex: number) {
    const updated = [...editedTrip.itinerary];
    updated[dayIndex] = { ...updated[dayIndex], activities: updated[dayIndex].activities.filter((_, i) => i !== actIndex) };
    setField("itinerary", updated);
  }

  async function handleSave() {
    setSaveError(null);

    // 1) Client-side validation — catches empty required fields
    //    (like the dates) before ever calling the API.
    const errors = validateTrip(editedTrip);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSaveError("Please fix the highlighted fields before saving.");
      return;
    }
    setFieldErrors({});

    const payload: Trip = {
      id: editedTrip.id,
      title: editedTrip.title,
      destination: editedTrip.destination,
      category: editedTrip.category as Trip["category"],
      days: editedTrip.days,
      nights: editedTrip.nights,
      start_date: editedTrip.start_date,
      end_date: editedTrip.end_date,
      group_size: editedTrip.group_size,
      price: editedTrip.price,
      main_image: editedTrip.main_image,
      detail_images: editedTrip.detail_images,
      short_description: editedTrip.short_description,
      full_description: editedTrip.full_description,
      inclusions: editedTrip.inclusions,
      exclusions: editedTrip.exclusions,
      itinerary: editedTrip.itinerary.map((day) => ({
        day_number: day.day_number,
        starting_time: day.starting_time ?? "8 AM",
        activities: day.activities.filter((a) => a.title.trim() !== ""),
      })),
      available: editedTrip.available,
      url: editedTrip.url,
    };

    // 2) Actually save — show a spinner and surface any server error
    //    instead of failing silently in the console.
    setIsSaving(true);
    try {
      await onSave(payload);
      setIsEditing(false);
    } catch (err: any) {
      setSaveError(err?.message || "Something went wrong while saving. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      {/* ══════════════ SIDE PANEL ══════════════ */}
      {mode !== "add" && (
        <div className="overflow-hidden rounded-[18px] border border-[#ECECEC] bg-white shadow-sm">
          <div className="flex items-start justify-between p-5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase ${trip.available !== false ? "bg-[#DCFCE7] text-[#16A34A]" : "bg-[#FEE2E2] text-[#DC2626]"}`}>
                  {trip.available !== false ? "Active" : "Inactive"}
                </span>
                <span className="rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1 text-[11px] font-semibold text-[#6B7280]">{trip.category}</span>
              </div>
              <h2 className="mt-3 text-[22px] font-bold leading-tight text-[#111827] line-clamp-2">{trip.title}</h2>
              <p className="mt-1 text-[13px] text-[#6B7280]">📍 {trip.destination}</p>
            </div>
            <button onClick={onClose} className="ml-3 shrink-0 text-[18px] text-[#6B7280] transition hover:text-[#111827]">✕</button>
          </div>

          {trip.main_image && <img src={trip.main_image} alt={trip.title} className="h-[180px] w-full object-cover" />}

          <div className="border-b border-[#ECECEC] px-6 py-4 text-center">
            <h3 className="relative inline-block text-[14px] font-semibold text-[#C58940]">
              Overview
              <span className="absolute bottom-[-17px] left-1/2 h-[2px] w-12 -translate-x-1/2 bg-[#C58940]" />
            </h3>
          </div>

          <div className="space-y-5 p-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[12px] bg-[#F9F7F3] p-4">
                <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Duration</p>
                <h4 className="mt-2 text-[18px] font-bold text-[#111827]">{trip.days}D / {trip.nights}N</h4>
              </div>
              <div className="rounded-[12px] bg-[#F9F7F3] p-4">
                <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Group Size</p>
                <h4 className="mt-2 text-[18px] font-bold text-[#111827]">👤 {trip.group_size}</h4>
              </div>
              <div className="rounded-[12px] bg-[#F9F7F3] p-4">
                <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Price</p>
                <h4 className="mt-2 text-[18px] font-bold text-[#C58940]">${trip.price?.toLocaleString()}</h4>
              </div>
              <div className="rounded-[12px] bg-[#F9F7F3] p-4">
                <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Activities</p>
                <h4 className="mt-2 text-[18px] font-bold text-[#111827]">{trip.itinerary?.reduce((sum, d) => sum + (d.activities?.length ?? 0), 0) ?? 0}</h4>
              </div>
            </div>
            {trip.short_description && <p className="text-[13px] leading-7 text-[#6B7280]">{trip.short_description}</p>}
            {(trip.detail_images?.length ?? 0) > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {trip.detail_images!.map((img, i) => <img key={i} src={img} alt="Trip" className="h-[70px] w-full rounded-[10px] object-cover" />)}
              </div>
            )}
            {trip.start_date && (
              <div className="rounded-[12px] border border-[#ECECEC] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#9CA3AF]">Dates</p>
                <p className="mt-1 text-[13px] font-medium text-[#374151]">{trip.start_date} → {trip.end_date}</p>
              </div>
            )}
          </div>

          {isSuperAdmin && (
            <div className="grid grid-cols-2 gap-3 border-t border-[#F3F4F6] p-5">
              <button onClick={() => setIsEditing(true)} className="h-[44px] rounded-[10px] bg-[#C58940] text-[13px] font-semibold text-white transition hover:bg-[#B07A38]">Edit</button>
              <button onClick={() => onDelete(trip.id)} className="h-[44px] rounded-[10px] bg-[#EF4444] text-[13px] font-semibold text-white transition hover:bg-[#DC2626]">Delete</button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ EDIT / ADD MODAL ══════════════ */}
      {isEditing &&
        createPortal(
          <div className="fixed inset-0 z-[99999] overflow-y-auto bg-black/50 backdrop-blur-sm px-4 py-8">
            <div className="mx-auto w-full max-w-[1200px] rounded-[28px] bg-[#F5F2EC] p-8 shadow-2xl">

              {/* ── Modal Header ── */}
              <div className="flex items-start justify-between mb-8">
                <button
                  onClick={() => { setIsEditing(false); if (mode === "add") onClose(); }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C58940] text-[#C58940] transition hover:bg-[#C58940]/10"
                >
                  ✕
                </button>
                <div className="text-center">
                  <h2 className="text-[32px] font-bold text-[#2B2B2B] tracking-tight">
                    {mode === "add" ? "Add New Trip" : "Edit Trip"}
                  </h2>
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-[2px] text-[#9CA3AF]">
                    {mode === "add" ? "Fill in all trip details" : "Update trip information"}
                  </p>
                </div>
                <div className="w-10" />
              </div>

              {/* ── Save error banner ── */}
              {saveError && (
                <div className="mb-5 flex items-start gap-3 rounded-[14px] border border-red-200 bg-red-50 px-5 py-4">
                  <span className="text-[18px]">⚠️</span>
                  <div>
                    <p className="text-[13px] font-semibold text-red-700">{saveError}</p>
                    <p className="text-[12px] text-red-500 mt-0.5">
                      Required fields are marked below in red.
                    </p>
                  </div>
                </div>
              )}

              {/* ══ SECTIONS ══ */}
              <div className="space-y-5">

                {/* ── 1) BASIC INFO ── */}
                <Section title="Basic Information" icon="✈️">
                  {/* Title */}
                  <div className="mb-5">
                    <label className={LBL}>Trip Title</label>
                    <input
                      type="text"
                      placeholder="e.g., 4 Days Cairo & Luxor Holiday"
                      value={editedTrip.title}
                      onChange={(e) => setField("title", e.target.value)}
                      className={`${INP} ${fieldErrors.title ? INP_ERROR : ""}`}
                    />
                    {fieldErrors.title && <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.title}</p>}
                  </div>

                  {/* Destination / Days / Nights */}
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
                    <div>
                      <label className={LBL}>Destination</label>
                      <select value={editedTrip.destination} onChange={(e) => setField("destination", e.target.value)} className={INP}>
                        {DESTINATION_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={LBL}>Days</label>
                      <input type="number" min={1} value={editedTrip.days} onChange={(e) => handleDaysChange(Number(e.target.value))} className={`${INP} ${fieldErrors.days ? INP_ERROR : ""}`} />
                      {fieldErrors.days && <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.days}</p>}
                    </div>
                    <div>
                      <label className={LBL}>Nights</label>
                      <input type="number" min={0} value={editedTrip.nights} onChange={(e) => setField("nights", Number(e.target.value))} className={`${INP} ${fieldErrors.nights ? INP_ERROR : ""}`} />
                      {fieldErrors.nights && <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.nights}</p>}
                    </div>
                  </div>

                  {/* Price / Category / Group Size */}
                  <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
                    <div>
                      <label className={LBL}>Price (USD)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[14px] text-[#9CA3AF]">$</span>
                        <input type="number" min={0} value={editedTrip.price} onChange={(e) => setField("price", Number(e.target.value))} className={`${INP} pl-8 ${fieldErrors.price ? INP_ERROR : ""}`} />
                      </div>
                      {fieldErrors.price && <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.price}</p>}
                    </div>
                    <div>
                      <label className={LBL}>Category</label>
                      <select value={editedTrip.category} onChange={(e) => setField("category", e.target.value as Trip["category"])} className={INP}>
                        {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={LBL}>Group Size</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9CA3AF]">👤</span>
                        <input type="number" min={1} value={editedTrip.group_size} onChange={(e) => setField("group_size", Number(e.target.value))} className={`${INP} pl-10 ${fieldErrors.group_size ? INP_ERROR : ""}`} />
                      </div>
                      {fieldErrors.group_size && <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.group_size}</p>}
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                    <div>
                      <label className={LBL}>Start Date <span className="text-red-500 normal-case">*required</span></label>
                      <input type="date" value={editedTrip.start_date} onChange={(e) => setField("start_date", e.target.value)} className={`${INP} text-[#6B7280] ${fieldErrors.start_date ? INP_ERROR : ""}`} />
                      {fieldErrors.start_date && <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.start_date}</p>}
                    </div>
                    <div>
                      <label className={LBL}>End Date <span className="text-red-500 normal-case">*required</span></label>
                      <input type="date" value={editedTrip.end_date} onChange={(e) => setField("end_date", e.target.value)} className={`${INP} text-[#6B7280] ${fieldErrors.end_date ? INP_ERROR : ""}`} />
                      {fieldErrors.end_date && <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.end_date}</p>}
                    </div>
                  </div>
                </Section>

                {/* ── 2) IMAGES ── */}
                <Section title="Trip Images" icon="📷">
                  {/* Main Image */}
                  <div className="mb-5">
                    <label className={LBL}>Main Image URL</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">📷</span>
                      <input
                        type="text"
                        placeholder="https://example.com/main-image.jpg"
                        value={editedTrip.main_image}
                        onChange={(e) => setField("main_image", e.target.value)}
                        className={`${INP} pl-11`}
                      />
                    </div>
                    {editedTrip.main_image && (
                      <div className="mt-3 relative h-[200px] w-full overflow-hidden rounded-[14px]">
                        <img src={editedTrip.main_image} alt="Main preview" className="h-full w-full object-cover" />
                        <span className="absolute top-2 left-2 rounded-md border border-[#D9C4AA] bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[#2B2B2B]">
                          Main Image
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Detail Images */}
                  <div>
                    <label className={LBL}>Detail Images</label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🖼️</span>
                        <input
                          type="text"
                          placeholder="https://example.com/image.jpg"
                          value={newDetailImageUrl}
                          onChange={(e) => setNewDetailImageUrl(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddDetailImage()}
                          className={`${INP} pl-11`}
                        />
                      </div>
                      <button type="button" onClick={handleAddDetailImage} className="h-[52px] rounded-[12px] bg-[#C58940] px-6 text-[14px] font-semibold text-white transition hover:bg-[#B07A38]">
                        Add
                      </button>
                    </div>
                    {editedTrip.detail_images.length > 0 && (
                      <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                        {editedTrip.detail_images.map((img, i) => (
                          <div key={i} className="group relative h-[80px] overflow-hidden rounded-[10px]">
                            <img src={img} alt="" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveDetailImage(i)}
                              className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100 text-white text-sm font-bold"
                            >✕</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Section>

                {/* ── 3) DESCRIPTIONS ── */}
                <Section title="Descriptions" icon="📝">
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                    <div>
                      <label className={LBL}>Short Description</label>
                      <textarea
                        value={editedTrip.short_description}
                        onChange={(e) => setField("short_description", e.target.value)}
                        placeholder="Brief summary shown in cards and listings…"
                        className="h-[130px] w-full rounded-[12px] border border-[#D9C4AA] bg-white p-4 text-[14px] text-[#2B2B2B] outline-none shadow-sm focus:border-[#C58940] resize-none transition"
                      />
                    </div>
                    <div>
                      <label className={LBL}>Full Description</label>
                      <textarea
                        value={editedTrip.full_description}
                        onChange={(e) => setField("full_description", e.target.value)}
                        placeholder="Detailed trip description shown on the trip page…"
                        className="h-[130px] w-full rounded-[12px] border border-[#D9C4AA] bg-white p-4 text-[14px] text-[#2B2B2B] outline-none shadow-sm focus:border-[#C58940] resize-none transition"
                      />
                    </div>
                  </div>
                </Section>

                {/* ── 4) INCLUSIONS / EXCLUSIONS ── */}
                <Section title="Inclusions & Exclusions" icon="📋">
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                    {/* Inclusions */}
                    <div className="rounded-[14px] border border-[#D4EDDA] bg-[#F0FDF4] p-4">
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-[1.5px] text-[#16A34A]">✅ Inclusions</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add inclusion…"
                          value={newInclusion}
                          onChange={(e) => setNewInclusion(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddInclusion()}
                          className="h-[44px] flex-1 rounded-[10px] border border-[#BBF7D0] bg-white px-4 text-[13px] outline-none focus:border-[#16A34A] transition"
                        />
                        <button type="button" onClick={handleAddInclusion} className="flex h-[44px] w-[44px] items-center justify-center rounded-[10px] bg-[#16A34A] text-white font-bold text-lg hover:bg-[#15803D] transition">+</button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {editedTrip.inclusions.map((item, i) => (
                          <span key={i} className="flex items-center gap-1.5 rounded-full bg-white border border-[#BBF7D0] px-3 py-1 text-[12px] text-[#15803D] font-medium shadow-sm">
                            {item}
                            <button type="button" onClick={() => handleRemoveInclusion(i)} className="text-[#86EFAC] hover:text-red-500 font-bold text-[10px]">✕</button>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Exclusions */}
                    <div className="rounded-[14px] border border-[#FECACA] bg-[#FFF5F5] p-4">
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-[1.5px] text-[#DC2626]">❌ Exclusions</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add exclusion…"
                          value={newExclusion}
                          onChange={(e) => setNewExclusion(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddExclusion()}
                          className="h-[44px] flex-1 rounded-[10px] border border-[#FECACA] bg-white px-4 text-[13px] outline-none focus:border-[#DC2626] transition"
                        />
                        <button type="button" onClick={handleAddExclusion} className="flex h-[44px] w-[44px] items-center justify-center rounded-[10px] bg-[#DC2626] text-white font-bold text-lg hover:bg-[#B91C1C] transition">+</button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {editedTrip.exclusions.map((item, i) => (
                          <span key={i} className="flex items-center gap-1.5 rounded-full bg-white border border-[#FECACA] px-3 py-1 text-[12px] text-[#DC2626] font-medium shadow-sm">
                            {item}
                            <button type="button" onClick={() => handleRemoveExclusion(i)} className="text-[#FCA5A5] hover:text-red-700 font-bold text-[10px]">✕</button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Section>

                {/* ── 5) ITINERARY ── */}
                <Section title="Itinerary" icon="🗓️">
                  <div className="space-y-4">
                    {editedTrip.itinerary.map((day, dayIndex) => (
                      <div key={day.day_number} className="rounded-[14px] border border-[#EBE7DF] bg-[#FDFBF7] p-4 space-y-4">
                        {/* Day Header */}
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C58940] text-[11px] font-bold text-white">{day.day_number}</span>
                            <h4 className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#5C4B3B]">Day {day.day_number} Activities</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] uppercase tracking-wider text-[#9CA3AF] font-semibold">Starting Time</span>
                            <select
                              value={day.starting_time ?? "8 AM"}
                              onChange={(e) => updateDayField(dayIndex, "starting_time", e.target.value)}
                              className="h-[36px] rounded-[8px] border border-[#D9C4AA] bg-white px-3 text-[12px] font-medium outline-none text-[#2B2B2B] focus:border-[#C58940]"
                            >
                              {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        </div>

                        {/* Activity Cards */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {day.activities.map((activity, actIndex) => (
                            <div key={actIndex} className="relative rounded-[12px] border border-[#D9C4AA] bg-white p-3.5 shadow-sm">
                              <button type="button" onClick={() => removeActivity(dayIndex, actIndex)} className="absolute top-2.5 right-2.5 h-5 w-5 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-500 text-[10px] transition">✕</button>
                              <input
                                type="text"
                                placeholder="Activity title (e.g. Tour to Pyramids)"
                                value={activity.title}
                                onChange={(e) => updateActivity(dayIndex, actIndex, "title", e.target.value)}
                                className="mb-2 w-[90%] text-[13px] font-bold text-[#2B2B2B] outline-none placeholder:font-normal placeholder:text-[#9CA3AF]"
                              />
                              <input
                                type="text"
                                placeholder="Short description…"
                                value={activity.description ?? ""}
                                onChange={(e) => updateActivity(dayIndex, actIndex, "description", e.target.value)}
                                className="w-full text-[12px] text-[#6B7280] outline-none bg-transparent placeholder:text-[#C4C4C4]"
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addActivity(dayIndex)}
                            className="flex h-[80px] items-center justify-center rounded-[12px] border-2 border-dashed border-[#D9C4AA] bg-white text-[13px] font-semibold text-[#C58940] transition hover:border-[#C58940] hover:bg-[#FBF5EC]"
                          >
                            + Add Activity
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>

                {/* ── 6) AVAILABILITY ── */}
                <div className="flex items-center justify-between rounded-[16px] border border-[#EBE7DF] bg-white px-6 py-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#C58940]/10 text-lg">🌐</span>
                    <div>
                      <p className="text-[13px] font-semibold text-[#2B2B2B]">Trip Availability</p>
                      <p className="text-[12px] text-[#9CA3AF]">Toggle to show or hide this trip publicly</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setField("available", !editedTrip.available)}
                    className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${editedTrip.available ? "bg-[#C58940]" : "bg-[#D1D5DB]"}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${editedTrip.available ? "translate-x-5" : "translate-x-0"}`} />
                  </button>
                </div>

              </div>{/* end sections */}

              {/* ── SAVE BUTTON ── */}
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="mt-6 flex h-[56px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#C58940] text-[15px] font-semibold text-white shadow-md transition hover:bg-[#B07A38] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>{mode === "add" ? "Creating..." : "Saving..."}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === "add" ? "Create Trip" : "Save Changes"}</span>
                    <span className="text-sm">✓</span>
                  </>
                )}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}