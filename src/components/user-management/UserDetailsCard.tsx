// components/user-management/UserDetailsCard.tsx
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { deleteUser } from "../../services/api/usersApi";
import { useAuth } from "../../context/AuthContext";

type Tab = "overview" | "manual_trips" | "ai_trips" | "favorites";

interface Props {
  user: any;
  onClose: () => void;
  onEdit: () => void;
}

const ROLE_STYLE: Record<string, { bg: string; color: string; dot: string }> = {
  "User":        { bg: "#F0FDF4", color: "#16A34A", dot: "#16A34A" },
  "Admin":       { bg: "#FEF2F2", color: "#DC2626", dot: "#DC2626" },
  "Super Admin": { bg: "#EFF6FF", color: "#2563EB", dot: "#2563EB" },
};

const TYPE_CONFIG: Record<string, { label: string; bg: string; color: string; icon: string }> = {
  trip:         { label: "Trip",        bg: "#FEF3E2", color: "#C58940",  icon: "🧳" },
  manual_trip:  { label: "Manual Trip", bg: "#EEF2FF", color: "#4F46E5",  icon: "📋" },
  ai_trip:      { label: "AI Trip",     bg: "#F0FDF4", color: "#16A34A",  icon: "🤖" },
  hotel:        { label: "Hotel",       bg: "#FDF4FF", color: "#9333EA",  icon: "🏨" },
  restaurant:   { label: "Restaurant",  bg: "#FFF7ED", color: "#EA580C",  icon: "🍽️" },
  car:          { label: "Car",         bg: "#F0F9FF", color: "#0284C7",  icon: "🚗" },
  place:        { label: "Place",       bg: "#F0FDF4", color: "#059669",  icon: "📍" },
  hidden_gym:   { label: "Hidden Gem",  bg: "#FFF1F2", color: "#E11D48",  icon: "💎" },
  bundle:       { label: "Bundle",      bg: "#FAEAB1", color: "#92621A",  icon: "🎁" },
  tourguide:    { label: "Tour Guide",  bg: "#FAF5FF", color: "#7C3AED",  icon: "🎯" },
};

const CHART_COLORS = [
  "#C58940","#6366F1","#10B981","#F59E0B",
  "#EF4444","#8B5CF6","#06B6D4","#EC4899","#14B8A6","#4F46E5",
];

const TABS: { key: Tab; label: string }[] = [
  { key: "overview",     label: "Overview"     },
  { key: "manual_trips", label: "Manual Trips" },
  { key: "ai_trips",     label: "AI Trips"     },
  { key: "favorites",    label: "Favorites"    },
];

function Avatar({ src, name, size = 64 }: { src?: string; name: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  const initials = name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();
  const isLocal = !src || src.startsWith("assets/") || src.startsWith("./");
  const sz = `${size}px`;

  if (src && !isLocal && !broken) {
    return (
      <img src={src} alt={name} onError={() => setBroken(true)}
        style={{ width: sz, height: sz }}
        className="rounded-2xl object-cover border-2 border-white shadow-md flex-shrink-0"
      />
    );
  }
  return (
    <div style={{ width: sz, height: sz, background: "linear-gradient(135deg,#C58940,#E5BA73)", fontSize: size * 0.3 }}
      className="rounded-2xl flex items-center justify-center text-white font-bold flex-shrink-0 shadow-md">
      {initials}
    </div>
  );
}

function typeCfg(type: string) {
  return TYPE_CONFIG[type] || { label: type, bg: "#F5F0E8", color: "#6B7280", icon: "📌" };
}

function KpiCard({ icon, value, label, sub, color, delay }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay }} whileHover={{ y: -2 }}
      className="flex-1 min-w-0 bg-white/70 backdrop-blur rounded-2xl border border-[#F0EDE4] p-4 cursor-default"
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: color + "22" }}>
        <span style={{ color, fontSize: 18 }}>{icon}</span>
      </div>
      <p className="text-[26px] font-bold text-[#111827] leading-none tracking-tight">{value}</p>
      <p className="text-[12px] font-semibold text-[#374151] mt-1">{label}</p>
      <p className="text-[10px] text-[#9CA3AF] mt-0.5">{sub}</p>
    </motion.div>
  );
}

function TripCard({ trip, idx }: { trip: any; idx: number }) {
  const fmt = (d: any) => {
    if (!d) return "—";
    try { return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
    catch { return "—"; }
  };
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }} whileHover={{ scale: 1.02, boxShadow: "0 8px 24px rgba(197,137,64,.12)" }}
      className="bg-white rounded-2xl border border-[#F0EDE4] overflow-hidden"
    >
      <div className="h-28 bg-[#F5F0E8] relative overflow-hidden">
        {trip.image ? (
          <img src={trip.image} alt={trip.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl">🗺️</div>
        )}
        {trip.status && (
          <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/40 text-white backdrop-blur-sm">{trip.status}</span>
        )}
      </div>
      <div className="p-3 space-y-1">
        <p className="text-[13px] font-semibold text-[#111827] truncate">{trip.title || "Unnamed Trip"}</p>
        {trip.destination && <p className="text-[11px] text-[#9CA3AF]">📍 {trip.destination}</p>}
        <div className="flex items-center justify-between pt-1">
          {trip.price > 0 && <span className="text-[12px] font-bold text-[#C58940]">{trip.budgetCurrency || "EGP"} {trip.price.toLocaleString()}</span>}
          <span className="text-[10px] text-[#9CA3AF]">{fmt(trip.startDate)}</span>
        </div>
      </div>
    </motion.div>
  );
}

function EmptyState({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-3">
      <div className="text-4xl">{icon}</div>
      <p className="text-[13px] font-semibold text-[#374151]">{title}</p>
      <p className="text-[11px] text-[#9CA3AF] text-center max-w-[200px]">{sub}</p>
    </div>
  );
}

function DonutChart({ data }: { data: { label: string; count: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (total === 0) return null;
  let offset = 0;
  const r = 54; const cx = 70; const cy = 70;
  const circ = 2 * Math.PI * r;
  const slices = data.map((d) => {
    const pct = d.count / total;
    const dash = pct * circ;
    const gap  = circ - dash;
    const slice = { ...d, dash, gap, offset: offset * circ };
    offset += pct;
    return slice;
  });
  return (
    <div className="flex items-center gap-6">
      <div className="relative flex-shrink-0">
        <svg width="140" height="140" viewBox="0 0 140 140">
          {slices.map((s, i) => (
            <circle key={i} r={r} cx={cx} cy={cy} fill="none"
              stroke={s.color} strokeWidth="18"
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={-s.offset}
              style={{ transform: "rotate(-90deg)", transformOrigin: "70px 70px" }}
            />
          ))}
          <circle r={r - 9} cx={cx} cy={cy} fill="white" />
          <text x={cx} y={cy - 4} textAnchor="middle" fontSize="20" fontWeight="700" fill="#111827">{total}</text>
          <text x={cx} y={cy + 14} textAnchor="middle" fontSize="9" fill="#9CA3AF">Total</text>
        </svg>
      </div>
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
            <span className="text-[11px] text-[#6B7280] truncate flex-1">{d.label}</span>
            <span className="text-[11px] font-bold text-[#111827]">{d.count}</span>
            <span className="text-[10px] text-[#9CA3AF] w-8 text-right">{((d.count / total) * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FavCard({ fav, idx }: { fav: any; idx: number }) {
  const [imgBroken, setImgBroken] = useState(false);
  const cfg = typeCfg(fav.type);
  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: idx * 0.04 }}
      whileHover={{ scale: 1.03, boxShadow: "0 10px 32px rgba(197,137,64,.14)" }}
      className="bg-white rounded-2xl border border-[#F0EDE4] overflow-hidden cursor-default"
    >
      <div className="relative h-36 bg-[#F5F0E8] overflow-hidden">
        {fav.image && !imgBroken ? (
          <img src={fav.image} alt={fav.title} onError={() => setImgBroken(true)}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">{cfg.icon}</div>
        )}
        <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ background: cfg.bg, color: cfg.color }}>
          {cfg.icon} {cfg.label}
        </span>
        <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm">
          <span className="text-[14px]">❤️</span>
        </div>
      </div>
      <div className="p-3 space-y-1">
        <p className="text-[13px] font-semibold text-[#111827] truncate leading-tight">{fav.title || "Untitled"}</p>
        {fav.location && fav.location !== "" && (
          <p className="text-[11px] text-[#9CA3AF] truncate">📍 {fav.location}</p>
        )}
        <div className="flex items-center justify-between pt-1">
          {fav.rating > 0 && (
            <span className="text-[11px] font-semibold text-[#C58940] flex items-center gap-0.5">
              ★ {Number(fav.rating).toFixed(1)}
            </span>
          )}
          {fav.price > 0 && (
            <span className="text-[11px] font-bold text-[#374151]">${fav.price.toLocaleString()}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function UserDetailsCard({ user, onClose, onEdit }: Props) {
  const { isSuperAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [favSearch, setFavSearch] = useState("");
  const [favType, setFavType] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  if (!user) return null;

  const raw = user._raw || {};
  const favorites:    any[] = raw.favorites      || [];
  const manualTrips:  any[] = raw.manualTrips    || [];
  const aiTrips:      any[] = raw.automaticTrips || [];
  const tickets:      any[] = raw.tickets        || [];

  const stats = user._stats || {
    favoritesCount:   favorites.length,
    manualTripsCount: manualTrips.length,
    aiTripsCount:     aiTrips.length,
    totalSpend:       tickets.reduce((s: number, t: any) => s + (t.ticket_price || 0), 0),
  };

  const favTypes = useMemo(() => {
    const s = new Set(favorites.map((f) => f.type || "trip"));
    return ["all", ...Array.from(s)] as string[];
  }, [favorites]);

  const filteredFavs = useMemo(() => {
    let list = favorites;
    if (favType !== "all") list = list.filter((f) => (f.type || "trip") === favType);
    if (favSearch.trim()) {
      const q = favSearch.toLowerCase();
      list = list.filter((f) =>
        (f.title || "").toLowerCase().includes(q) ||
        (f.location || "").toLowerCase().includes(q) ||
        (f.type || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [favorites, favType, favSearch]);

  const donutData = useMemo(() => {
    const map: Record<string, number> = {};
    favorites.forEach((f) => { const t = f.type || "trip"; map[t] = (map[t] || 0) + 1; });
    return Object.entries(map).map(([type, count], i) => ({
      label: typeCfg(type).label,
      count,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [favorites]);

  const role = ROLE_STYLE[user.role] || ROLE_STYLE["User"];
  // TS fix: removed unused `initials` variable (was TS6133)

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.35 }}
      className="bg-[#FAF8F1] rounded-2xl border border-[#F0EDE4] overflow-hidden"
    >
      <div className="bg-white border-b border-[#F0EDE4] px-6 pt-5 pb-0">
        <div className="flex items-start gap-4 mb-5">
          <div className="relative">
            <Avatar src={user.profileImage} name={user.name || "U"} size={72} />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#16A34A] border-2 border-white shadow-sm" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-[20px] font-bold text-[#111827] tracking-tight leading-none">{user.name}</h2>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full" style={{ background: role.bg, color: role.color }}>
                {user.role}
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A]">Active</span>
            </div>
            <p className="text-[10px] text-[#9CA3AF] font-mono mb-2 truncate">{user.id}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span className="text-[12px] text-[#6B7280] flex items-center gap-1 truncate">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                {user.email}
              </span>
              {user.address && user.address !== "—" && (
                <span className="text-[12px] text-[#6B7280] flex items-center gap-1">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  {user.address}
                </span>
              )}
              <span className="text-[12px] text-[#6B7280] flex items-center gap-1">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                Joined {user.joinedSince || user.joined}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {isSuperAdmin && (
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={onEdit}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C58940] text-white text-[12px] font-semibold shadow-sm">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Edit User
              </motion.button>
            )}
            <button onClick={onClose}
              className="w-8 h-8 rounded-xl border border-[#F0EDE4] flex items-center justify-center text-[#9CA3AF] hover:bg-[#F5F0E8] transition-colors">
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
          </div>
        </div>

        <div className="flex gap-3 mb-5">
          <KpiCard icon="📋" value={stats.manualTripsCount} label="Manual Trips"  sub="Booked by user"  color="#C58940" delay={0}    />
          <KpiCard icon="🤖" value={stats.aiTripsCount}     label="AI Trips"      sub="Powered by AI"  color="#6366F1" delay={0.06}  />
          <KpiCard icon="❤️" value={stats.favoritesCount}   label="Favorites"     sub="Saved items"    color="#E11D48" delay={0.12}  />
          <KpiCard icon="💰" value={`$${stats.totalSpend.toLocaleString()}`} label="Total Spend" sub="From tickets" color="#16A34A" delay={0.18} />
        </div>

        <div className="flex items-center gap-0 overflow-x-auto">
          {TABS.map((t) => {
            const count =
              t.key === "manual_trips" ? stats.manualTripsCount :
              t.key === "ai_trips"     ? stats.aiTripsCount     :
              t.key === "favorites"    ? stats.favoritesCount   : null;
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-1.5 px-4 py-3 text-[13px] font-semibold border-b-2 whitespace-nowrap transition-all ${
                  tab === t.key ? "border-[#C58940] text-[#C58940]" : "border-transparent text-[#9CA3AF] hover:text-[#374151]"
                }`}>
                {t.label}
                {count != null && count > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${tab === t.key ? "bg-[#FAEAB1] text-[#92621A]" : "bg-[#F3F4F6] text-[#9CA3AF]"}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-y-auto max-h-[calc(100vh-500px)] min-h-[280px]">
        <AnimatePresence mode="wait">

          {tab === "overview" && (
            <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className="p-6 space-y-6"
            >
              <div>
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-[0.6px] mb-3">User Overview</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { icon: "✉️", label: "Email",     value: user.email },
                    { icon: "📍", label: "Location",  value: user.address || "—" },
                    { icon: "👤", label: "Role",      value: user.role },
                    { icon: "✅", label: "Status",    value: "Active" },
                    { icon: "📅", label: "Join Date", value: user.joinedSince || user.joined },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#F0EDE4]">
                      <span className="text-lg flex-shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-[0.3px]">{item.label}</p>
                        <p className="text-[13px] font-semibold text-[#111827] truncate">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {donutData.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-[0.6px] mb-3">Favorites Distribution</p>
                  <div className="bg-white rounded-2xl border border-[#F0EDE4] p-4">
                    <DonutChart data={donutData} />
                  </div>
                </div>
              )}

              {isSuperAdmin && (
                <button
                  onClick={async () => { try { await deleteUser(String(user.id)); window.location.reload(); } catch (e) { console.log(e); } }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#FEE2E2] bg-white text-[#DC2626] text-[13px] font-semibold hover:bg-[#FEE2E2] transition-colors"
                >
                  🗑️ Delete User
                </button>
              )}
            </motion.div>
          )}

          {tab === "manual_trips" && (
            <motion.div key="manual" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className="p-6"
            >
              {manualTrips.length === 0 ? (
                <EmptyState icon="📋" title="No manual trips yet" sub="Trips booked by this user will appear here" />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {manualTrips.map((t: any, i: number) => <TripCard key={i} trip={t} idx={i} />)}
                </div>
              )}
            </motion.div>
          )}

          {tab === "ai_trips" && (
            <motion.div key="ai" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className="p-6"
            >
              {aiTrips.length === 0 ? (
                <EmptyState icon="🤖" title="No AI trips yet" sub="AI-generated trips will appear here" />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {aiTrips.map((t: any, i: number) => <TripCard key={i} trip={t} idx={i} />)}
                </div>
              )}
            </motion.div>
          )}

          {tab === "favorites" && (
            <motion.div key="favs" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className="p-6 space-y-4"
            >
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                  <input value={favSearch} onChange={(e) => setFavSearch(e.target.value)}
                    placeholder="Search favorites..."
                    className="pl-8 pr-4 py-2 w-full text-[13px] rounded-xl border border-[#F0EDE4] bg-white focus:outline-none focus:ring-2 focus:ring-[#C58940]/20 focus:border-[#C58940] transition-all placeholder:text-[#C4B89A]"
                  />
                </div>
                <div className="flex rounded-xl border border-[#F0EDE4] overflow-hidden">
                  {(["grid","list"] as const).map((m) => (
                    <button key={m} onClick={() => setViewMode(m)}
                      className={`px-3 py-2 text-[12px] transition-colors ${viewMode === m ? "bg-[#C58940] text-white" : "bg-white text-[#9CA3AF] hover:bg-[#FAF8F1]"}`}>
                      {m === "grid"
                        ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                        : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
                      }
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {favTypes.map((type) => {
                  const cfg = typeCfg(type);
                  const isActive = favType === type;
                  const count = type === "all" ? favorites.length : favorites.filter((f) => (f.type || "trip") === type).length;
                  return (
                    <motion.button key={type} onClick={() => setFavType(type)}
                      whileTap={{ scale: 0.95 }}
                      className="text-[11px] font-semibold px-3 py-1.5 rounded-full transition-all"
                      style={isActive
                        ? { background: type === "all" ? "#C58940" : cfg.bg, color: type === "all" ? "white" : cfg.color, border: `1px solid ${type === "all" ? "#C58940" : cfg.color + "40"}` }
                        : { background: "#F5F0E8", color: "#9CA3AF", border: "1px solid #F0EDE4" }
                      }
                    >
                      {type === "all" ? `All (${count})` : `${cfg.icon} ${cfg.label} (${count})`}
                    </motion.button>
                  );
                })}
              </div>

              {filteredFavs.length === 0 ? (
                <EmptyState icon="💔" title="No favorites found" sub="Try a different search or filter" />
              ) : viewMode === "grid" ? (
                <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <AnimatePresence>
                    {filteredFavs.map((f: any, i: number) => <FavCard key={f._docId || i} fav={f} idx={i} />)}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredFavs.map((f: any, i: number) => {
                    const cfg = typeCfg(f.type);
                    return (
                      <motion.div key={f._docId || i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }} whileHover={{ x: 3 }}
                        className="flex items-center gap-3 p-3 bg-white rounded-xl border border-[#F0EDE4]"
                      >
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-[#F5F0E8]">
                          {f.image ? <img src={f.image} alt={f.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} /> : <div className="w-full h-full flex items-center justify-center text-xl">{cfg.icon}</div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-[#111827] truncate">{f.title || "Untitled"}</p>
                          {f.location && <p className="text-[11px] text-[#9CA3AF]">📍 {f.location}</p>}
                        </div>
                        <div className="text-right flex-shrink-0">
                          {f.rating > 0 && <p className="text-[11px] font-semibold text-[#C58940]">★ {Number(f.rating).toFixed(1)}</p>}
                          {f.price > 0 && <p className="text-[11px] font-bold text-[#374151]">${f.price}</p>}
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
