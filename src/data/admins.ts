// src/data/admins.ts

export interface Admin {
  email: string;
  password: string;
  role: "super_admin" | "admin";
  name: string;
}

export const ADMINS: Admin[] = [
  {
    email: "superadmin@zoor.com",
    password: "123456",
    role: "super_admin",
    name: "Mahmoud Hussein",
  },
  {
    email: "admin@zoor.com",
    password: "123456",
    role: "admin",
    name: "Ahmed Ali",
  },
];
