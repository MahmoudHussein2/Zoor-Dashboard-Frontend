// components/tour-guide/TourGuideDetailsCard.tsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import type { TourGuide, VerificationDoc } from "./TourGuidesTable";
import ImageViewerModal from "./ImageViewerModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";

type Tab = "overview" | "documents" | "information";

interface Props {
  guide: TourGuide;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClose: () => void;
  onStatusChange: (id: string, status: TourGuide["status"]) => void | Promise<void>;
  onConfirm: (id: string) => void | Promise<void>;
  onReject: (id: string) => void | Promise<void>;
  onDelete: (id: string) => void;
}

const statusConfig: Record<
  TourGuide["status"],
  { label: string; badgeClasses: string; dot: string; triggerClasses: string }
> = {
  Verified: {
    label: "Verified",
    badgeClasses: "bg-emerald-50 text-emerald-600 border border-emerald-200",
    dot: "bg-emerald-500",
    triggerClasses: "bg-emerald-50 border-emerald-200 text-emerald-600",
  },
  Rejected: {
    label: "Rejected",
    badgeClasses: "bg-red-50 text-red-500 border border-red-200",
    dot: "bg-red-500",
    triggerClasses: "bg-red-50 border-red-200 text-red-500",
  },
  Pending: {
    label: "Pending",
    badgeClasses: "bg-amber-50 text-amber-600 border border-amber-200",
    dot: "bg-amber-400",
    triggerClasses: "bg-amber-50 border-amber-200 text-amber-600",
  },
};

const STATUS_OPTIONS: TourGuide["status"][] = ["Verified", "Pending", "Rejected"];

const TABS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "documents", label: "Verification Documents" },
  { key: "information", label: "Information" },
];

const DOC_ORDER: { key: string; label: string }[] = [
  { key: "nationalId_front", label: "National ID (Front)" },
  { key: "nationalId_back", label: "National ID (Back)" },
  { key: "graduation_certificate", label: "Graduation Certificate" },
  { key: "diploma_certificate", label: "Tour Guide Diploma" },
];

// ── Skeleton ─────────────────────────────────────────────────────────────────
function DetailsSkeleton() {
  return (
    <div className="bg-white rounded-[18px] border border-[#ECECEC] p-6 space-y-5 animate-pulse">
      <div className="flex flex-col items-center gap-3">
        <div className="w-[76px] h-[76px] rounded-full bg-[#F5F0E8]" />
        <div className="w-32 h-4 rounded-full bg-[#F5F0E8]" />
        <div className="w-24 h-3 rounded-full bg-[#F5F0E8]" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 rounded-xl bg-[#F5F0E8]" />
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-[#F5F0E8]" />
        ))}
      </div>
    </div>
  );
}

// ── Info row ─────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: any }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FAFAFA] border border-[#F3F4F6]">
      <div className="w-8 h-8 rounded-lg bg-[#FBF5EC] flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#111827] truncate">{value ?? "—"}</p>
        <p className="text-[11px] text-[#9CA3AF]">{label}</p>
      </div>
    </div>
  );
}

const icon = (path: React.ReactNode) => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#C58940"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {path}
  </svg>
);

// ── KPI card ─────────────────────────────────────────────────────────────────
function KpiCard({
  icon,
  value,
  label,
  bg,
  border,
  color,
}: {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  bg: string;
  border: string;
  color: string;
}) {
  return (
    <div className={`p-3 rounded-[12px] ${bg} border ${border}`}>
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <p className={`text-[10px] font-semibold ${color}`}>{label}</p>
      </div>
      <p className="text-[20px] font-bold text-[#111827]">{value}</p>
    </div>
  );
}

// ── Document card ────────────────────────────────────────────────────────────
function DocumentCard({
  label,
  doc,
  onOpen,
}: {
  label: string;
  doc?: VerificationDoc;
  onOpen: () => void;
}) {
  const hasDoc = !!doc?.dataUri;

  return (
    <motion.button
      type="button"
      whileHover={hasDoc ? { y: -3 } : undefined}
      whileTap={hasDoc ? { scale: 0.98 } : undefined}
      onClick={hasDoc ? onOpen : undefined}
      disabled={!hasDoc}
      className={`relative rounded-[14px] overflow-hidden border border-[#F3F4F6] h-[130px] w-full flex flex-col items-center justify-end gap-2 transition-all ${
        hasDoc ? "cursor-pointer" : "cursor-not-allowed"
      }`}
      style={{
        background:
          hasDoc && !doc!.isPdf ? "#111827" : "linear-gradient(135deg,#2d2d2d,#1a1a1a)",
      }}
    >
      {hasDoc && !doc!.isPdf && (
        <img
          src={doc!.dataUri!}
          alt={label}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/40" />

      {!hasDoc && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeOpacity="0.4"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center gap-1 pb-3 px-2">
        <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center mb-0.5">
          {hasDoc ? (
            doc!.isPdf ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 0 1 2 2v4M9 21H5a2 2 0 0 1-2-2v-4M21 15v4a2 2 0 0 1-2 2h-4M3 9V5a2 2 0 0 1 2-2h4" />
              </svg>
            )
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          )}
        </div>
        <span className="text-white text-[11px] font-semibold text-center leading-tight">
          {hasDoc ? (doc!.isPdf ? "Open PDF" : "View Image") : "Not submitted"}
        </span>
        <span className="text-white/70 text-[9px] font-semibold uppercase tracking-wide text-center">
          {label}
        </span>
      </div>
    </motion.button>
  );
}

export default function TourGuideDetailsCard({
  guide,
  loading,
  error,
  onRetry,
  onClose,
  onStatusChange,
  onConfirm,
  onReject,
  onDelete,
}: Props) {
  const { isSuperAdmin } = useAuth();

  const [tab, setTab] = useState<Tab>("overview");
  const [currentStatus, setCurrentStatus] = useState<TourGuide["status"]>(guide.status);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [viewerDoc, setViewerDoc] = useState<{ src: string; title: string; isPdf: boolean } | null>(
    null,
  );
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // ── Sync local state when the selected guide changes ─────────────────────
  // Adjusting state during render (React's recommended pattern) instead of
  // useEffect avoids the "setState synchronously within an effect" warning
  // and skips the extra render an effect-based sync would cause.
  const [trackedGuideId, setTrackedGuideId] = useState(guide.id);
  const [trackedStatus, setTrackedStatus] = useState(guide.status);

  if (guide.id !== trackedGuideId || guide.status !== trackedStatus) {
    setTrackedGuideId(guide.id);
    setTrackedStatus(guide.status);
    setCurrentStatus(guide.status);
    setTab("overview");
  }

  if (loading) return <DetailsSkeleton />;

  if (error) {
    return (
      <div className="bg-white rounded-[18px] border border-[#FEE2E2] p-8 flex flex-col items-center gap-3 text-center">
        <div className="text-3xl">⚠️</div>
        <p className="text-[13px] font-semibold text-[#DC2626]">{error}</p>
        <button
          onClick={onRetry}
          className="text-[12px] font-semibold text-[#C58940] underline underline-offset-2"
        >
          Try again
        </button>
      </div>
    );
  }

  const st = statusConfig[currentStatus];
  const initials = guide.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  async function handleStatusSelect(status: TourGuide["status"]) {
    setDropdownOpen(false);
    if (status === currentStatus || isUpdating) return;

    const previous = currentStatus;
    setCurrentStatus(status); // optimistic UI
    setIsUpdating(true);
    try {
      await onStatusChange(guide.id, status);
    } catch (err) {
      setCurrentStatus(previous); // revert on failure
      console.log(err);
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleConfirmClick() {
    if (isUpdating) return;
    const previous = currentStatus;
    setCurrentStatus("Verified");
    setIsUpdating(true);
    try {
      await onConfirm(guide.id);
    } catch (err) {
      setCurrentStatus(previous);
      console.log(err);
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleRejectClick() {
    if (isUpdating) return;
    const previous = currentStatus;
    setCurrentStatus("Rejected");
    setIsUpdating(true);
    try {
      await onReject(guide.id);
    } catch (err) {
      setCurrentStatus(previous);
      console.log(err);
    } finally {
      setIsUpdating(false);
    }
  }

  function openDoc(key: string, label: string) {
    const doc = guide.verificationImages?.find((d) => d.key === key);
    if (!doc?.dataUri) return;
    setViewerDoc({ src: doc.dataUri, title: label, isPdf: doc.isPdf });
  }

  function handleConfirmDelete() {
    setDeleteModalOpen(false);
    onDelete(guide.id);
  }

  return (
    <>
      <div className="bg-white rounded-[18px] border border-[#ECECEC] overflow-hidden flex flex-col animate-slide-in shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
          <h2 className="text-[15px] font-semibold text-[#111827]">Tour Guide Details</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full border border-[#F3F4F6] hover:bg-[#F3F4F6] transition-colors text-[#9CA3AF] hover:text-[#374151]"
          >
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Avatar + info */}
          <div className="flex flex-col items-center text-center gap-2.5">
            <div className="relative">
              {guide.profileImage ? (
                <img
                  src={guide.profileImage}
                  alt={guide.name}
                  className="w-[76px] h-[76px] rounded-full object-cover shadow-md border-2 border-white ring-1 ring-[#F0EDE4]"
                />
              ) : (
                <div className="w-[76px] h-[76px] rounded-full bg-gradient-to-br from-[#C58940] to-[#9A6B2F] flex items-center justify-center shadow-md">
                  <span className="text-[26px] font-bold text-white">{initials}</span>
                </div>
              )}
              <span
                className={`absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${st.dot}`}
              />
            </div>
            <div>
              <h3 className="text-[17px] font-bold text-[#111827]">{guide.name}</h3>
              <p className="text-[12px] text-[#9CA3AF] mt-0.5">
                Tour guide since {guide.joinedSince ?? "—"}
              </p>
              {guide.email && <p className="text-[12px] text-[#9CA3AF] mt-0.5">{guide.email}</p>}
            </div>

            {/* Status dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                disabled={isUpdating}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-bold border transition-all disabled:opacity-60 disabled:cursor-not-allowed ${st.triggerClasses}`}
              >
                {isUpdating ? (
                  <span className="h-2.5 w-2.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                ) : (
                  <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                )}
                {isUpdating ? "Saving..." : st.label}
                <svg
                  style={{
                    transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s",
                  }}
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="absolute top-[calc(100%+6px)] left-1/2 -translate-x-1/2 z-50 w-[190px] bg-white rounded-[14px] border border-[#F3F4F6] shadow-[0_8px_30px_rgba(0,0,0,0.10)] p-2">
                  {STATUS_OPTIONS.map((option) => {
                    const cfg = statusConfig[option];
                    const isSelected = currentStatus === option;
                    return (
                      <button
                        key={option}
                        onClick={() => handleStatusSelect(option)}
                        className={`flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] transition-colors ${
                          isSelected ? cfg.badgeClasses : "hover:bg-[#F9FAFB] text-[#374151]"
                        }`}
                      >
                        <span className={`h-2 w-2 flex-shrink-0 rounded-full ${cfg.dot}`} />
                        <span className="font-semibold">{cfg.label}</span>
                        {isSelected && (
                          <svg
                            className="ml-auto flex-shrink-0"
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-[#F3F4F6] overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-3 pb-2.5 text-[12.5px] font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  tab === t.key
                    ? "text-[#C58940] border-[#C58940]"
                    : "text-[#9CA3AF] border-transparent hover:text-[#374151]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            {tab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                <div className="grid grid-cols-2 gap-2">
                  <KpiCard
                    icon={icon(<><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>)}
                    value={guide.confirmedTrips}
                    label="Confirmed Trips"
                    bg="bg-emerald-50"
                    border="border-emerald-100"
                    color="text-emerald-600"
                  />
                  <KpiCard
                    icon={icon(<><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></>)}
                    value={guide.rejectedTrips}
                    label="Rejected Trips"
                    bg="bg-red-50"
                    border="border-red-100"
                    color="text-red-500"
                  />
                  <KpiCard
                    icon={icon(<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>)}
                    value={guide.pendingTrips}
                    label="Pending Trips"
                    bg="bg-amber-50"
                    border="border-amber-100"
                    color="text-amber-600"
                  />
                  <KpiCard
                    icon={icon(<path d="M12 2l2.9 6.26 6.9.6-5.2 4.63 1.6 6.75L12 16.9l-6.2 3.34 1.6-6.75L2.2 8.86l6.9-.6z" />)}
                    value={guide.rating > 0 ? guide.rating.toFixed(1) : "—"}
                    label="Rating"
                    bg="bg-[#FBF5EC]"
                    border="border-[#F0DFC0]"
                    color="text-[#C58940]"
                  />
                </div>

                <div className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-[#F3F4F6]">
                  <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wide mb-1">
                    Verification Status
                  </p>
                  <p className="text-[13px] text-[#374151] leading-relaxed">
                    {currentStatus === "Pending" &&
                      "This application is awaiting review. Confirm to verify the guide or reject the application."}
                    {currentStatus === "Verified" &&
                      "This guide is verified and visible to travelers in the mobile app."}
                    {currentStatus === "Rejected" &&
                      "This application was rejected and the guide is not visible in the mobile app."}
                  </p>
                </div>
              </motion.div>
            )}

            {tab === "documents" && (
              <motion.div
                key="documents"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-2 gap-3"
              >
                {DOC_ORDER.map((d) => (
                  <DocumentCard
                    key={d.key}
                    label={d.label}
                    doc={guide.verificationImages?.find((v) => v.key === d.key)}
                    onOpen={() => openDoc(d.key, d.label)}
                  />
                ))}
              </motion.div>
            )}

            {tab === "information" && (
              <motion.div
                key="information"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-2.5"
              >
                <InfoRow
                  icon={icon(<><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.08 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16" /></>)}
                  label="Mobile Contact"
                  value={guide.phone}
                />
                <InfoRow
                  icon={icon(<><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></>)}
                  label="Age"
                  value={guide.age}
                />
                <InfoRow
                  icon={icon(<><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5" /></>)}
                  label="Faculty"
                  value={guide.faculty}
                />
                <InfoRow
                  icon={icon(<><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></>)}
                  label="Major"
                  value={guide.major}
                />
                <InfoRow
                  icon={icon(<><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></>)}
                  label="Languages"
                  value={guide.languages?.length ? guide.languages.join(", ") : undefined}
                />
                <InfoRow
                  icon={icon(<><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>)}
                  label="Primary Residence"
                  value={guide.address}
                />
                {guide.graduationDate && (
                  <InfoRow
                    icon={icon(<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>)}
                    label="Graduated"
                    value={guide.graduationDate}
                  />
                )}
                {guide.carAvailability && (
                  <InfoRow
                    icon={icon(<><path d="M5 17h14M5 17a2 2 0 0 1-2-2v-3l2-5h10l2 5v3a2 2 0 0 1-2 2M5 17a2 2 0 0 0 2 2h.5a2 2 0 0 0 2-2M17 17a2 2 0 0 0 2 2h.5a2 2 0 0 0 2-2" /></>)}
                    label="Car Availability"
                    value={guide.carAvailability}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action buttons */}
        {isSuperAdmin && (
          <div className="px-5 py-4 border-t border-[#F3F4F6] space-y-2 bg-[#FAFAFA]">
            <div className="flex gap-2">
              <button
                onClick={handleConfirmClick}
                disabled={currentStatus === "Verified" || isUpdating}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[10px] bg-emerald-500 text-white text-[13px] font-semibold hover:bg-emerald-600 transition-all active:scale-[0.97] shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {isUpdating ? (
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                )}
                Confirm
              </button>
              <button
                onClick={handleRejectClick}
                disabled={currentStatus === "Rejected" || isUpdating}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[10px] bg-white text-red-500 text-[13px] font-semibold border border-red-200 hover:bg-red-50 transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {isUpdating ? (
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-red-400 border-t-transparent animate-spin" />
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                )}
                Reject
              </button>
            </div>
            <button
              onClick={() => setDeleteModalOpen(true)}
              disabled={isUpdating}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[10px] bg-red-500 text-white text-[13px] font-semibold hover:bg-red-600 transition-all active:scale-[0.97] shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
              Delete Account
            </button>
          </div>
        )}
      </div>

      <ImageViewerModal
        isOpen={!!viewerDoc}
        src={viewerDoc?.src ?? null}
        title={viewerDoc?.title}
        isPdf={viewerDoc?.isPdf}
        onClose={() => setViewerDoc(null)}
      />

      <ConfirmDeleteModal
        isOpen={deleteModalOpen}
        guideName={guide.name}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
