import { motion } from "framer-motion";
import type { Variants, Transition } from "framer-motion";
import PageMeta from "../components/common/PageMeta";
import EcommerceMetrics from "../components/ecommerce/EcommerceMetrics";
import TopGovernmentsChart from "../components/ecommerce/TopGovernmentsChart";
import MonthlyTarget from "../components/ecommerce/MonthlyTarget";
import TripsByCategoryChart from "../components/ecommerce/TripsByCategoryChart";
import TopTourGuideRanking from "../components/ecommerce/TopTourGuideRanking";
import TopDriversRanking from "../components/ecommerce/TopDriversRanking";
import RecentBookings from "../components/ecommerce/RecentBookings";

const easeOut: Transition = { duration: 0.4, ease: "easeOut" };

const section: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0 },
  },
};

const row: Variants = {
  hidden: { opacity: 0, y: 18 },
  show:  { opacity: 1, y: 0, transition: easeOut },
};

function PageHeader() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6"
    >
      <div>
        <h1 className="text-[22px] font-bold text-[#111827] tracking-tight leading-tight">
          Overview
        </h1>
        <p className="text-[13px] text-[#9CA3AF] mt-0.5">{today}</p>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#16A34A] bg-[#DCFCE7] px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
          Live
        </span>
        <span className="text-[12px] text-[#9CA3AF] font-medium">
          Zoor Admin Panel
        </span>
      </div>
    </motion.div>
  );
}

export default function Home() {
  return (
    <>
      <PageMeta title="Overview · Zoor Dashboard" description="Zoor Admin Overview" />

      <div className="min-h-screen bg-[#FAF8F1] px-4 sm:px-6 py-6 space-y-5">

        <PageHeader />

        {/* ROW 1 */}
        <motion.div variants={section} initial="hidden" animate="show">
          <motion.div variants={row}>
            <EcommerceMetrics />
          </motion.div>
        </motion.div>

        {/* ROW 2 */}
        <motion.div
          variants={section}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          <motion.div variants={row} className="lg:col-span-7">
            <TopGovernmentsChart />
          </motion.div>
          <motion.div variants={row} className="lg:col-span-5">
            <MonthlyTarget />
          </motion.div>
        </motion.div>

        {/* ROW 3 */}
        <motion.div
          variants={section}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          <motion.div variants={row} className="lg:col-span-5">
            <TripsByCategoryChart />
          </motion.div>
          <motion.div variants={row} className="lg:col-span-7">
            <TopTourGuideRanking />
          </motion.div>
        </motion.div>

        {/* ROW 4 */}
        <motion.div variants={section} initial="hidden" animate="show">
          <motion.div variants={row}>
            <TopDriversRanking />
          </motion.div>
        </motion.div>

        {/* ROW 5 */}
        <motion.div variants={section} initial="hidden" animate="show">
          <motion.div variants={row}>
            <RecentBookings />
          </motion.div>
        </motion.div>

      </div>
    </>
  );
}
