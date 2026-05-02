import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { RxLightningBolt } from "react-icons/rx";
import { RiCheckboxMultipleLine, RiHome6Line } from "react-icons/ri";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import MingcuteLeft from "../svg/MingcuteLeft";
import Lead from "../svg/Lead";
import Teachers from "../svg/Teachers";
import Groups from "../svg/Groups";
import Students from "../svg/Students";
import Finance from "../svg/Finance";
import Settings from "../svg/Settings";
import { eduCoin, subscription } from "@/assets";
import { GrDiamond } from "react-icons/gr";
import CrownSvg from "../svg/Crown";
import Telegram from "../svg/Telegram";
import { useGetUserPermissionLabelsQuery } from "@/features/user/userApi";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface RemainingTimeInfo {
  formatted: string;
  days: number;
  percentage: number;
  subscriptionStatus: string;
}

interface SidebarProps {
  isActive: boolean;
  setIsActive: (value: boolean) => void;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (value: boolean) => void;
}

const managementSubItems = [
  {
    label: "Kurslar",
    path: "/management/courses",
    icon: (
      <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
        <path
          d="M6.5 5.00008V8.75108C6.5 9.21019 6.5 9.43974 6.44277 9.65246C6.39206 9.84094 6.30864 10.019 6.19631 10.1787C6.06953 10.3588 5.89319 10.5058 5.54049 10.7997L2.45951 13.3672C2.10681 13.6611 1.93047 13.808 1.80369 13.9882C1.69136 14.1478 1.60794 14.3259 1.55723 14.5144C1.5 14.7271 1.5 14.9566 1.5 15.4157V15.6667C1.5 16.6002 1.5 17.0669 1.68166 17.4234C1.84144 17.737 2.09641 17.992 2.41002 18.1518C2.76654 18.3334 3.23325 18.3334 4.16667 18.3334H13.8333C14.7668 18.3334 15.2335 18.3334 15.59 18.1518C15.9036 17.992 16.1586 17.737 16.3183 17.4234C16.5 17.0669 16.5 16.6002 16.5 15.6667V15.4157C16.5 14.9566 16.5 14.7271 16.4428 14.5144C16.3921 14.3259 16.3086 14.1478 16.1963 13.9882C16.0695 13.808 15.8932 13.6611 15.5405 13.3672L12.4595 10.7997C12.1068 10.5058 11.9305 10.3588 11.8037 10.1787C11.6914 10.019 11.6079 9.84094 11.5572 9.65246C11.5 9.43974 11.5 9.21019 11.5 8.75108V5.00008M5.91667 5.00008H12.0833C12.3167 5.00008 12.4334 5.00008 12.5225 4.95467C12.6009 4.91472 12.6646 4.85098 12.7046 4.77258C12.75 4.68345 12.75 4.56677 12.75 4.33341V2.33341C12.75 2.10006 12.75 1.98338 12.7046 1.89425C12.6646 1.81585 12.6009 1.75211 12.5225 1.71216C12.4334 1.66675 12.3167 1.66675 12.0833 1.66675H5.91667C5.68331 1.66675 5.56663 1.66675 5.4775 1.71216C5.3991 1.75211 5.33536 1.81585 5.29541 1.89425C5.25 1.98338 5.25 2.10006 5.25 2.33341V4.33341C5.25 4.56677 5.25 4.68345 5.29541 4.77258C5.33536 4.85098 5.3991 4.91472 5.4775 4.95467C5.56663 5.00008 5.68331 5.00008 5.91667 5.00008ZM3.58333 14.1667H14.4167C14.8039 14.1667 14.9975 14.1667 15.1585 14.1988C15.8196 14.3303 16.3365 14.8471 16.468 15.5083C16.5 15.6693 16.5 15.8629 16.5 16.2501C16.5 16.6373 16.5 16.8309 16.468 16.9919C16.3365 17.6531 15.8196 18.1699 15.1585 18.3014C14.9975 18.3334 14.8039 18.3334 14.4167 18.3334H3.58333C3.19612 18.3334 3.00251 18.3334 2.84152 18.3014C2.18037 18.1699 1.66354 17.6531 1.53202 16.9919C1.5 16.8309 1.5 16.6373 1.5 16.2501C1.5 15.8629 1.5 15.6693 1.53202 15.5083C1.66354 14.8471 2.18037 14.3303 2.84152 14.1988C3.00251 14.1667 3.19612 14.1667 3.58333 14.1667Z"
          stroke="#667085"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Xonalar",
    path: "/management/rooms",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path
          d="M11.5 16.5V12C11.5 11.5333 11.5 11.2999 11.4092 11.1217C11.3293 10.9649 11.2018 10.8374 11.045 10.7575C10.8667 10.6667 10.6334 10.6667 10.1667 10.6667H7.83333C7.36662 10.6667 7.13327 10.6667 6.95501 10.7575C6.79821 10.8374 6.67072 10.9649 6.59083 11.1217C6.5 11.2999 6.5 11.5333 6.5 12V16.5M14.8333 16.5V4.16667C14.8333 3.23325 14.8333 2.76654 14.6517 2.41002C14.4919 2.09641 14.2369 1.84144 13.9233 1.68166C13.5668 1.5 13.1001 1.5 12.1667 1.5H5.83333C4.89991 1.5 4.4332 1.5 4.07668 1.68166C3.76308 1.84144 3.50811 2.09641 3.34832 2.41002C3.16667 2.76654 3.16667 3.23325 3.16667 4.16667V16.5M16.5 16.5H1.5M6.91667 5.66667H6.925M11.0833 5.66667H11.0917M7.33333 5.66667C7.33333 5.89679 7.14679 6.08333 6.91667 6.08333C6.68655 6.08333 6.5 5.89679 6.5 5.66667C6.5 5.43655 6.68655 5.25 6.91667 5.25C7.14679 5.25 7.33333 5.43655 7.33333 5.66667ZM11.5 5.66667C11.5 5.89679 11.3135 6.08333 11.0833 6.08333C10.8532 6.08333 10.6667 5.89679 10.6667 5.66667C10.6667 5.43655 10.8532 5.25 11.0833 5.25C11.3135 5.25 11.5 5.43655 11.5 5.66667Z"
          stroke="#667085"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Xodimlar",
    path: "/management/employee",
    icon: (
      <svg width="20" height="18" viewBox="0 0 20 18" fill="none">
        <path
          d="M15 12.1974C16.2132 12.8069 17.2534 13.785 18.0127 15.008C18.163 15.2502 18.2382 15.3713 18.2642 15.539C18.317 15.8798 18.084 16.2988 17.7666 16.4336C17.6104 16.5 17.4347 16.5 17.0833 16.5M13.3333 8.6102C14.5681 7.99657 15.4167 6.72238 15.4167 5.25C15.4167 3.77762 14.5681 2.50343 13.3333 1.8898M11.6667 5.25C11.6667 7.32107 9.98772 9 7.91665 9C5.84559 9 4.16665 7.32107 4.16665 5.25C4.16665 3.17893 5.84559 1.5 7.91665 1.5C9.98772 1.5 11.6667 3.17893 11.6667 5.25ZM2.13268 14.782C3.46127 12.7871 5.5578 11.5 7.91665 11.5C10.2755 11.5 12.372 12.7871 13.7006 14.782C13.9917 15.219 14.1372 15.4375 14.1205 15.7166C14.1074 15.9339 13.9649 16.2 13.7913 16.3313C13.5683 16.5 13.2615 16.5 12.648 16.5H3.18528C2.5718 16.5 2.26505 16.5 2.04202 16.3313C1.86836 16.2 1.72589 15.9339 1.71285 15.7166C1.69609 15.4375 1.84162 15.219 2.13268 14.782Z"
          stroke="#667085"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Xabar yuborish",
    path: "/management/send-message",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M5.0786 9.35717C5.0268 9.02336 4.99993 8.68138 4.99993 8.33317C4.99993 4.65127 8.00433 1.6665 11.7105 1.6665C15.4166 1.6665 18.421 4.65127 18.421 8.33317C18.421 9.1649 18.2677 9.96105 17.9876 10.6953C17.9294 10.8477 17.9003 10.924 17.8871 10.9835C17.874 11.0425 17.869 11.084 17.8676 11.1444C17.8661 11.2053 17.8744 11.2725 17.8909 11.4068L18.2264 14.1319C18.2627 14.4269 18.2809 14.5745 18.2318 14.6817C18.1888 14.7756 18.1125 14.8503 18.0175 14.8911C17.9092 14.9377 17.7621 14.9161 17.4681 14.873L14.8137 14.4839C14.6751 14.4636 14.6058 14.4535 14.5427 14.4538C14.4802 14.4542 14.437 14.4588 14.3759 14.4716C14.3142 14.4846 14.2353 14.5142 14.0774 14.5733C13.3414 14.849 12.5436 14.9998 11.7105 14.9998C11.362 14.9998 11.0197 14.9734 10.6855 14.9226M6.35961 18.3332C8.83036 18.3332 10.8333 16.2811 10.8333 13.7498C10.8333 11.2185 8.83036 9.1665 6.35961 9.1665C3.88886 9.1665 1.88592 11.2185 1.88592 13.7498C1.88592 14.2587 1.96686 14.7481 2.11625 15.2054C2.1794 15.3988 2.21098 15.4954 2.22134 15.5615C2.23216 15.6304 2.23406 15.6691 2.23003 15.7388C2.22617 15.8055 2.20947 15.8809 2.17608 16.0318L1.66663 18.3332L4.16229 17.9923C4.29851 17.9737 4.36662 17.9644 4.4261 17.9648C4.48873 17.9653 4.52196 17.9687 4.58338 17.9809C4.64171 17.9925 4.72843 18.0231 4.90185 18.0843C5.35879 18.2456 5.84922 18.3332 6.35961 18.3332Z"
          stroke="#667085"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const Sidebar = ({
  isActive,
  setIsActive,
  isMobileOpen = false,
  setIsMobileOpen,
}: SidebarProps) => {
  const [activeTab, setActiveTab] = useState<string>("Asosiy");
  const [showManagementSub, setShowManagementSub] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const { status, user } = useAuth();
  const { t } = useTranslation();

  // Menu items
  const menuItems: any[] = [
    {
      icon: RiHome6Line,
      label: t("SidebarAsosiy"),
      path: "/",
      enumKey: "DASHBOARD",
      isPro: false,
    },
    {
      icon: Teachers,
      label: t("SidebarOqituvchilar"),
      path: "/teachers",
      enumKey: "TEACHERS",
      isPro: false,
    },
    {
      icon: Groups,
      label: t("SidebarGuruhlar"),
      path: "/groups",
      enumKey: "GROUPS",
      isPro: false,
    },
    {
      icon: Groups,
      label: t("SidebarSinflar"),
      path: "/classes",
      enumKey: "CLASS",
      isPro: false,
    },
    {
      icon: Students,
      label: t("SidebarTalabalar"),
      path: "/students",
      enumKey: "STUDENTS",
      isPro: false,
    },
    {
      icon: GrDiamond,
      label: t("SidebarSovgalar"),
      path: "/gifts",
      enumKey: "GIFTS",
    },
    {
      icon: RiCheckboxMultipleLine,
      label: t("SidebarTest"),
      path: "/test",
      enumKey: "TESTS",
      isPro: true,
    },
    {
      icon: Settings,
      label: t("SidebarBoshqarish"),
      enumKey: "MANAGEMENT",
    },
  ];

  // Get user permissions
  const { data, isLoading } = useGetUserPermissionLabelsQuery();
  const sidebarMenuLabels = data?.data || [];

  // Calculate remaining time from user profile data
  const calculateRemainingTime = (): RemainingTimeInfo => {
    const remainingDays = user?.remainingDays || 0;

    // Format remaining time based on days
    let formatted = "";

    if (remainingDays >= 365) {
      const years = Math.floor(remainingDays / 365);
      const months = Math.floor((remainingDays % 365) / 30);
      formatted = `${years} yil ${months} oy`;
    } else if (remainingDays >= 30) {
      const months = Math.floor(remainingDays / 30);
      const days = remainingDays % 30;
      formatted = `${months} oy ${days} kun`;
    } else if (remainingDays >= 1) {
      formatted = `${remainingDays} kun`;
    } else {
      formatted = "0 kun";
    }

    // Determine subscription status based on remaining days
    const subscriptionStatus = remainingDays > 0 ? "ACTIVE" : "EXPIRED";

    return {
      formatted: formatted || "0 kun",
      days: remainingDays,
      percentage: 0, // Profildan percentLeft kelmaydi
      subscriptionStatus,
    };
  };

  const remainingTime = calculateRemainingTime();

  const handleMenuClick = (item: any) => {
    if (item.enumKey === "MANAGEMENT") {
      setShowManagementSub(!showManagementSub);
      return;
    }

    setShowManagementSub(false);
    setActiveTab(item.label);

    if (item.path) {
      navigate(item.path);
      // Close mobile sidebar after navigation
      setIsMobileOpen?.(false);
    }
  };

  const getActiveTabFromPath = () => {
    const pathname = location.pathname;

    if (pathname === "/") {
      return "Asosiy";
    }

    const sortedItems = [...menuItems]
      .filter((item) => item.path && item.path !== "/")
      .sort((a, b) => (b.path?.length || 0) - (a.path?.length || 0));

    for (const item of sortedItems) {
      if (!item.path) continue;

      if (pathname === item.path || pathname.startsWith(item.path + "/")) {
        return item.label;
      }
    }

    return "Asosiy";
  };

  // Filter menu items based on permissions
  const allowedEnums = sidebarMenuLabels.map((item: any) =>
    item.labelName.toUpperCase(),
  );

  const filteredMenuItems = menuItems.filter((item) => {
    const allowed = allowedEnums.includes(item.enumKey);

    if (!allowed) return false;

    // PRIVATE user handling
    if (status === "PRIVATE") {
      if (item.enumKey === "GROUPS") return false;
      if (item.enumKey === "CLASS") return true;
      if (item.enumKey === "FINANCE") return false;
      if (item.enumKey === "LEADS") return false;
    }

    // Non-PRIVATE users only see GROUPS, not CLASS
    if (item.enumKey === "CLASS") return false;

    // Temporarily hide TEST
    if (item.enumKey === "TESTS") return false;

    return true;
  });

  useEffect(() => {
    const currentTab = getActiveTabFromPath();
    setActiveTab(currentTab);

  }, [location.pathname]);

  useEffect(() => {
    const setClosedOnSmallScreen = () => {
      if (typeof window === "undefined") return;
      const shouldClose = window.innerWidth < 700;
      if (shouldClose) {
        setIsActive(true);
        localStorage.setItem("isActive", "true");
      }
    };

    setClosedOnSmallScreen();

    window.addEventListener("resize", setClosedOnSmallScreen);
    return () => window.removeEventListener("resize", setClosedOnSmallScreen);
  }, [setIsActive]);

  const toggleSidebar = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = !isActive;
    setIsActive(newState);
    localStorage.setItem("isActive", String(newState));
  };

  return (
    <>
      <div
        className={cn(
          "fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-[60] flex flex-col",
          isActive ? "md:w-[72px]" : "md:w-[280px]",
          isMobileOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full",
          "rounded-r-[20px] shadow-lg",
        )}
      >
        <div className="flex-1 flex flex-col">
          <div className="pt-6 px-4 border-b border-gray-100 flex-shrink-0">
            <div
              className={cn(
                "flex items-center gap-3 relative",
                isActive && !isMobileOpen ? "justify-center mb-0" : "mb-2",
              )}
            >
              <Link
                to={"/"}
                className="flex gap-2 items-center"
                onClick={() => setIsMobileOpen?.(false)}
              >
                <img
                  src={eduCoin}
                  alt="EduCoin"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
                <span className="italic font-bold text-[16px] text-main truncate md:hidden">
                  EduCoin
                </span>
                {!isActive && (
                  <span className="italic font-bold text-[20px] text-main truncate hidden md:block">
                    EduCoin
                  </span>
                )}
              </Link>

              {/* Mobile Close Button */}
              <button
                onClick={() => setIsMobileOpen?.(false)}
                className="md:hidden bg-gray-100 hover:bg-gray-200 p-2 rounded-lg absolute right-3 top-1/2 -translate-y-1/2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>

              {/* Desktop Toggle Button */}
              <button
                onClick={toggleSidebar}
                className={cn(
                  "bg-main px-3 py-2 rounded-[6px] w-[30px] h-[30px] hidden md:flex items-center justify-center absolute z-[999] transition-all duration-300 hover:bg-opacity-90 hover:scale-105",
                  "right-[-32px]",
                )}
              >
                <MingcuteLeft isActive={isActive} />
              </button>
            </div>
          </div>

          <nav className="flex-1 py-1 overflow-y-auto">
            <ul className="space-y-1 px-3">
              {filteredMenuItems.map((item, index) => {
                const isActiveItem =
                  activeTab === item.label ||
                  (item.enumKey === "MANAGEMENT" && showManagementSub);

                return (
                  <li key={index}>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex flex-col">
                            <button
                              onClick={() => handleMenuClick(item)}
                              className={cn(
                                "flex items-center gap-3 w-full px-3 py-3 rounded-lg transition-all duration-200 group",
                                isActive && !isMobileOpen
                                  ? "md:justify-center"
                                  : "justify-between",
                                isActiveItem
                                  ? "bg-main text-white shadow-sm"
                                  : "text-gray-700 hover:bg-gray-50 hover:text-main",
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <item.icon
                                  size={20}
                                  className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                                />
                                {/* Mobile: always show label; Desktop: only when expanded */}
                                <span
                                  className={cn(
                                    "font-medium text-[14px] truncate",
                                    isActive && !isMobileOpen
                                      ? "hidden"
                                      : "inline",
                                  )}
                                >
                                  {item.label}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                {(!isActive || isMobileOpen) && item.isPro && (
                                  <Link to="/billing-plans">
                                    <CrownSvg />
                                  </Link>
                                )}
                              </div>
                            </button>
                          </div>
                        </TooltipTrigger>

                        {isActive && !isMobileOpen && (
                          <TooltipContent
                            side="right"
                            className="bg-gray-800 text-white text-xs"
                          >
                            {item.label}
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>
                  </li>
                );
              })}

              {/* Telegram Support Link */}
              <li>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href="https://t.me/educoinadmin"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "flex items-center gap-3 w-full px-3 py-3 rounded-lg transition-all duration-200 group text-gray-700 hover:bg-gray-50 hover:text-[#0088CC]",
                          isActive && !isMobileOpen
                            ? "md:justify-center"
                            : "justify-start",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110 w-5 h-5">
                            <Telegram />
                          </div>
                          <span
                            className={cn(
                              "font-medium text-[14px] truncate",
                              isActive && !isMobileOpen ? "hidden" : "inline",
                            )}
                          >
                            EduCoin support
                          </span>
                        </div>
                      </a>
                    </TooltipTrigger>

                    {isActive && !isMobileOpen && (
                      <TooltipContent
                        side="right"
                        className="bg-gray-800 text-white text-xs"
                      >
                        EduCoin support
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              </li>
            </ul>
          </nav>
        </div>

        {(!isActive || isMobileOpen) && user && (
          <div className="p-4">
            <Card className="bg-cardBg shadow-sm py-[13px]">
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <img
                    src={subscription}
                    alt="Subscription"
                    width={64}
                    height={64}
                  />
                  <div>
                    <h2 className="text-[14px] font-medium">Obuna</h2>
                    <p
                      className={cn(
                        "text-[12px]",
                        remainingTime.days > 0
                          ? "text-gray-600"
                          : "text-red-500 font-medium",
                      )}
                    >
                      {remainingTime.days > 0
                        ? "Obunangiz tugashiga:"
                        : "Obunangiz tugagan"}
                    </p>
                  </div>
                </div>

                {remainingTime.days > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="slider w-[135px] h-[8px] rounded-full bg-secondary">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            remainingTime.days < 7 ? "bg-red-500" : "bg-main",
                          )}
                          style={{
                            width: `${Math.min(100, 100)}%`,
                          }}
                        ></div>
                      </div>
                      <h2
                        className={cn(
                          "text-[12px] font-medium",
                          remainingTime.days < 7
                            ? "text-red-500"
                            : "text-gray-800",
                        )}
                      >
                        {remainingTime.formatted}
                      </h2>
                    </div>

                    <div className="flex justify-between items-center">
                      <Link to={"/billing-plans"}>
                        <Button
                          variant="outline"
                          className="bg-white text-black flex items-center gap-2 normal-case"
                        >
                          <RxLightningBolt size={15} />
                          <span>Uzaytirish</span>
                        </Button>
                      </Link>
                      <Link to="/billing-plans">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <path
                            d="M17.5 7.5L17.5 2.5M17.5 2.5H12.5M17.5 2.5L10.8333 9.16667M8.33333 4.16667H6.5C5.09987 4.16667 4.3998 4.16667 3.86502 4.43915C3.39462 4.67883 3.01217 5.06129 2.77248 5.53169C2.5 6.06647 2.5 6.76654 2.5 8.16667V13.5C2.5 14.9001 2.5 15.6002 2.77248 16.135C3.01217 16.6054 3.39462 16.9878 3.86502 17.2275C4.3998 17.5 5.09987 17.5 6.5 17.5H11.8333C13.2335 17.5 13.9335 17.5 14.4683 17.2275C14.9387 16.9878 15.3212 16.6054 15.5608 16.135C15.8333 15.6002 15.8333 14.9001 15.8333 13.5V11.6667"
                            stroke="#6941C6"
                            strokeWidth="1.66667"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-center">
                    <Link to={"/billing-plans"}>
                      <Button className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 normal-case">
                        <RxLightningBolt size={15} />
                        <span>Obunani yangilash</span>
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {(!isActive || isMobileOpen) && !user && (
          <div className="p-4">
            <Card className="bg-cardBg shadow-sm py-[13px]">
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <img
                    src={subscription}
                    alt="Subscription"
                    width={64}
                    height={64}
                  />
                  <div>
                    <h2 className="text-[14px] font-medium">Obuna</h2>
                    <p className="text-[12px] text-gray-600">
                      Sizda faol obuna mavjud emas
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <Link to={"/billing-plans"}>
                    <Button
                      variant="outline"
                      className="bg-main text-white flex items-center gap-2 normal-case hover:bg-main/90"
                    >
                      <RxLightningBolt size={15} />
                      <span>Obuna sotib olish</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Flyout Submenu for Management */}
      <AnimatePresence>
        {showManagementSub && (
          <>
            {/* Backdrop to close when clicking outside */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowManagementSub(false)}
            />
            <motion.div
              initial={{ x: -280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className={cn(
                "fixed top-0 bottom-0 bg-white border-r border-gray-200 shadow-2xl z-50 overflow-hidden w-[240px]",
                isActive ? "left-[72px]" : "left-[280px]",
              )}
            >
              <div className="p-4 flex flex-col h-full">
                <h2 className="text-lg font-semibold mb-4">Menu</h2>
                <nav className="flex-1 w-full py-4 overflow-y-auto scrollbar-hide">
                  <ul className="flex flex-col gap-1">
                    {managementSubItems.map((sub, idx) => {
                      const isSubActive = location.pathname === sub.path;
                      return (
                        <li key={idx}>
                          <button
                            onClick={() => {
                              navigate(sub.path);
                              setShowManagementSub(false);
                              setIsMobileOpen?.(false);
                            }}
                            className={cn(
                              "flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 w-full text-left",
                              isSubActive
                                ? "bg-gray-100 text-black font-semibold shadow-sm"
                                : "text-gray-700 hover:bg-gray-100 hover:text-black",
                            )}
                          >
                            <div className="flex-shrink-0">
                              {sub.icon}
                            </div>
                            <span className="font-medium text-sm">
                              {sub.label}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileOpen?.(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
