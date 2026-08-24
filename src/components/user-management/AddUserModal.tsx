import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, CirclePlus, Eye, EyeOff } from "lucide-react";
import { createUser, updateUser } from "../../services/api/usersApi";

interface AddUserModalProps {
  isOpen: boolean;

  onClose: () => void;

  onAddUser: (user: any) => void;

  editingUser?: any;
}

type RoleValue = "User" | "Admin" | "Super Admin";

interface RoleConfig {
  value: RoleValue;
  label: string;
  description: string;
  triggerClass: string; // classes for the trigger button
  rowHoverClass: string; // hover bg for dropdown row
  selectedRowClass: string; // bg+border when selected in list
  dotClass: string;
  textClass: string;
  pillClass: string;
  checkClass: string;
}

const ROLES: RoleConfig[] = [
  {
    value: "User",
    label: "User",
    description: "Standard",
    triggerClass: "border-[#86EFAC] bg-[#F0FDF4]",
    rowHoverClass: "hover:bg-[#F0FDF4]",
    selectedRowClass: "bg-[#F0FDF4] border border-[#86EFAC]",
    dotClass: "bg-[#16A34A]",
    textClass: "text-[#16A34A]",
    pillClass: "bg-[#F0FDF4] text-[#16A34A] border border-[#86EFAC]",
    checkClass: "text-[#16A34A]",
  },
  {
    value: "Admin",
    label: "Admin",
    description: "Restricted",
    triggerClass: "border-[#FCA5A5] bg-[#FEF2F2]",
    rowHoverClass: "hover:bg-[#FEF2F2]",
    selectedRowClass: "bg-[#FEF2F2] border border-[#FCA5A5]",
    dotClass: "bg-[#DC2626]",
    textClass: "text-[#DC2626]",
    pillClass: "bg-[#FEF2F2] text-[#DC2626] border border-[#FCA5A5]",
    checkClass: "text-[#DC2626]",
  },
  {
    value: "Super Admin",
    label: "Super Admin",
    description: "Full Access",
    triggerClass: "border-[#93C5FD] bg-[#EFF6FF]",
    rowHoverClass: "hover:bg-[#EFF6FF]",
    selectedRowClass: "bg-[#EFF6FF] border border-[#93C5FD]",
    dotClass: "bg-[#2563EB]",
    textClass: "text-[#2563EB]",
    pillClass: "bg-[#EFF6FF] text-[#2563EB] border border-[#93C5FD]",
    checkClass: "text-[#2563EB]",
  },
];

export default function AddUserModal({
  isOpen,

  onClose,

  onAddUser,

  editingUser,
}: AddUserModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "User" as RoleValue,
  });
  const [showPassword, setShowPassword] = useState(false);

  const [roleOpen, setRoleOpen] = useState(false);

useEffect(() => {
  if (editingUser) {
    const normalizeRole = (r: string): RoleValue => {
      if (r === "Super Admin" || r === "super_admin" || r === "superadmin") return "Super Admin";
      if (r === "Admin" || r === "admin") return "Admin";
      return "User"; // tourist, tour_guide, أي قيمة تانية
    };
    setFormData({
      name: editingUser.name || "",
      email: editingUser.email || "",
      password: "",
      role: normalizeRole(editingUser.role),
    });
  }
}, [editingUser]);

  if (!isOpen) return null;

const selected = ROLES.find((r) => r.value === formData.role) || ROLES[0];

  const handleSubmit = async () => {
    console.log("ADD CLICKED");
    if (!formData.name || !formData.email) return;

    try {
      const newUser = {
        userId: crypto.randomUUID(),

        full_name: formData.name,

        email: formData.email,

        profileImage: "",

        role: formData.role,
      };

      console.log(newUser);

      if (editingUser) {
        await updateUser(editingUser.id, {
          full_name: formData.name,

          email: formData.email,

          role: formData.role,
        });
      } else {
        await createUser(newUser);
      }
      console.log(editingUser ? "USER UPDATED" : "USER CREATED");
      window.location.reload();

      onAddUser({
        id: newUser.userId,

        name: formData.name,

        email: formData.email,

        profileImage: "",

        joined: "Now",

        role: formData.role,

        ticket: "Confirmed",
      });

      setFormData({
        name: "",
        email: "",
        password: "",
        role: "User",
      });

      onClose();
    } catch (error) {
      console.log(error);
    }
  };
  return createPortal(
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/30 backdrop-blur-[4px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
          setRoleOpen(false);
        }
      }}
    >
      <div className="animate-slide-in relative w-full max-w-[430px] rounded-[28px] bg-white px-8 py-7 shadow-[0px_20px_60px_rgba(0,0,0,0.15)]">
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute left-7 top-7 flex h-8 w-8 items-center justify-center rounded-full border border-[#C58940] text-[#C58940] transition hover:bg-[#FBF5EC]"
        >
          <X size={16} />
        </button>

        {/* TITLE */}
        <div className="mt-3 text-center">
          <h2 className="text-[40px] font-bold leading-none text-[#2B2B2B]">
            {editingUser ? "Edit User" : "Add User"}{" "}
          </h2>
          <p className="mt-2 text-[11px] uppercase tracking-[2px] text-[#9CA3AF]">
            Creating Access Credentials
          </p>
        </div>

        {/* FORM */}
        <div className="mt-9 space-y-5">
          {/* NAME */}
          <div>
            <label className="mb-2 block text-[14px] font-medium text-[#2B2B2B]">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Mahmoud Hussein"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none transition focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-[14px] font-medium text-[#2B2B2B]">
              Email Address
            </label>
            <input
              type="email"
              placeholder="Mahmoud Hussein@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 text-[14px] outline-none transition focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="mb-2 block text-[14px] font-medium text-[#2B2B2B]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="h-[48px] w-full rounded-[10px] border border-[#D8B07A] px-4 pr-12 text-[14px] outline-none transition focus:border-[#C58940] focus:ring-2 focus:ring-[#C58940]/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-[#9CA3AF] transition hover:bg-[#FBF5EC] hover:text-[#C58940]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* ROLE DROPDOWN */}
          <div>
            <label className="mb-2 block text-[14px] font-medium text-[#2B2B2B]">
              User Role
            </label>
            <div className="relative">
              {/* Trigger */}
              <button
                type="button"
                onClick={() => setRoleOpen(!roleOpen)}
                className={`flex h-[48px] w-full items-center justify-between rounded-[10px] border px-4 text-[14px] outline-none transition ${selected.triggerClass}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${selected.dotClass}`}
                  />
                  <span className={`font-semibold ${selected.textClass}`}>
                    {selected.label}
                  </span>
                </div>
                <svg
                  style={{
                    transform: roleOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s",
                  }}
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={selected.textClass}
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {/* Panel */}
              {roleOpen && (
                <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[14px] border border-[#F3F4F6] bg-white p-2 shadow-[0_8px_30px_rgba(0,0,0,0.10)]">
                  {ROLES.map((role) => {
                    const isSelected = formData.role === role.value;
                    return (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, role: role.value });
                          setRoleOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 rounded-[10px] px-4 py-3 text-[13px] transition ${
                          isSelected
                            ? role.selectedRowClass
                            : role.rowHoverClass
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${role.dotClass}`}
                        />
                        <span className={`font-semibold ${role.textClass}`}>
                          {role.label}
                        </span>
                        <span
                          className={`ml-auto inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${role.pillClass}`}
                        >
                          {role.description}
                        </span>
                        {isSelected && (
                          <svg
                            className={`ml-1 flex-shrink-0 ${role.checkClass}`}
                            width="14"
                            height="14"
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

          {/* SAVE */}
          <button
            onClick={handleSubmit}
            className="mt-2 flex h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#C58940] text-[14px] font-semibold text-white transition hover:bg-[#B07A38] active:scale-[0.98]"
          >
            Save Changes
            <CirclePlus size={16} />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
