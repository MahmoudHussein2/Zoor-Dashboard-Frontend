// components/car-rental/carData.ts

export type GovernorateValue =
  | "Cairo"
  | "Giza"
  | "Alex"
  | "Luxor"
  | "Aswan"
  | "Siwa"
  | "RedSea"
  | "PortSaid"
  | "Fayoum"
  | "MersaMatrouh";

export const GOVERNORATE_OPTIONS: { value: GovernorateValue; label: string }[] =
  [
    { value: "Cairo", label: "Cairo" },
    { value: "Giza", label: "Giza" },
    { value: "Alex", label: "Alexandria" },
    { value: "Luxor", label: "Luxor" },
    { value: "Aswan", label: "Aswan" },
    { value: "Siwa", label: "Siwa" },
    { value: "RedSea", label: "Red Sea" },
    { value: "PortSaid", label: "Port Said" },
    { value: "Fayoum", label: "Fayoum" },
    { value: "MersaMatrouh", label: "Mersa Matrouh" },
  ];

export const GOVERNORATE_DISPLAY: Record<GovernorateValue, string> = {
  Cairo: "Cairo",
  Giza: "Giza",
  Alex: "Alexandria",
  Luxor: "Luxor",
  Aswan: "Aswan",
  Siwa: "Siwa",
  RedSea: "Red Sea",
  PortSaid: "Port Said",
  Fayoum: "Fayoum",
  MersaMatrouh: "Mersa Matrouh",
};

export interface Car {
  id: string;

  // Car
  brandName: string;
  description: string;

  driverAvailable: boolean;
  status: "Available" | "Not Available";

  modelYear?: number;
  category?: string;

  price: number;
  rating: number; // Car Rating

  keyDetails: string[];
  photos: string[];

  // Driver
  driverName?: string;
  driverProfileImage?: string;

  governorate?: GovernorateValue | string;

  phoneNumber?: string;

  driverRating?: number;

  reviews?: number;

  tripsCount?: number;

  // Legacy (kept for compatibility)
  location: string;
  joinDate: string;
}
