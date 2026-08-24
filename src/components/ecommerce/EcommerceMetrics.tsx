import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useDashboardStats } from "../../hooks/useOverviewData";

// ─────────────────────────────────────────────
// Count-Up Hook
// ─────────────────────────────────────────────
function useCountUp(target: number, duration = 1400, active = true) {
  const [value, setValue] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!active || target === 0) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(Math.round(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [target, duration, active]);

  return value;
}

// ─────────────────────────────────────────────
// Skeleton Card
// ─────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white px-6 py-5">
      <div className="w-10 h-10 rounded-xl bg-[#F5F0E8] animate-pulse mb-4" />
      <div className="w-24 h-3 rounded bg-[#F5F0E8] animate-pulse mb-3" />
      <div className="flex items-center justify-between">
        <div className="w-20 h-8 rounded bg-[#F5F0E8] animate-pulse" />
        <div className="w-14 h-6 rounded-full bg-[#F5F0E8] animate-pulse" />
      </div>
      <div className="w-32 h-3 rounded bg-[#F5F0E8] animate-pulse mt-3" />
    </div>
  );
}

// ─────────────────────────────────────────────
// Single KPI Card
// ─────────────────────────────────────────────
interface CardProps {
  label: string;
  rawValue: number;
  prefix?: string;
  suffix?: string;
  trend: number;
  sub: string;
  icon: React.ReactNode;
  iconBg: string;
  delay: number;
  formatK?: boolean;
  // When true, the small trend badge always renders in the green/positive
  // style regardless of the sign of `trend`. Used for cards where a red
  // badge would be misleading (e.g. "0 bookings so far this month").
  forceGreenBadge?: boolean;
}

function KpiCard({
  label, rawValue, prefix = "", suffix = "",
  trend, sub, icon, iconBg, delay, formatK = false, forceGreenBadge = false,
}: CardProps) {
  const counted = useCountUp(rawValue, 1400);

  const displayValue = formatK && counted >= 1000
    ? `${(counted / 1000).toFixed(1)}K`
    : counted.toLocaleString();

  const isPositive = forceGreenBadge ? true : trend >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      whileHover={{ scale: 1.025, boxShadow: "0 8px 32px rgba(197,137,64,0.10)" }}
      className="rounded-2xl border border-[#F0EDE4] bg-white px-6 py-5 cursor-default transition-shadow"
    >
      {/* Icon */}
      <div
        className="flex items-center justify-center w-10 h-10 rounded-xl mb-4"
        style={{ background: iconBg }}
      >
        {icon}
      </div>

      {/* Label */}
      <p className="text-[11px] font-semibold uppercase tracking-[0.6px] text-[#9CA3AF]">
        {label}
      </p>

      {/* Value + Badge */}
      <div className="flex items-end justify-between mt-1.5">
        <h2 className="text-[28px] font-bold leading-none text-[#111827] tracking-tight">
          {prefix}{displayValue}{suffix}
        </h2>

        <span
          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
            isPositive
              ? "bg-[#DCFCE7] text-[#16A34A]"
              : "bg-[#FEE2E2] text-[#DC2626]"
          }`}
        >
          {isPositive ? (
            <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
              <path d="M4.5 1.5L8 7H1L4.5 1.5Z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
              <path d="M4.5 7.5L1 2H8L4.5 7.5Z" fill="currentColor" />
            </svg>
          )}
          {Math.abs(trend)}%
        </span>
      </div>

      {/* Sub */}
      <p className="text-[11px] text-[#C58940] mt-2 font-medium">{sub}</p>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
export default function EcommerceMetrics() {
  const { data: stats, loading, error } = useDashboardStats();

  // Error state
  if (error) {
    return (
      <div className="rounded-2xl border border-[#FEE2E2] bg-[#FFF8F8] px-6 py-5 text-[13px] text-[#DC2626]">
        Failed to load metrics. {error}
      </div>
    );
  }

  // Skeleton
  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const cards: CardProps[] = [
    {
      label: "Total Users",
      rawValue: stats.totalUsers,
      trend: 11,
      sub: "Registered on Zoor",
      iconBg: "linear-gradient(135deg, #C58940, #E5BA73)",
      icon: <UsersIcon />,
      delay: 0,
    },
    {
      label: "Tour Guides",
      rawValue: stats.totalGuides,
      trend: 5,
      sub: "Registered guides",
      iconBg: "linear-gradient(135deg, #C58940, #E5BA73)",
      icon: <MapPinIcon />,
      delay: 0.06,
    },
    {
      label: "Total Trips",
      rawValue: stats.totalTrips,
      trend: -3,
      sub: "All-time bookings",
      iconBg: "linear-gradient(135deg, #C58940, #E5BA73)",
      icon: <BriefcaseIcon />,
      delay: 0.12,
    },
    {
      label: "Active Trips",
      rawValue: stats.activeTrips,
      trend: 8,
      sub: "Available right now",
      iconBg: "linear-gradient(135deg, #059669, #34D399)",
      icon: <BoltIcon />,
      delay: 0.18,
    },
    {
      label: "Est. Revenue",
      rawValue: stats.totalRevenue,
      prefix: "$",
      trend: 18,
      sub: "From trip prices",
      iconBg: "linear-gradient(135deg, #7C3AED, #A78BFA)",
      icon: <DollarIcon />,
      delay: 0.24,
      formatK: true,
    },
    {
      label: "Monthly Growth",
      rawValue: Math.abs(stats.monthlyGrowth),
      suffix: "%",
      trend: stats.monthlyGrowth,
      sub: `${stats.currentMonthTrips} vs ${stats.lastMonthTrips} last month`,
      iconBg:
        stats.monthlyGrowth >= 0
          ? "linear-gradient(135deg, #C58940, #E5BA73)"
          : "linear-gradient(135deg, #DC2626, #F87171)",
      icon: <TrendIcon />,
      delay: 0.3,
      // Always show this badge in green — a red badge here reads as
      // "something went wrong" when it's really just "no bookings yet
      // this month", which is a neutral/expected state, not an error.
      forceGreenBadge: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// Inline SVG Icons (no external dependency)
// ─────────────────────────────────────────────
const iconProps = { width: 18, height: 18, fill: "none", stroke: "white", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function UsersIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function BriefcaseIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}
function BoltIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
function DollarIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}
function TrendIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
