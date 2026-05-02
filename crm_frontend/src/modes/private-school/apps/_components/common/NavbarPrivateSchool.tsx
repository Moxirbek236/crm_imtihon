import { useState } from "react";
import { CreditCard, LogOut, Settings, User } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Moon from "@/components/svg/Moon";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "@/features/auth/authSlice";
import ScheduleModal from "@/components/_dashboard/ScheduleModal";
import { RiMenu3Line } from "react-icons/ri";
import { BASE_URL_FILE } from "@/lib/constants";
import Notification from "@/components/common/Notification";
import { useAuth } from "@/contexts/AuthContext";
import { eduCoin } from "@/assets";
import { useTranslation } from "react-i18next";

interface NavbarPrivateSchoolProps {
  setIsMobileOpen?: (value: boolean) => void;
}

export default function NavbarPrivateSchool({ setIsMobileOpen }: NavbarPrivateSchoolProps) {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useAuth();

  // ⚙️ Safe destructuring (if data exists)
  const { photo, role, name } = user;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="w-full bg-transparent mb-2">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <Link to={"/"} className="flex md:hidden gap-2 items-center">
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
        <div className="hidden md:flex items-center gap-3">
          <ScheduleModal />
        </div>

        {/* Right side - Mobile */}
        <div className="flex md:hidden items-center gap-2">
          <Notification />

          {/* Avatar - Mobile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="w-9 h-9 cursor-pointer">
                <AvatarImage
                  src={
                    photo
                      ? `${BASE_URL_FILE}/${photo}`
                      : ""
                  }
                  alt="avatar"
                />
                <AvatarFallback>
                  {name ? name.charAt(0).toUpperCase() : "?"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>{t("SchoolTeacher_Dashboard_My Account")}</DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem className="flex items-center gap-2">
                <User size={16} className="text-gray-600" />
                {t("SchoolTeacher_Dashboard_Profile")}
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link to="/settings" className="flex items-center gap-2">
                  <Settings size={16} className="text-gray-600" />
                  {t("SchoolTeacher_Dashboard_Settings")}
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link to="/billing-plans" className="flex items-center gap-2">
                  <CreditCard size={16} className="text-gray-600" />
                  {t("SchoolTeacher_Dashboard_Billing")}
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Language selector - Mobile */}
              <DropdownMenuItem asChild>
                <div className="px-2 py-1">
                  <Select 
                    value={i18n.language} 
                    onValueChange={(val) => {
                      i18n.changeLanguage(val);
                      localStorage.setItem("i18nextLng", val);
                    }}
                  >
                    <SelectTrigger className="w-full h-9 bg-white rounded-lg border text-gray-600 text-sm">
                      <SelectValue placeholder={t("SchoolTeacher_Dashboard_Til")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="uz">O'zbekcha</SelectItem>
                      <SelectItem value="ru">Русский</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem asChild>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-red-600"
                >
                  <LogOut size={16} />
                  {t("SchoolTeacher_Dashboard_Logout")}
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            onClick={() => setIsMobileOpen && setIsMobileOpen(true)}
            className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <RiMenu3Line className="text-2xl font-bold" />
          </button>
        </div>

        {/* Right side - Desktop */}
        <div className="hidden md:flex items-center gap-3">
          <Select 
            value={i18n.language} 
            onValueChange={(val) => {
              i18n.changeLanguage(val);
              localStorage.setItem("i18nextLng", val);
            }}
          >
            <SelectTrigger className="w-[130px] h-11 bg-white rounded-lg border-none shadow-none text-gray-600 text-base">
              <SelectValue placeholder={t("SchoolTeacher_Dashboard_Til")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="uz">O'zbekcha</SelectItem>
              <SelectItem value="ru">Русский</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>

          <Notification />

          <Button
            variant="outline"
            size="icon"
            className="bg-[#394659] text-white w-9 h-9 border border-white flex items-center justify-center"
          >
            <Moon />
          </Button>

          {/* Avatar & dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="ml-2 w-11 h-11 cursor-pointer">
                <AvatarImage
                  src={
                    photo
                      ? `${BASE_URL_FILE}/${photo}`
                      : ""
                  }
                  alt="avatar"
                />
                <AvatarFallback>
                  {name ? name.charAt(0).toUpperCase() : "?"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-48">
              <DropdownMenuLabel>{t("SchoolTeacher_Dashboard_My Account")}</DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem className="flex items-center gap-2">
                <User size={16} className="text-gray-600" />
                {t("SchoolTeacher_Dashboard_Profile")}
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link to="/settings" className="flex items-center gap-2">
                  <Settings size={16} className="text-gray-600" />
                  {t("SchoolTeacher_Dashboard_Settings")}
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link to="/billing-plans" className="flex items-center gap-2">
                  <CreditCard size={16} className="text-gray-600" />
                  {t("SchoolTeacher_Dashboard_Billing")}
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-red-600"
                >
                  <LogOut size={16} />
                  {t("SchoolTeacher_Dashboard_Logout")}
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}