// components/car-rental/CarModal.tsx
import { useState, useEffect } from "react";
import type { Car } from "./carData";
import { GOVERNORATE_OPTIONS, type GovernorateValue } from "./carData";

interface Props {
  isOpen: boolean;
  mode: "add" | "edit";
  car?: Car | null;
  onClose: () => void;
  onSave: (car: Car) => void;
}

const DRIVER_OPTIONS = ["Yes", "No"];
const STATUS_OPTIONS: Car["status"][] = ["Available", "Not Available"];

const statusStyle: Record<Car["status"], string> = {
  Available: "bg-emerald-50 text-emerald-600 border-emerald-200",
  "Not Available": "bg-red-50 text-red-500 border-red-200",
};

export default function CarModal({
  isOpen,
  mode,
  car,
  onClose,
  onSave,
}: Props) {
  const [brandName, setBrandName] = useState("");
  const [description, setDescription] = useState("");
  const [driverAvailable, setDriverAvailable] = useState("No");
  const [driverName, setDriverName] = useState("");
  const [driverProfileImage, setDriverProfileImage] = useState("");
  const [governorate, setGovernorate] = useState<GovernorateValue | "">("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [rating, setRating] = useState<number>(0);
  const [driverRating, setDriverRating] = useState<number>(0);
  const [reviews, setReviews] = useState<number>(0);
  const [tripsCount, setTripsCount] = useState<number>(0);

  const [status, setStatus] = useState<Car["status"]>("Available");
  const [keyDetailInput, setKeyDetailInput] = useState("");
  const [keyDetails, setKeyDetails] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [driverOpen, setDriverOpen] = useState(false);
  const [governorateOpen, setGovernorateOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (mode === "edit" && car) {
        setBrandName(car.brandName);
        setDescription(car.description);
        setDriverAvailable(car.driverAvailable ? "Yes" : "No");
        setGovernorate((car.governorate as GovernorateValue) ?? "");
        setDriverName(car.driverName ?? "");
        setDriverProfileImage(car.driverProfileImage ?? "");
        setPhoneNumber(car.phoneNumber ?? "");
        setRating(car.rating ?? 0);
        setDriverRating(car.driverRating ?? 0);
        setReviews(car.reviews ?? 0);
        setTripsCount(car.tripsCount ?? 0);
        setStatus(car.status);
        setKeyDetails([...car.keyDetails]);
        setImages(car.photos ?? []);
        setImageUrlInput("");
      } else {
        setBrandName("");
        setDescription("");
        setDriverAvailable("No");
        setGovernorate("");
        setDriverName("");
        setDriverProfileImage("");
        setPhoneNumber("");
        setRating(0);
        setDriverRating(0);
        setReviews(0);
        setTripsCount(0);
        setStatus("Available");
        setKeyDetails([]);
        setImages([]);
        setImageUrlInput("");
      }
      setKeyDetailInput("");
    }
  }, [isOpen, mode, car]);

  if (!isOpen) return null;

  function addKeyDetail() {
    const v = keyDetailInput.trim();
    if (v && !keyDetails.includes(v)) setKeyDetails((p) => [...p, v]);
    setKeyDetailInput("");
  }

  function removeKeyDetail(d: string) {
    setKeyDetails((p) => p.filter((x) => x !== d));
  }

  function addImage() {
    const url = imageUrlInput.trim();
    if (!url) return;
    setImages((prev) => [...prev, url]);
    setImageUrlInput("");
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((img) => img !== url));
  }

  function handleSave() {
    if (!brandName.trim()) return;
    const saved: Car = {
      id: car?.id ?? Date.now().toString(),
      brandName: brandName.trim(),
      location: car?.location ?? "",
      description: description.trim(),
      driverAvailable: driverAvailable === "Yes",
      governorate,
      driverName,
      driverProfileImage,
      phoneNumber,
      status,
      price: car?.price ?? 1000,
      rating,
      driverRating,
      reviews,
      tripsCount,
      joinDate:
        car?.joinDate ??
        new Date().toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
      keyDetails,
      photos: images,
    };
    onSave(saved);
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-[4px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-slide-in relative w-full max-w-[880px] max-h-[92vh] overflow-y-auto rounded-[28px] bg-[#FDFBF7] shadow-[0_25px_80px_rgba(0,0,0,0.25)]">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute left-6 top-6 w-9 h-9 flex items-center justify-center rounded-full border border-[#C58940] text-[#C58940] hover:bg-[#FBF5EC] transition-colors z-10"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M1 1L13 13M13 1L1 13"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Title */}
        <div className="text-center pt-8 pb-6 px-8">
          <h2 className="text-[32px] font-bold text-[#111827]">
            {mode === "edit" ? "Edit Car information" : "Add Car"}
          </h2>
          <p className="text-[11px] uppercase tracking-[2px] text-[#9CA3AF] mt-1">
            Creating Access Credentials
          </p>
        </div>

        <div className="px-8 pb-8 space-y-6">
          {/* Row 1: Brand + Description */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">
                Key Information
              </p>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Car Brand Name
              </label>
              <input
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Eg. Toyota Corolla"
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">
                Key Information
              </p>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Full description
              </label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Eg. Fuel-efficient sedan..."
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
          </div>

          {/* Row 2: Driver + Status */}
          <div className="grid grid-cols-2 gap-5">
            {/* Driver dropdown */}
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Driver Available
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setDriverOpen(!driverOpen);
                    setStatusOpen(false);
                    setGovernorateOpen(false);
                  }}
                  className="flex h-[48px] w-full items-center justify-between rounded-[10px] border border-[#D8B07A] bg-white px-4 text-[14px] text-[#374151] outline-none"
                >
                  {driverAvailable}
                  <svg
                    style={{
                      transform: driverOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#9CA3AF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {driverOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 rounded-[12px] border border-[#F3F4F6] bg-white shadow-lg p-1.5">
                    {DRIVER_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setDriverAvailable(opt);
                          setDriverOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-[13px] transition-colors hover:bg-[#F9FAFB] ${driverAvailable === opt ? "font-semibold text-[#C58940]" : "text-[#374151]"}`}
                      >
                        {driverAvailable === opt && (
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#C58940"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          >
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        )}
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Status dropdown */}
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Status
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setStatusOpen(!statusOpen);
                    setDriverOpen(false);
                    setGovernorateOpen(false);
                  }}
                  className={`flex h-[48px] w-full items-center justify-between rounded-[10px] border px-4 text-[13px] font-semibold outline-none transition ${statusStyle[status]}`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${status === "Available" ? "bg-emerald-500" : "bg-red-500"}`}
                    />
                    {status}
                  </span>
                  <svg
                    style={{
                      transform: statusOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {statusOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 rounded-[12px] border border-[#F3F4F6] bg-white shadow-lg p-1.5">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setStatus(opt);
                          setStatusOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13px] transition-colors ${status === opt ? statusStyle[opt] + " border" : "hover:bg-[#F9FAFB] text-[#374151]"}`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${opt === "Available" ? "bg-emerald-500" : "bg-red-500"}`}
                        />
                        <span className="font-semibold">{opt}</span>
                        {status === opt && (
                          <svg
                            className="ml-auto"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          >
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 3: Driver Name + Driver Profile Image */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Driver Name
              </label>
              <input
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="Eg. Ahmed Mohamed"
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Driver Profile Image
              </label>
              <input
                value={driverProfileImage}
                onChange={(e) => setDriverProfileImage(e.target.value)}
                placeholder="Eg. https://..."
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
          </div>

          {/* Row 4: Governorate dropdown + Phone */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Governorate
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setGovernorateOpen(!governorateOpen);
                    setDriverOpen(false);
                    setStatusOpen(false);
                  }}
                  className="flex h-[48px] w-full items-center justify-between rounded-[10px] border border-[#D8B07A] bg-white px-4 text-[14px] text-[#374151] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
                >
                  <span className={governorate ? "text-[#111827]" : "text-[#9CA3AF]"}>
                    {governorate
                      ? GOVERNORATE_OPTIONS.find((g) => g.value === governorate)?.label
                      : "Select Governorate"}
                  </span>
                  <svg
                    style={{
                      transform: governorateOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#9CA3AF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {governorateOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 rounded-[12px] border border-[#F3F4F6] bg-white shadow-lg p-1.5 max-h-[220px] overflow-y-auto">
                    {GOVERNORATE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setGovernorate(opt.value);
                          setGovernorateOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-[13px] transition-colors hover:bg-[#F9FAFB] ${governorate === opt.value ? "font-semibold text-[#C58940]" : "text-[#374151]"}`}
                      >
                        {governorate === opt.value && (
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#C58940"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          >
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        )}
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Phone Number
              </label>
              <input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Eg. 01012345678"
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
          </div>

          {/* Row 5: Car Rating + Driver Rating */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Car Rating
              </label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={rating}
                onChange={(e) => setRating(parseFloat(e.target.value) || 0)}
                placeholder="Eg. 4.8"
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Driver Rating
              </label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={driverRating}
                onChange={(e) => setDriverRating(parseFloat(e.target.value) || 0)}
                placeholder="Eg. 4.9"
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
          </div>

          {/* Row 6: Reviews + Trips Count */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Reviews
              </label>
              <input
                type="number"
                min={0}
                value={reviews}
                onChange={(e) => setReviews(parseInt(e.target.value) || 0)}
                placeholder="Eg. 248"
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
            <div>
              <label className="block text-[14px] font-semibold text-[#111827] mb-2">
                Trips Count
              </label>
              <input
                type="number"
                min={0}
                value={tripsCount}
                onChange={(e) => setTripsCount(parseInt(e.target.value) || 0)}
                placeholder="Eg. 125"
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
            </div>
          </div>

          {/* Key Details */}
          <div>
            <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">
              Profile Information
            </p>
            <label className="block text-[14px] font-semibold text-[#111827] mb-2">
              Key Details
            </label>
            <div className="flex gap-2">
              <input
                value={keyDetailInput}
                onChange={(e) => setKeyDetailInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addKeyDetail()}
                placeholder="Eg. 5 Seats"
                className="flex-1 h-[48px] rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
              />
              <button
                onClick={addKeyDetail}
                className="px-5 h-[48px] rounded-[10px] bg-[#C58940] text-white text-[13px] font-semibold hover:bg-[#B07A38] transition-colors"
              >
                Add
              </button>
            </div>
            {keyDetails.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {keyDetails.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBF5EC] text-[#C58940] border border-[#E8C97E] text-[12px] font-medium"
                  >
                    {d}
                    <button
                      onClick={() => removeKeyDetail(d)}
                      className="hover:text-red-500 transition-colors"
                    >
                      <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
                        <path
                          d="M1 1L13 13M13 1L1 13"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-[14px] font-semibold text-[#111827] mb-2">
              Car Photos
            </label>
            <div className="flex gap-2 mb-3">
              <div className="flex-1 relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                </div>
                <input
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addImage()}
                  placeholder="Image Url"
                  className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] pl-9 pr-4 text-[14px] outline-none focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10 transition"
                />
              </div>
              <button
                onClick={addImage}
                className="px-5 h-[48px] rounded-[10px] bg-[#C58940] text-white text-[13px] font-semibold hover:bg-[#B07A38] transition-colors"
              >
                Add
              </button>
            </div>

            {images.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {images.map((img) => (
                  <div
                    key={img}
                    className="relative rounded-[14px] overflow-hidden h-[120px] group"
                  >
                    <img
                      src={img}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(img)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500 text-white text-xs font-bold hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-[120px] rounded-[14px] border-2 border-dashed border-[#D8B07A] bg-[#FBF5EC]/50 flex flex-col items-center justify-center gap-2 text-[#C58940]">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                  <path d="M12 6v3m0 0v3m0-3h3m-3 0H9" />
                </svg>
                <span className="text-[13px] font-medium">
                  Paste image URLs above
                </span>
              </div>
            )}
          </div>

          {/* Save */}
          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 h-[52px] rounded-[12px] bg-[#C58940] text-white text-[15px] font-semibold hover:bg-[#B07A38] active:scale-[0.98] transition-all"
          >
            Save Changes
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
