import { Link, useLocation } from "react-router-dom";
import { HorizontaLDots } from "../icons";
import Logo from "../assets/logo.png";
import { useSidebar } from "../context/SidebarContext";

/* ───── Figma Icons ───── */

const DashboardIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UserManagementIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      fillRule="evenodd" clipRule="evenodd"
      d="M9.99167 1.49875C5.30116 1.49875 1.49875 5.30116 1.49875 9.99167C1.49875 12.1425 2.29828 14.1066 3.61634 15.603C4.16931 13.2985 6.24331 11.5858 8.71733 11.5858H11.2652C13.7394 11.5858 15.8136 13.2989 16.3663 15.6037C17.6848 14.1072 18.4846 12.1429 18.4846 9.99167C18.4846 5.30116 14.6822 1.49875 9.99167 1.49875ZM15.0121 16.8426V16.8315C15.0121 14.7621 13.3346 13.0846 11.2652 13.0846H8.71733C6.648 13.0846 4.97046 14.7621 4.97046 16.8315V16.842C6.37691 17.8746 8.11303 18.4846 9.99167 18.4846C11.8699 18.4846 13.6058 17.8749 15.0121 16.8426ZM0 9.99167C0 4.47342 4.47342 0 9.99167 0C15.5099 0 19.9833 4.47342 19.9833 9.99167C19.9833 15.5099 15.5099 19.9833 9.99167 19.9833C4.47342 19.9833 0 15.5099 0 9.99167ZM9.99077 5.24563C8.8773 5.24563 7.97461 6.14829 7.97461 7.26178C7.97461 8.37531 8.8773 9.27796 9.99077 9.27796C11.1042 9.27796 12.0069 8.37531 12.0069 7.26178C12.0069 6.14829 11.1042 5.24563 9.99077 5.24563ZM6.47586 7.26178C6.47586 5.32055 8.04959 3.74688 9.99077 3.74688C11.9319 3.74688 13.5056 5.32055 13.5056 7.26178C13.5056 9.20302 11.9319 10.7767 9.99077 10.7767C8.04959 10.7767 6.47586 9.20302 6.47586 7.26178Z"
      fill="currentColor"
    />
  </svg>
);

const TourGuideIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.2499 6.86102C17.1924 6.85144 17.1253 6.85144 17.0678 6.86102C15.7453 6.8131 14.6912 5.73018 14.6912 4.38852C14.6912 3.0181 15.7932 1.91602 17.1637 1.91602C18.5341 1.91602 19.6362 3.02768 19.6362 4.38852C19.6266 5.73018 18.5724 6.8131 17.2499 6.86102Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16.2629 13.8378C17.5758 14.0583 19.0229 13.8283 20.0387 13.1478C21.39 12.247 21.39 10.7712 20.0387 9.87034C19.0133 9.18992 17.547 8.95991 16.2341 9.18991" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5.72121 6.86102C5.77871 6.85144 5.84579 6.85144 5.90329 6.86102C7.22579 6.8131 8.27996 5.73018 8.27996 4.38852C8.27996 3.0181 7.17788 1.91602 5.80746 1.91602C4.43705 1.91602 3.33496 3.02768 3.33496 4.38852C3.34454 5.73018 4.39871 6.8131 5.72121 6.86102Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6.70821 13.8378C5.3953 14.0583 3.94822 13.8283 2.93238 13.1478C1.58113 12.247 1.58113 10.7712 2.93238 9.87034C3.9578 9.18992 5.42405 8.95991 6.73696 9.18991" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M11.4999 14.0212C11.4424 14.0116 11.3753 14.0116 11.3178 14.0212C9.99533 13.9733 8.94116 12.8903 8.94116 11.5487C8.94116 10.1783 10.0432 9.07617 11.4137 9.07617C12.7841 9.07617 13.8862 10.1878 13.8862 11.5487C13.8766 12.8903 12.8224 13.9828 11.4999 14.0212Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8.71119 17.0392C7.35994 17.9401 7.35994 19.4159 8.71119 20.3167C10.2445 21.3421 12.7554 21.3421 14.2887 20.3167C15.6399 19.4159 15.6399 17.9401 14.2887 17.0392C12.7649 16.0234 10.2445 16.0234 8.71119 17.0392Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TripsIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 19 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8.92676 0.557617C9.06531 0.489525 9.23019 0.481482 9.375 0.533203L9.43652 0.55957C9.76612 0.729477 10.095 1.05118 10.3428 1.45117C10.5917 1.85302 10.7304 2.28758 10.7305 2.65234V5.71289C10.7306 5.92422 10.8086 6.11503 10.9004 6.25684C10.9927 6.39949 11.1302 6.54168 11.3066 6.62988L11.3203 6.63672L11.335 6.64258L12.3721 7.08105V7.08203L17.042 9.0918H17.043C17.247 9.17924 17.4622 9.36789 17.6279 9.62207C17.7934 9.87593 17.8798 10.1498 17.8799 10.3721V11.6924C17.8799 11.9928 17.7718 12.13 17.6885 12.1846C17.6044 12.2394 17.4307 12.285 17.1475 12.1631H17.1484L12.1377 10.0029L12.126 9.99805L12.0098 9.95801C11.7337 9.87609 11.4251 9.88458 11.1602 10.0586C10.8544 10.2596 10.7305 10.6002 10.7305 10.9326V13.8428C10.7305 14.04 10.7828 14.2453 10.8535 14.418C10.9218 14.5847 11.028 14.7704 11.1758 14.9141V14.915L13.4961 17.2451V17.2461C13.5323 17.2823 13.5852 17.3683 13.6143 17.4951C13.6431 17.621 13.6343 17.7269 13.6152 17.7842V17.7852L13.166 19.1416C13.0685 19.4292 12.7537 19.5662 12.4795 19.457L10.1621 17.5098H10.1611C9.6476 17.0717 8.85631 17.0449 8.30957 17.4307L8.20801 17.5098L5.88574 19.46C5.61711 19.5717 5.31279 19.4325 5.22852 19.1562L5.22461 19.1455L4.77441 17.7852C4.75391 17.7187 4.74873 17.6122 4.77637 17.4922C4.8048 17.3688 4.85588 17.2838 4.89355 17.2461L4.89453 17.2451L7.21289 14.915L7.21387 14.916C7.35766 14.7722 7.46172 14.583 7.5293 14.4141C7.59734 14.2439 7.65034 14.0396 7.65039 13.8428V10.9326C7.65039 10.5958 7.52008 10.256 7.2168 10.0557C6.95074 9.88001 6.63898 9.86966 6.3584 9.95996L6.24219 10.0029L1.23242 12.1631C0.949204 12.285 0.775476 12.2394 0.691406 12.1846C0.608109 12.13 0.5 11.9927 0.5 11.6924V10.3721C0.500112 10.1496 0.586935 9.8761 0.751953 9.62402C0.917343 9.37143 1.13066 9.18719 1.33105 9.10449L1.33789 9.10156L7.03711 6.65234L7.05078 6.64648L7.06348 6.63965C7.23996 6.5514 7.37737 6.40933 7.46973 6.2666C7.56152 6.12474 7.63961 5.93407 7.63965 5.72266V2.66211C7.63975 2.29687 7.7788 1.85926 8.02734 1.4541C8.27521 1.05009 8.60236 0.726446 8.92676 0.557617Z" stroke="currentColor" strokeWidth="1"/>
  </svg>
);

const CarRentalIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.51 2.83008H8.49C6 2.83008 5.45 4.07008 5.13 5.59008L4 11.0001H20L18.87 5.59008C18.55 4.07008 18 2.83008 15.51 2.83008Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M21.99 19.818C22.1 20.988 21.16 21.998 19.96 21.998H18.08C17 21.998 16.85 21.538 16.66 20.968L16.46 20.368C16.18 19.548 16 18.998 14.56 18.998H9.43998C7.99998 18.998 7.78998 19.618 7.53998 20.368L7.33998 20.968C7.14998 21.538 6.99998 21.998 5.91998 21.998H4.03998C2.83998 21.998 1.89998 20.988 2.00998 19.818L2.56998 13.728C2.70998 12.228 2.99998 10.998 5.61998 10.998H18.38C21 10.998 21.29 12.228 21.43 13.728L21.99 19.818Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6 15H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M15 15H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

/* ───── Nav Config ───── */

const navItems = [
  { to: "/",                       Icon: DashboardIcon,     label: "Dashboard" },
  { to: "/user-management",        Icon: UserManagementIcon, label: "User Management" },
  { to: "/tour-guide-management",  Icon: TourGuideIcon,     label: "Tour Guide Management" },
  { to: "/trips-management",       Icon: TripsIcon,         label: "Trips Management" },
  { to: "/car-rental-management",  Icon: CarRentalIcon,     label: "Car Rental Management" },
];

/* ───── Component ───── */

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;
  const isOpen = isExpanded || isHovered || isMobileOpen;

  return (
    <aside
      className={`fixed top-0 left-0 z-50 flex h-screen flex-col border-r border-[#F0EDE6] bg-white
        transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
        ${isExpanded || isMobileOpen ? "w-[260px]" : isHovered ? "w-[260px]" : "w-[80px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* LOGO */}
      <div
        className={`flex items-center border-b border-[#F5F0E8] transition-all duration-300
          ${isOpen ? "justify-center px-5 py-6" : "justify-center px-2 py-6"}`}
      >
        <Link to="/" className="flex justify-center w-full">
          {isOpen ? (
            <img
              src={Logo}
              alt="Zoor Logo"
              className="h-12 w-auto object-contain transition-all duration-300"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF0D5]">
              <span className="text-[16px] font-bold text-[#C58940]">Z</span>
            </div>
          )}
        </Link>
      </div>

      {/* MENU */}
      <div className="flex flex-col gap-1 px-3 py-4 overflow-hidden">
        {/* Section label */}
        <div className="mb-2 overflow-hidden">
          {isOpen ? (
            <span className="px-2 text-[10.5px] font-semibold uppercase tracking-[1.2px] text-[#B0A898]">
              Menu
            </span>
          ) : (
            <div className="flex justify-center">
              <HorizontaLDots className="size-4 text-[#C58940]" />
            </div>
          )}
        </div>

        {/* Nav Items */}
        <ul className="flex flex-col gap-1">
          {navItems.map(({ to, Icon, label }) => {
            const active = isActive(to);
            return (
              <li key={to}>
                <Link
                  to={to}
                  className={`group relative flex items-center gap-3 rounded-[13px] px-3 py-[10px]
                    transition-all duration-200 ease-out
                    ${active
                      ? "bg-[#FDF0D5] shadow-[0_1px_4px_rgba(197,137,64,0.12)]"
                      : "hover:bg-[#FAF6F0]"
                    }
                    ${!isOpen ? "justify-center" : ""}`}
                >
                  {/* Active left bar */}
                  <span
                    className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full bg-[#C58940]
                      transition-all duration-300
                      ${active ? "h-6 opacity-100" : "h-0 opacity-0"}`}
                  />

                  {/* Icon wrapper */}
                  <span
                    className={`flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-[10px]
                      transition-all duration-200
                      ${active
                        ? "bg-[#F5E4B8]"
                        : "bg-[#FBF7F0] group-hover:bg-[#F5E4B8]/60"
                      }`}
                  >
                    <Icon
                      className={`size-[18px] transition-all duration-200
                        ${active ? "text-[#A0722A]" : "text-[#C58940] group-hover:text-[#A0722A]"}`}
                    />
                  </span>

                  {/* Label */}
                  <span
                    className={`whitespace-nowrap text-[14.5px] font-semibold leading-none
                      transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
                      ${isOpen
                        ? "max-w-[200px] opacity-100 translate-x-0"
                        : "max-w-0 opacity-0 -translate-x-2 overflow-hidden"
                      }
                      ${active ? "text-[#A0722A]" : "text-[#3A3530] group-hover:text-[#A0722A]"}`}
                  >
                    {label}
                  </span>

                  {/* Active dot (collapsed) */}
                  {active && !isOpen && (
                    <span className="absolute bottom-[7px] left-1/2 -translate-x-1/2 h-[5px] w-[5px] rounded-full bg-[#C58940]" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom gradient */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent" />
    </aside>
  );
};

export default AppSidebar;
