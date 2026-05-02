// SidebarTeacher.tsx - O'zgartirilgan versiya
import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { RiCheckboxMultipleLine, RiHome6Line } from "react-icons/ri";
import { cn } from "@/lib/utils";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import MingcuteLeft from "@/components/svg/MingcuteLeft";
import Groups from "@/components/svg/Groups";
import { eduCoin } from "@/assets";
// import type { MenuItem, SidebarProps } from "@/lib/types";
import { GrDiamond } from "react-icons/gr";
import CrownSvg from "@/components/svg/Crown";
import { Coins, X } from "lucide-react";
import Students from "@/components/svg/Students";
import Telegram from "@/components/svg/Telegram";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

// interface SidebarTeacherProps extends SidebarProps {
interface SidebarTeacherProps {
  isMobileOpen?: boolean;
  setIsMobileOpen?: (value: boolean) => void;
  isActive?: boolean;
  setIsActive?: (value: boolean) => void;
}

const SidebarTeacher = ({
  isActive,
  setIsActive,
  isMobileOpen = false,
  setIsMobileOpen,
}: SidebarTeacherProps) => {
  const [activeTab, setActiveTab] = useState<string>("Asosiy");
  const navigate = useNavigate();
  const location = useLocation();

  const { status } = useAuth();
  const { t } = useTranslation();

  const isSchl = status === "PRIVATE";

  const menuItems = [
    { icon: RiHome6Line, label: "Asosiy", path: "/", key: "CenterTeacher_Dashboard_Asosiy" },
    {
      icon: Groups,
      label: isSchl ? "Sinflar" : "Guruhlar",
      path: isSchl ? "/classes" : "/groups",
      key: isSchl ? "CenterTeacher_Dashboard_Sinflar" : "CenterTeacher_Dashboard_Guruhlar",
      isPro: false,
    },
    { icon: Coins, label: "Coinlar", path: "/teacher-coins", key: "CenterTeacher_Dashboard_Coinlar" },
    { icon: GrDiamond, label: "Sovg'alar", path: "/gifts", key: "CenterTeacher_Dashboard_Sovg'alar" },
  ];

  const handleMenuClick = (item: any) => {
    setActiveTab(item.key);

    if (item.path) {
      navigate(item.path);
    }

    // Mobile'da menyuni yopish
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  const getActiveTabFromPath = () => {
    const pathname = location.pathname;

    if (pathname === "/") {
      return "CenterTeacher_Dashboard_Asosiy";
    }

    const sortedItems = [...menuItems]
      .filter((item) => item.path && item.path !== "/")
      .sort((a, b) => (b.path?.length || 0) - (a.path?.length || 0));

    for (const item of sortedItems) {
      if (!item.path) continue;

      if (pathname === item.path || pathname.startsWith(item.path + "/")) {
        return item.key;
      }
    }

    return "CenterTeacher_Dashboard_Asosiy";
  };

  const toggleSidebar = (e) => {
    e.stopPropagation();
    const newState = !isActive;
    setIsActive(newState);
    localStorage.setItem("isActive", String(newState));
  };

  useEffect(() => {
    const currentTab = getActiveTabFromPath();
    setActiveTab(currentTab);
  }, [location.pathname]);

  // Mobile'da body scroll'ni bloklash
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileOpen]);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <div
        className={cn(
          "bg-white fixed top-0 left-0 z-50 h-screen border-r border-gray-100 hidden md:flex flex-col justify-between transition-all duration-300 will-change-transform",
          isActive ? "md:w-[72px] w-0" : "md:w-[280px] w-0"
        )}>
        <div className="flex-1 flex flex-col">
          <div className="pt-6 px-4  border-b border-gray-100 flex-shrink-0">
            <div
              className={cn(
                "flex items-center gap-3 relative",
                isActive ? "justify-center mb-0" : "mb-0"
              )}>
              <Link to={"/"} className="flex gap-2 items-center">
                <img
                  src={eduCoin}
                  alt="EduCoin"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
                {!isActive && (
                  <span className="italic font-bold text-[20px] text-main truncate">
                    EduCoin
                  </span>
                )}
              </Link>
              <button
                onClick={toggleSidebar}
                className={cn(
                  "bg-main px-3 py-2 rounded-[6px] w-[30px] h-[30px] flex items-center justify-center absolute z-[999] transition-all duration-300 hover:bg-opacity-90 hover:scale-105",
                  "right-[-32px]"
                )}>
                <MingcuteLeft isActive={isActive} />
              </button>
            </div>
          </div>

          <nav className="flex-1 py-1 overflow-y-auto">
            <ul className="space-y-1 px-3">
              {menuItems.map((item, index) => {
                const isActiveItem = activeTab === item.label;

                return (
                  <li key={index}>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex justify-between">
                            <button
                              onClick={() => handleMenuClick(item)}
                              className={cn(
                                "flex items-center gap-3 w-full px-3 py-3 rounded-lg transition-all duration-200 group",
                                isActive ? "justify-center" : "justify-between",
                                isActiveItem
                                  ? "bg-main text-white shadow-sm"
                                  : "text-gray-700 hover:bg-gray-50 hover:text-main"
                              )}>
                              <div className="flex items-center gap-3">
                                <item.icon
                                  size={20}
                                  className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                                />
                                {!isActive && (
                                  <span className="font-medium text-[14px] truncate">
                                    {t(item.key)}
                                  </span>
                                )}
                              </div>
                              {!isActive && item.isPro && (
                                <Link to="/billing-plans">
                                  <CrownSvg />
                                </Link>
                              )}
                            </button>
                          </div>
                        </TooltipTrigger>

                        {isActive && (
                          <TooltipContent
                            side="right"
                            className="bg-gray-800 text-white text-xs">
                            {t(item.key)}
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
                          isActive ? "justify-center" : "justify-start"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110 w-5 h-5">
                            <Telegram />
                          </div>
                          {!isActive && (
                            <span className="font-medium text-[14px] truncate">
                              EduCoin support
                            </span>
                          )}
                        </div>
                      </a>
                    </TooltipTrigger>

                    {isActive && (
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
      </div>

      {/* Mobile Drawer */}
      <div
        className={cn(
          "fixed top-0 left-0 z-50 h-screen w-[280px] bg-white border-r border-gray-100 flex md:hidden flex-col transition-transform duration-300 ease-in-out",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}>
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="pt-6 px-4 pb-4 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center justify-between mb-6">
              <Link to={"/"} className="flex gap-2 items-center">
                <img
                  src={eduCoin}
                  alt="EduCoin"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
                <span className="italic font-bold text-[20px] text-main truncate">
                  EduCoin
                </span>
              </Link>

              <button
                onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-600" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-1 overflow-y-auto">
            <ul className="space-y-1 px-3">
              {menuItems.map((item, index) => {
                const isActiveItem = activeTab === item.label;

                return (
                  <li key={index}>
                    <button
                      onClick={() => handleMenuClick(item)}
                      className={cn(
                        "flex items-center justify-between gap-3 w-full px-3 py-3 rounded-lg transition-all duration-200 group",
                        isActiveItem
                          ? "bg-main text-white shadow-sm"
                          : "text-gray-700 hover:bg-gray-50 hover:text-main"
                      )}>
                      <div className="flex items-center gap-3">
                        <item.icon
                          size={20}
                          className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                        />
                        <span className="font-medium text-[14px] truncate">
                          {t(item.key)}
                        </span>
                      </div>
                      {item.isPro && (
                        <Link
                          to="/billing-plans"
                          onClick={(e) => e.stopPropagation()}>
                          <CrownSvg />
                        </Link>
                      )}
                    </button>
                  </li>
                );
              })}

              {/* Telegram Support Link - Mobile */}
              <li>
                <a
                  href="https://t.me/educoinadmin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 w-full px-3 py-3 rounded-lg transition-all duration-200 group text-gray-700 hover:bg-gray-50 hover:text-[#0088CC]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110 w-5 h-5">
                      <Telegram />
                    </div>
                    <span className="font-medium text-[14px] truncate">
                      EduCoin support
                    </span>
                  </div>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
};

export default SidebarTeacher;
