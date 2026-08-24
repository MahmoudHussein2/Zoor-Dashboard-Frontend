import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { motion } from "framer-motion";
import { useTopDestinations } from "../../hooks/useOverviewData";

function ChartSkeleton() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="w-36 h-4 rounded bg-[#F5F0E8] animate-pulse mb-2" />
          <div className="w-24 h-3 rounded bg-[#F5F0E8] animate-pulse" />
        </div>
        <div className="w-20 h-6 rounded-full bg-[#F5F0E8] animate-pulse" />
      </div>
      <div className="flex items-end gap-4 h-48 px-2">
        {[65, 90, 45, 78, 55, 30].map((h, i) => (
          <div key={i} className="flex-1 flex flex-col justify-end">
            <div className="rounded-t-md bg-[#F5F0E8] animate-pulse" style={{ height: `${h}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6">
      <h3 className="text-[15px] font-semibold text-[#111827] mb-1">Top Destinations</h3>
      <div className="flex flex-col items-center justify-center h-48 gap-3">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="20" fill="#FAF8F1" />
          <path d="M20 10c-4.4 0-8 3.6-8 8 0 5.6 8 14 8 14s8-8.4 8-14c0-4.4-3.6-8-8-8z" fill="#F0EDE4" />
          <circle cx="20" cy="18" r="3" fill="#C58940" />
        </svg>
        <p className="text-[13px] text-[#9CA3AF]">No destination data yet</p>
        <p className="text-[11px] text-[#C4B89A]">Trips with destination field will appear here</p>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-[#FEE2E2] bg-white p-6">
      <h3 className="text-[15px] font-semibold text-[#111827] mb-1">Top Destinations</h3>
      <div className="flex flex-col items-center justify-center h-48 gap-3">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="18" r="18" fill="#FEF2F2" />
          <path d="M18 11v7M18 22v2" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <p className="text-[13px] text-[#DC2626]">{message}</p>
        <button onClick={onRetry} className="text-[12px] font-semibold text-[#C58940] underline underline-offset-2">
          Try again
        </button>
      </div>
    </div>
  );
}

export default function TopGovernmentsChart() {
  const { data, loading, error, refetch } = useTopDestinations();

  if (loading) return <ChartSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data || data.length === 0) return <EmptyState />;

  const categories = data.map((d) => d.destination);
  const counts = data.map((d) => d.count);
  const maxCount = Math.max(...counts);
  const barColors = ["#C58940", "#CA9550", "#D0A060", "#D6AB70", "#DCB680", "#E2C190"];
  const series = [{ name: "Bookings", data: counts }];

  const options: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      fontFamily: "inherit",
      animations: {
        enabled: true,
        speed: 700,
        animateGradually: { enabled: true, delay: 80 },
        dynamicAnimation: { enabled: true, speed: 350 },
      },
    },
    colors: barColors,
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "42%",
        distributed: true,
        dataLabels: { position: "top" },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val: number) => val.toString(),
      offsetY: -22,
      style: { fontSize: "11px", fontWeight: "600", colors: ["#6B7280"] },
    },
    legend: { show: false },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: { colors: "#9CA3AF", fontSize: "12px", fontWeight: "500" },
        trim: true,
        maxHeight: 40,
      },
    },
    yaxis: {
      min: 0,
      max: Math.ceil(maxCount * 1.25),
      tickAmount: 4,
      labels: {
        style: { colors: "#9CA3AF", fontSize: "11px" },
        formatter: (val) => Math.round(val).toString(),
      },
    },
    grid: {
      borderColor: "#F5F0E8",
      strokeDashArray: 4,
      yaxis: { lines: { show: true } },
      xaxis: { lines: { show: false } },
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
    },
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex }) => {
        const val = series[seriesIndex][dataPointIndex] as number;
        const dest = categories[dataPointIndex];
        return `
          <div style="background:#1C1917;color:white;padding:8px 14px;border-radius:10px;font-size:12px;font-family:inherit;box-shadow:0 4px 16px rgba(0,0,0,0.18);">
            <div style="font-weight:600;margin-bottom:2px;color:#E5BA73">${dest}</div>
            <div style="color:#D1D5DB">${val} booking${val !== 1 ? "s" : ""}</div>
          </div>`;
      },
    },
    states: {
      hover: { filter: { type: "darken" } },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="rounded-2xl border border-[#F0EDE4] bg-white p-6"
    >
      <div className="flex items-start justify-between mb-1">
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">Top Governorates</h3>
          <p className="text-[12px] text-[#9CA3AF] mt-0.5">By number of bookings</p>
        </div>
        <span className="text-[10px] font-semibold bg-[#FAEAB1] text-[#92621A] px-3 py-1 rounded-full">
          Top {data.length}
        </span>
      </div>
      <Chart options={options} series={series} type="bar" height={260} width="100%" />
    </motion.div>
  );
}
