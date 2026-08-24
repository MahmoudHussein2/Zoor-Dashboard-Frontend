import { useState } from "react";
import { motion } from "framer-motion";
import { useTopTourGuides } from "../../hooks/useOverviewData";
import type { TourGuide } from "../../hooks/useOverviewData";

// ─────────────────────────────────────────────
// Base64 → Data URI helper
// The overview endpoint returns raw base64 profile images
// (not full URLs), so we need to prefix them correctly.
// ─────────────────────────────────────────────
function resolveAvatarSrc(avatar: string | null): string | null {
  if (!avatar) return null;
  if (avatar.startsWith("http") || avatar.startsWith("data:")) return avatar;
  return `data:image/jpeg;base64,${avatar}`;
}

// ─────────────────────────────────────────────
// Skeleton
// ─────────────────────────────────────────────
function RankingSkeleton() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <div className="w-36 h-4 rounded bg-[#F5F0E8] animate-pulse mb-5" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2.5">
            <div className="w-6 h-6 rounded-lg bg-[#F5F0E8] animate-pulse" />
            <div className="w-8 h-8 rounded-full bg-[#F5F0E8] animate-pulse" />
            <div className="flex-1">
              <div className="w-28 h-3 rounded bg-[#F5F0E8] animate-pulse mb-1.5" />
              <div className="w-16 h-2.5 rounded bg-[#F5F0E8] animate-pulse" />
            </div>
            <div className="w-12 h-5 rounded-full bg-[#F5F0E8] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Empty State
// ─────────────────────────────────────────────
function EmptyState({ title }: { title: string }) {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <h3 className="text-[15px] font-semibold text-[#111827] mb-1">{title}</h3>
      <div className="flex flex-col items-center justify-center h-44 gap-3">
        <div className="w-12 h-12 rounded-full bg-[#FAF8F1] flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="8" r="4" stroke="#C58940" strokeWidth="1.8" />
            <path d="M3 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="#C58940" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-[13px] text-[#9CA3AF]">No data available yet</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Rank Badge
// ─────────────────────────────────────────────
function RankBadge({ rank }: { rank: number }) {
  const styles: Record<number, string> = {
    1: "bg-[#C58940] text-white",
    2: "bg-[#E5BA73] text-[#6B3F00]",
    3: "bg-[#FAEAB1] text-[#92621A]",
  };
  const base = styles[rank] ?? "bg-[#F3F4F6] text-[#9CA3AF]";
  return (
    <div
      className={`w-6 h-6 rounded-[7px] flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${base}`}
    >
      {rank}
    </div>
  );
}

// ─────────────────────────────────────────────
// Avatar
// ─────────────────────────────────────────────
const AVATAR_BG = [
  ["#FEF3E2", "#C58940"],
  ["#EEF2FF", "#4F46E5"],
  ["#F0FDF4", "#16A34A"],
  ["#FEF2F2", "#DC2626"],
  ["#F5F3FF", "#7C3AED"],
];

function Avatar({ name, avatar, rank }: { name: string; avatar: string | null; rank: number }) {
  const [broken, setBroken] = useState(false);

  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const [bg, fg] = AVATAR_BG[(rank - 1) % AVATAR_BG.length];
  const src = resolveAvatarSrc(avatar);

  if (src && !broken) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setBroken(true)}
        className="w-9 h-9 rounded-full object-cover flex-shrink-0 border-2 border-white ring-1 ring-[#F0EDE4]"
      />
    );
  }

  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0 border-2 border-white ring-1 ring-[#F0EDE4]"
      style={{ background: bg, color: fg }}
    >
      {initials}
    </div>
  );
}

// ─────────────────────────────────────────────
// Star Rating
// ─────────────────────────────────────────────
function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M5 1l1.12 2.27L9 3.64l-2 1.95.47 2.74L5 7l-2.47 1.33L3 5.59 1 3.64l2.88-.37z"
            fill={i < full ? "#C58940" : i === full && hasHalf ? "#E5BA73" : "#E5E7EB"}
          />
        </svg>
      ))}
      <span className="text-[10px] font-semibold text-[#C58940] ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// Row
// ─────────────────────────────────────────────
function GuideRow({ guide, rank, delay }: { guide: TourGuide; rank: number; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay, ease: "easeOut" }}
      whileHover={{ backgroundColor: "#FAF8F1", x: 2 }}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-default transition-colors"
    >
      <RankBadge rank={rank} />
      <Avatar name={guide.name} avatar={guide.avatar} rank={rank} />

      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-[#111827] truncate">{guide.name}</p>
        <StarRating rating={guide.rating || 0} />
      </div>

      <div className="text-right flex-shrink-0">
        <p className="text-[13px] font-bold text-[#C58940]">{guide.trips}</p>
        <p className="text-[10px] text-[#9CA3AF]">trips</p>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
export default function TopTourGuideRanking() {
  const { data: guides, loading, error } = useTopTourGuides();

  if (loading) return <RankingSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-[#FEE2E2] bg-white p-6">
        <h3 className="text-[15px] font-semibold text-[#111827] mb-3">Top Tour Guides</h3>
        <p className="text-[13px] text-[#DC2626]">{error}</p>
      </div>
    );
  }

  if (!guides || guides.length === 0) {
    return <EmptyState title="Top Tour Guides" />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
      className="rounded-2xl border border-[#F0EDE4] bg-white p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">Top Tour Guides</h3>
          <p className="text-[12px] text-[#9CA3AF] mt-0.5">By trips completed</p>
        </div>
        <span className="text-[10px] font-semibold bg-[#FAEAB1] text-[#92621A] px-3 py-1 rounded-full">
          Top {guides.length}
        </span>
      </div>

      {/* Table Header */}
      <div className="flex items-center gap-3 px-3 mb-1">
        <div className="w-6" />
        <div className="w-9" />
        <div className="flex-1 text-[10px] font-semibold uppercase tracking-[0.5px] text-[#9CA3AF]">
          Guide
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.5px] text-[#9CA3AF]">
          Trips
        </div>
      </div>

      {/* Rows */}
      <div className="flex flex-col">
        {guides.map((guide, i) => (
          <GuideRow key={guide.id} guide={guide} rank={i + 1} delay={0.15 + i * 0.06} />
        ))}
      </div>
    </motion.div>
  );
}
