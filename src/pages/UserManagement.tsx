import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageMeta from "../components/common/PageMeta";
import AddUserModal from "../components/user-management/AddUserModal";
import UsersTable, { type User } from "../components/user-management/UsersTable";
import UserDetailsCard from "../components/user-management/UserDetailsCard";
import { getUsers, getUserDetails } from "../services/api/usersApi";
import { useAuth } from "../context/AuthContext";

// ── Profile skeleton ──────────────────────────────────────────────────────────
function ProfileSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[#F0EDE4] p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-[72px] h-[72px] rounded-2xl bg-[#F5F0E8] animate-pulse flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="w-40 h-5 rounded-full bg-[#F5F0E8] animate-pulse" />
          <div className="w-56 h-3 rounded-full bg-[#F5F0E8] animate-pulse" />
          <div className="w-32 h-3 rounded-full bg-[#F5F0E8] animate-pulse" />
        </div>
      </div>
      {/* KPIs */}
      <div className="flex gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex-1 h-24 rounded-2xl bg-[#F5F0E8] animate-pulse" />
        ))}
      </div>
      {/* Tabs */}
      <div className="flex gap-6 border-b border-[#F5F0E8] pb-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="w-20 h-4 rounded-full bg-[#F5F0E8] animate-pulse mb-3" />
        ))}
      </div>
      {/* Content */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 rounded-xl bg-[#F5F0E8] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function UserManagement() {
  const { isSuperAdmin } = useAuth();
  const [isModalOpen,    setIsModalOpen]    = useState(false);
  const [users,          setUsers]          = useState<User[]>([]);
  const [usersLoading,   setUsersLoading]   = useState(true);
  const [selectedUser,   setSelectedUser]   = useState<User | null>(null);
  const [editingUser,    setEditingUser]    = useState<any>(null);
  const [userDetails,    setUserDetails]    = useState<any>(null);
  const [detailLoading,  setDetailLoading]  = useState(false);
  const [detailError,    setDetailError]    = useState<string | null>(null);

  // ── fetch all users (once, no polling) ───────────────────────────────────
  async function fetchUsers() {
    setUsersLoading(true);
    try {
      const response = await getUsers();
      const list = response.users ?? response;
      setUsers(
        list.map((u: any) => ({
          id:           u.id,
          name:         u.full_name || u.name || "—",
          email:        u.email     || "—",
          profileImage: u.profileImage || "",
          joined:       u.createdAt
            ? new Date(u.createdAt._seconds * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
            : "N/A",
          role:   u.role   || "User",
          ticket: u.ticket || "Confirmed",
        }))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setUsersLoading(false);
    }
  }

  // ── fetch single user profile ─────────────────────────────────────────────
  async function handleSelectUser(user: User) {
    setSelectedUser(user);
    setDetailLoading(true);
    setDetailError(null);
    setUserDetails(null);
    try {
      const res  = await getUserDetails(user.id);
      const data = res.data;                   // { user, profile, favorites, manualTrips, automaticTrips, tickets, stats }

      setUserDetails({
        id:           data.user?.id    || user.id,
        name:         data.user?.full_name || user.name,
        email:        data.user?.email     || user.email,
        profileImage: data.user?.profileImage || "",
        role:         data.user?.role  || user.role,
        address:      data.profile?.location || "—",
        phone:        data.profile?.phone    || "—",
        joined:       data.user?.createdAt
          ? new Date(data.user.createdAt._seconds * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          : user.joined,
        joinedSince: data.user?.createdAt
          ? new Date(data.user.createdAt._seconds * 1000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
          : user.joined,
        // raw subcollections — used by tabs
        _raw: {
          favorites:      data.favorites      || [],
          manualTrips:    data.manualTrips    || [],
          automaticTrips: data.automaticTrips || [],
          tickets:        data.tickets        || [],
        },
        // precomputed stats from backend
        _stats: data.stats || {
          favoritesCount:   (data.favorites      || []).length,
          manualTripsCount: (data.manualTrips    || []).length,
          aiTripsCount:     (data.automaticTrips || []).length,
          totalSpend:       (data.tickets        || []).reduce((s: number, t: any) => s + (t.ticket_price || 0), 0),
        },
      });
    } catch (e: any) {
      setDetailError(e?.message || "Failed to load profile");
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => { fetchUsers(); }, []);

  const showProfile = !!selectedUser;

  return (
    <>
      <PageMeta title="User Management" description="Manage all users in the Zoor platform" />

      <div className="space-y-5">
        {/* ── Page Header ────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex items-center justify-between"
        >
          <div>
            {showProfile ? (
              <button onClick={() => { setSelectedUser(null); setUserDetails(null); }}
                className="flex items-center gap-2 text-[13px] font-semibold text-[#6B7280] hover:text-[#C58940] transition-colors mb-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
                Back to Users
              </button>
            ) : (
              <>
                <h1 className="text-[22px] font-bold text-[#111827] tracking-tight">User Management</h1>
                <p className="text-[13px] text-[#9CA3AF] mt-0.5">Manage all users and their permissions</p>
              </>
            )}
          </div>

          {isSuperAdmin && !showProfile && (
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-[#C58940] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm hover:bg-[#B07A38] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
              Add User
            </motion.button>
          )}
        </motion.div>

        {/* ── Content ────────────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {!showProfile ? (
            /* ── USERS TABLE ── */
            <motion.div key="table" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              <UsersTable
                users={users}
                selectedUser={selectedUser}
                onSelectUser={handleSelectUser}
                loading={usersLoading}
              />
              {!usersLoading && (
                <p className="mt-3 text-center text-[12px] text-[#C9C9C9]">
                  Double-click any row to view full user profile
                </p>
              )}
            </motion.div>

          ) : detailLoading ? (
            /* ── SKELETON ── */
            <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ProfileSkeleton />
            </motion.div>

          ) : detailError ? (
            /* ── ERROR ── */
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="bg-white rounded-2xl border border-[#FEE2E2] p-10 flex flex-col items-center gap-4">
              <div className="text-4xl">⚠️</div>
              <p className="text-[14px] font-semibold text-[#DC2626]">{detailError}</p>
              <button onClick={() => selectedUser && handleSelectUser(selectedUser)}
                className="text-[13px] font-semibold text-[#C58940] underline underline-offset-2">
                Try again
              </button>
            </motion.div>

          ) : userDetails ? (
            /* ── FULL PROFILE ── */
            <motion.div key="profile" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              <UserDetailsCard
                user={userDetails}
                onEdit={() => { setEditingUser(userDetails); setIsModalOpen(true); }}
                onClose={() => { setSelectedUser(null); setUserDetails(null); }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <AddUserModal
        isOpen={isModalOpen}
        editingUser={editingUser}
        onClose={() => { setIsModalOpen(false); setEditingUser(null); }}
        onAddUser={(newUser) => setUsers((prev) => [newUser, ...prev])}
      />
    </>
  );
}
