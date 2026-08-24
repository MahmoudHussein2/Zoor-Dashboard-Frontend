import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { motion } from "framer-motion";
import { useCategoryDistribution } from "../../hooks/useOverviewData";

const CATEGORY_COLORS = [
  "#C58940", "#E5BA73", "#6366F1", "#10B981",
  "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4",
];

function ChartSkeleton() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <div className="w-40 h-4 rounded bg-[#F5F0E8] animate-pulse mb-6" />
      <div className="flex items-center gap-6">
        <div className="w-[140px] h-[140px] rounded-full bg-[#F5F0E8] animate-pulse flex-shrink-0" />
        <div className="flex-1 flex flex-col gap-3">
          {[80, 60, 70, 50].map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#F5F0E8] animate-pulse" />
              <div className="h-3 rounded bg-[#F5F0E8] animate-pulse" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <h3 className="text-[15px] font-semibold text-[#111827] mb-1">Trips by Category</h3>
      <div className="flex flex-col items-center justify-center h-44 gap-3">
        <div className="w-16 h-16 rounded-full bg-[#FAF8F1] flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="10" stroke="#E5BA73" strokeWidth="2.5" strokeDasharray="4 3" />
            <circle cx="14" cy="14" r="4" fill="#C58940" />
          </svg>
        </div>
        <p className="text-[13px] text-[#9CA3AF]">No category data yet</p>
        <p className="text-[11px] text-[#C4B89A] text-center max-w-[200px]">
          Trips with a category field will appear here
        </p>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-[#FEE2E2] bg-white p-6">
      <h3 className="text-[15px] font-semibold text-[#111827] mb-1">Trips by Category</h3>
      <div className="flex flex-col items-center justify-center h-44 gap-3">
        <p className="text-[13px] text-[#DC2626]">{message}</p>
        <button onClick={onRetry} className="text-[12px] font-semibold text-[#C58940] underline underline-offset-2">
          Try again
        </button>
      </div>
    </div>
  );
}

export default function TripsByCategoryChart() {
  const { data, loading, error, refetch } = useCategoryDistribution();

  if (loading) return <ChartSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data || data.length === 0) return <EmptyState />;

  const total = data.reduce((sum, d) => sum + d.count, 0);
  const labels = data.map((d) => d.category);
  const counts = data.map((d) => d.count);
  const colors = data.map((_, i) => CATEGORY_COLORS[i % CATEGORY_COLORS.length]);

  const options: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
      animations: {
        enabled: true,
        speed: 700,
        animateGradually: { enabled: true, delay: 100 },
      },
    },
    colors,
    labels,
    dataLabels: { enabled: false },
    legend: { show: false },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Total",
              fontSize: "11px",
              fontWeight: "500",
              color: "#9CA3AF",
              formatter: () => total.toString(),
            },
            value: {
              show: true,
              fontSize: "22px",
              fontWeight: "700",
              color: "#111827",
              offsetY: 2,
            },
          },
        },
        expandOnClick: true,
      },
    },
    stroke: { width: 2, colors: ["#FFFFFF"] },
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex }) => {
        // Fix TS2352: series[seriesIndex] is number[] — get the value via unknown
        const val = (series[seriesIndex] as unknown) as number;
        const label = labels[seriesIndex];
        const pct = ((val / total) * 100).toFixed(1);
        const color = colors[seriesIndex];
        return `
          <div style="background:#1C1917;color:white;padding:8px 14px;border-radius:10px;font-size:12px;font-family:inherit;box-shadow:0 4px 16px rgba(0,0,0,0.18);">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px">
              <span style="width:8px;height:8px;border-radius:50%;background:${color};display:inline-block"></span>
              <span style="font-weight:600;color:#E5BA73">${label}</span>
            </div>
            <div style="color:#D1D5DB">${val} trip${val !== 1 ? "s" : ""} · ${pct}%</div>
          </div>`;
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 }}
      className="rounded-2xl border border-[#F0EDE4] bg-white p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">Trips by Category</h3>
          <p className="text-[12px] text-[#9CA3AF] mt-0.5">Distribution across all categories</p>
        </div>
        <span className="text-[10px] font-semibold bg-[#FAEAB1] text-[#92621A] px-3 py-1 rounded-full">
          {data.length} categories
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Donut */}
        <div className="flex-shrink-0">
          <Chart options={options} series={counts} type="donut" height={200} width={200} />
        </div>

        {/* Legend — number BELOW label */}
        <div className="flex-1 w-full flex flex-col gap-3 min-w-0">
          {data.map((item, i) => {
            const pct = ((item.count / total) * 100).toFixed(1);
            const color = colors[i];
            return (
              <motion.div
                key={item.category}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.06, duration: 0.3 }}
                className="flex items-center gap-3 group"
              >
                {/* Color dot */}
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform group-hover:scale-125"
                  style={{ background: color }}
                />

                {/* Label + number stacked */}
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-[#6B7280] truncate group-hover:text-[#111827] transition-colors leading-tight">
                    {item.category}
                  </p>
                  <p className="text-[13px] font-bold text-[#111827] leading-tight mt-0.5">
                    {item.count}
                  </p>
                </div>

                {/* Progress bar + pct */}
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-[10px] text-[#9CA3AF]">{pct}%</span>
                  <div className="w-20 h-1.5 rounded-full bg-[#F5F0E8] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.3 + i * 0.05, duration: 0.6, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: color }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
