import { useState } from "react";
import { motion } from "framer-motion";

export interface User {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  joined: string;
  role: "User" | "Admin" | "Super Admin";
  ticket: string;
  phone?: string;
  address?: string;
  totalSpend?: number;
  joinedSince?: string;
}

// ── Configs ───────────────────────────────────────────────────────────────────
const ROLE_CFG: Record<string, { bg: string; text: string; dot: string }> = {
  User:          { bg: "#F0FDF4", text: "#16A34A", dot: "#16A34A" },
  Admin:         { bg: "#FEF2F2", text: "#DC2626", dot: "#DC2626" },
  "Super Admin": { bg: "#EFF6FF", text: "#2563EB", dot: "#2563EB" },
};
const AVATAR_COLORS = [
  ["#FEF3E2","#C58940"],["#EEF2FF","#4F46E5"],["#F0FDF4","#16A34A"],
  ["#FEF2F2","#DC2626"],["#F5F3FF","#7C3AED"],["#E0F2FE","#0284C7"],
];

const ITEMS = 10;

// ── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ user, idx }: { user: User; idx: number }) {
  const [broken, setBroken] = useState(false);
  const [bg, fg] = AVATAR_COLORS[idx % AVATAR_COLORS.length];
  const initials = (user.name || "U")
    .split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();

  const isLocalPath =
    !user.profileImage ||
    user.profileImage.startsWith("assets/") ||
    user.profileImage.startsWith("./");

  if (user.profileImage && !isLocalPath && !broken) {
    return (
      <img
        src={user.profileImage}
        alt={user.name}
        onError={() => setBroken(true)}
        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
      />
    );
  }
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
      style={{ background: bg, color: fg }}
    >
      {initials}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-[#F5F0E8]">
      {[160, 200, 90, 90, 80].map((w, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-3 rounded-full bg-[#F5F0E8] animate-pulse" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────
interface Props {
  users: User[];
  selectedUser: User | null;
  onSelectUser: (u: User) => void;
  loading?: boolean;
}

export default function UsersTable({ users, selectedUser, onSelectUser, loading }: Props) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS));
  const paginated  = filtered.slice((page - 1) * ITEMS, page * ITEMS);

  return (
    <div className="bg-white rounded-2xl border border-[#F0EDE4] shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="px-6 py-4 border-b border-[#F5F0E8] flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-[15px] font-semibold text-[#111827]">Users Table</h2>
          <span className="text-[11px] font-semibold bg-[#FAEAB1] text-[#92621A] px-2.5 py-0.5 rounded-full">
            {filtered.length} users
          </span>
        </div>
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search users..."
            className="pl-8 pr-4 py-2 text-[13px] rounded-xl border border-[#F0EDE4] bg-[#FAF8F1] focus:outline-none focus:ring-2 focus:ring-[#C58940]/20 focus:border-[#C58940] transition-all w-full sm:w-52 placeholder:text-[#C4B89A]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#F5F0E8] bg-[#FAF8F1]">
              {["Traveler","Email","Joined","Role","Status"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
            ) : paginated.length === 0 ? (
              <tr><td colSpan={5}>
                <div className="flex flex-col items-center justify-center py-14 gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FAF8F1] border border-[#F0EDE4] flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C58940" strokeWidth="1.8" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </div>
                  <p className="text-[13px] font-semibold text-[#374151]">No users found</p>
                  <p className="text-[11px] text-[#9CA3AF]">Try a different search term</p>
                </div>
              </td></tr>
            ) : paginated.map((user, idx) => {
              const role = ROLE_CFG[user.role] || ROLE_CFG["User"];
              const isSelected = selectedUser?.id === user.id;
              const globalIdx = (page - 1) * ITEMS + idx;
              return (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  onDoubleClick={() => onSelectUser(user)}
                  className={`border-b border-[#F5F0E8] last:border-0 cursor-pointer transition-colors ${isSelected ? "bg-[#FBF5EC]" : "hover:bg-[#FAF8F1]"}`}
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} idx={globalIdx} />
                      <span className="text-[13px] font-semibold text-[#111827]">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-[13px] text-[#6B7280]">{user.email}</td>
                  <td className="px-6 py-3.5 text-[13px] text-[#6B7280]">{user.joined}</td>
                  <td className="px-6 py-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: role.bg, color: role.text }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: role.dot }} />
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#16A34A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                      Active
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && filtered.length > ITEMS && (
        <div className="flex items-center justify-between border-t border-[#F5F0E8] px-6 py-4">
          <p className="text-[12px] text-[#9CA3AF]">
            Showing {(page - 1) * ITEMS + 1}–{Math.min(page * ITEMS, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="rounded-lg border border-[#F0EDE4] px-3 py-1.5 text-[12px] text-[#6B7280] hover:bg-[#FAF8F1] transition-colors disabled:opacity-40">Previous</button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={`h-8 w-8 rounded-lg text-[12px] font-semibold transition-colors ${page === p ? "bg-[#C58940] text-white" : "border border-[#F0EDE4] text-[#6B7280] hover:bg-[#FAF8F1]"}`}>{p}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="rounded-lg border border-[#F0EDE4] px-3 py-1.5 text-[12px] text-[#6B7280] hover:bg-[#FAF8F1] transition-colors disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
