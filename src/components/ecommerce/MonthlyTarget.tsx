import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { motion } from "framer-motion";
import { useMonthlyBookings } from "../../hooks/useOverviewData";

function MonthlyTargetSkeleton() {
  return (
    <div className="rounded-2xl border border-[#F0EDE4] bg-white p-6 h-full">
      <div className="w-40 h-5 rounded bg-[#F5F0E8] animate-pulse mb-2" />
      <div className="w-56 h-3 rounded bg-[#F5F0E8] animate-pulse mb-6" />
      <div className="flex items-center justify-center">
        <div className="w-[180px] h-[180px] rounded-full bg-[#F5F0E8] animate-pulse" />
      </div>
      <div className="flex justify-between mt-6">
        <div className="w-20 h-3 rounded bg-[#F5F0E8] animate-pulse" />
        <div className="w-20 h-3 rounded bg-[#F5F0E8] animate-pulse" />
      </div>
    </div>
  );
}

export default function MonthlyTarget() {
  const { data, loading, error } = useMonthlyBookings();

  if (loading) return <MonthlyTargetSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-[#FEE2E2] bg-white p-6 h-full flex flex-col items-center justify-center gap-3">
        <p className="text-[13px] text-[#DC2626]">{error}</p>
      </div>
    );
  }

  const progress = data?.progress ?? 0;
  const totalBookings = data?.totalBookings ?? 0;
  const target = data?.target ?? 50;

  const options: ApexOptions = {
    colors: ["#C58940"],
    chart: {
      type: "radialBar",
      sparkline: { enabled: true },
      animations: {
        enabled: true,
        speed: 900,
        animateGradually: { enabled: true, delay: 100 },
        dynamicAnimation: { enabled: true, speed: 350 },
      },
    },
    stroke: { lineCap: "round" },
    plotOptions: {
      radialBar: {
        startAngle: -110,
        endAngle: 110,
        hollow: { size: "70%" },
        track: {
          background: "#F5F0E8",
          strokeWidth: "100%",
        },
        dataLabels: { show: false },
      },
    },
  };

  const progressColor =
    progress >= 100 ? "#16A34A" : progress >= 60 ? "#C58940" : "#F59E0B";

  const monthName = new Date().toLocaleString("en-US", { month: "long" });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut", delay: 0.05 }}
      className="rounded-2xl border border-[#F0EDE4] bg-white p-6 h-full flex flex-col"
    >
      <div>
        <h3 className="text-[15px] font-semibold text-[#111827]">
          Monthly Bookings
        </h3>
        <p className="text-[12px] text-[#9CA3AF] mt-0.5">
          {monthName} · target {target} bookings
        </p>
      </div>

      <div className="relative flex items-center justify-center flex-1 my-2">
        <Chart
          options={options}
          series={[progress]}
          type="radialBar"
          height={220}
          width="100%"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="text-[42px] font-bold leading-none tracking-tight"
            style={{ color: progressColor }}
          >
            {progress}%
          </motion.span>
          <span className="text-[11px] text-[#9CA3AF] mt-1 font-medium">
            of target
          </span>
        </div>
      </div>

     <div className="grid grid-cols-3 border-t border-[#F5F0E8] pt-5">
  <div className="flex flex-col items-start">
    <p className="text-[11px] uppercase tracking-[0.6px] font-semibold text-[#9CA3AF]">
      Completed
    </p>
    <p className="mt-1 text-[22px] font-bold leading-none text-[#111827]">
      {totalBookings}
    </p>
  </div>

  <div className="flex flex-col items-center border-x border-[#F0EDE4]">
    <p className="text-[11px] uppercase tracking-[0.6px] font-semibold text-[#9CA3AF]">
      Remaining
    </p>
    <p className="mt-1 text-[22px] font-bold leading-none text-[#111827]">
      {Math.max(0, target - totalBookings)}
    </p>
  </div>

  <div className="flex flex-col items-end">
    <p className="text-[11px] uppercase tracking-[0.6px] font-semibold text-[#9CA3AF]">
      Target
    </p>
    <p className="mt-1 text-[22px] font-bold leading-none text-[#C58940]">
      {target}
    </p>
  </div>
</div>
    </motion.div>
  );
}
