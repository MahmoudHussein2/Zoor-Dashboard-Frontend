// components/car-rental/CarDetailCard.tsx
import type { Car } from "./carData";
import { GOVERNORATE_DISPLAY, type GovernorateValue } from "./carData";
import { useAuth } from "../../context/AuthContext";

interface Props {
  car: Car;
  onClose: () => void;
  onEdit: () => void;
  onDelete: (id: string) => void;
}

export default function CarDetailCard({
  car,
  onClose,
  onEdit,
  onDelete,
}: Props) {
  const isAvailable = car.status === "Available";
  const { isSuperAdmin } = useAuth();

  const governorateLabel =
    car.governorate
      ? GOVERNORATE_DISPLAY[car.governorate as GovernorateValue] ?? car.governorate
      : "—";

  return (
    <div className="bg-white rounded-[18px] border border-[#ECECEC] shadow-sm flex flex-col animate-slide-in overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
        <h2 className="text-[15px] font-semibold text-[#111827]">Car detail</h2>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-full border border-[#F3F4F6] hover:bg-[#F3F4F6] transition-colors text-[#9CA3AF] hover:text-[#374151]"
        >
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
            <path
              d="M1 1L13 13M13 1L1 13"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {/* Avatar + info */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="relative">
            <div className="w-[80px] h-[80px] rounded-full overflow-hidden border-2 border-[#E8C97E]/40 shadow-md bg-[#F3F4F6]">
              <img
                src={car.photos[0]}
                alt={car.brandName}
                className="w-full h-full object-cover"
              />
            </div>
            <span
              className={`absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${isAvailable ? "bg-emerald-400" : "bg-red-400"}`}
            />
          </div>

          <div>
            <h3 className="text-[17px] font-bold text-[#111827]">
              {car.brandName}
            </h3>
            <p className="text-[12px] text-[#9CA3AF] mt-0.5">
              here since {car.joinDate}
            </p>
            <p className="text-[12px] text-[#9CA3AF] mt-0.5">
              Driver : {car.driverAvailable ? "Yes" : "No"}
            </p>
          </div>

          {/* Status badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
              isAvailable
                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                : "bg-red-50 text-red-500 border-red-200"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-emerald-500" : "bg-red-500"}`}
            />
            {car.status}
          </span>
        </div>

        {/* Tab */}
        <div className="border-b border-[#F3F4F6]">
          <button className="px-4 pb-2.5 text-[13px] font-semibold text-[#C58940] border-b-2 border-[#C58940]">
            Info
          </button>
        </div>

        {/* Driver Information */}
        <div>
          <p className="text-[13px] font-bold text-[#111827] mb-3">
            Driver Information
          </p>

          {/* Driver Profile Image */}
          {car.driverProfileImage && (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-[48px] h-[48px] rounded-full overflow-hidden border border-[#E8C97E]/40 bg-[#F3F4F6] flex-shrink-0">
                <img
                  src={car.driverProfileImage}
                  alt={car.driverName ?? "Driver"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-[#111827]">
                  {car.driverName || "—"}
                </p>
                <p className="text-[11px] text-[#9CA3AF]">Driver</p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {/* Driver Name (if no profile image) */}
            {!car.driverProfileImage && (
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[#9CA3AF]">Driver Name</span>
                <span className="text-[12px] font-semibold text-[#374151]">
                  {car.driverName || "—"}
                </span>
              </div>
            )}

            {/* Governorate */}
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#9CA3AF]">Governorate</span>
              <span className="text-[12px] font-semibold text-[#374151]">
                {governorateLabel}
              </span>
            </div>

            {/* Phone Number */}
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#9CA3AF]">Phone Number</span>
              <span className="text-[12px] font-semibold text-[#374151]">
                {car.phoneNumber || "—"}
              </span>
            </div>

            {/* Driver Rating */}
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#9CA3AF]">Driver Rating</span>
              <span className="text-[12px] font-semibold text-[#374151] flex items-center gap-1">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="#C58940"
                  stroke="#C58940"
                  strokeWidth="1"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                {car.driverRating?.toFixed(1) ?? "—"}
              </span>
            </div>

            {/* Reviews */}
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#9CA3AF]">Reviews</span>
              <span className="text-[12px] font-semibold text-[#374151]">
                {car.reviews ?? "—"}
              </span>
            </div>

            {/* Trips Count */}
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#9CA3AF]">Trips Count</span>
              <span className="text-[12px] font-semibold text-[#374151]">
                {car.tripsCount ?? "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Car Information */}
        <div>
          <p className="text-[13px] font-bold text-[#111827] mb-3">
            Car Information
          </p>
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#9CA3AF]">Car Rating</span>
            <span className="text-[12px] font-semibold text-[#374151] flex items-center gap-1">
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="#C58940"
                stroke="#C58940"
                strokeWidth="1"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {car.rating?.toFixed(1) ?? "—"}
            </span>
          </div>
        </div>

        {/* Key Details */}
        <div>
          <p className="text-[13px] font-bold text-[#111827] mb-3">
            Key Details
          </p>
          <div className="space-y-2">
            {car.keyDetails.map((detail, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded flex items-center justify-center bg-[#C58940] flex-shrink-0">
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <span className="text-[13px] text-[#374151]">{detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Car Photos */}
        <div>
          <p className="text-[10px] font-bold text-[#9CA3AF] tracking-widest uppercase mb-3">
            Car Photos
          </p>
          <div className="relative rounded-[12px] overflow-hidden h-[130px] bg-[#111] group cursor-pointer">
            <img
              src={car.photos[0]}
              alt="car"
              className="w-full h-full object-cover opacity-80 group-hover:opacity-70 transition-opacity"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-black/40 rounded-full px-4 py-2 flex items-center gap-2">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
                <span className="text-white text-[12px] font-semibold">
                  Open Image
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {isSuperAdmin && (
        <div className="px-5 py-4 border-t border-[#F3F4F6] flex gap-2 bg-[#FAFAFA]">
          <button
            onClick={onEdit}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[10px] bg-[#C58940] text-white text-[13px] font-semibold hover:bg-[#B07A38] transition-all active:scale-[0.97] shadow-sm"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit
          </button>
          <button
            onClick={() => onDelete(car.id)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[10px] bg-red-500 text-white text-[13px] font-semibold hover:bg-red-600 transition-all active:scale-[0.97] shadow-sm"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
