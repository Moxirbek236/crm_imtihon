import { CreditCard, LogOut, Settings, User, Trophy } from "lucide-react";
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

interface NavbarTeacherProps {
  setIsMobileOpen?: (value: boolean) => void;
}

export default function NavbarStudent({ setIsMobileOpen }: NavbarTeacherProps) {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useAuth();

  // ⚙️ Safe destructuring (fallback bilan)
  const photo = user?.photo || null;
  const role = user?.role || "";
  const name = user?.name || "";
  const phone = user?.phone || "";
  const status = user?.status || "";

  const getRatingPath = () => {
    if (role === "SCHOOL_STUDENT" && status === "PRIVATE") return "/rating";
    return "/my-coin";
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="w-full bg-transparent mb-2">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <Link to={"/"} className="flex md:hidden gap-1.5 items-center flex-shrink-0">
          <img
            src={eduCoin}
            alt="EduCoin"
            width={28}
            height={28}
            className="flex-shrink-0"
          />
          <span className="italic font-bold text-[18px] text-main truncate">
            EduCoin
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-3">
          {/* <ScheduleModal /> */}
        </div>

        {/* Right side - Mobile */}
        <div className="flex md:hidden items-center gap-1 justify-end flex-1 ml-2">
          <Link
            to={getRatingPath()}
            className="flex items-center justify-center w-8 h-8 bg-[#FEFCE8] rounded-lg 
              border border-[#e3a812] text-[#e3a812]
              transition-all group"
            title="Reyting"
          >
            <Trophy className="w-3.5 h-3.5 transition-colors group-hover:scale-110" />
          </Link>

          <Select 
            value={i18n.language} 
            onValueChange={(val) => {
              i18n.changeLanguage(val);
              localStorage.setItem("i18nextLng", val);
              localStorage.setItem("language", val);
            }}
          >
            <SelectTrigger className="w-[90px] h-8 bg-white rounded-lg border-none shadow-none text-gray-600 text-xs px-1.5">
              <SelectValue placeholder="Til" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="uz">O'zbekcha</SelectItem>
              <SelectItem value="ru">Русский</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>

          <Notification />

          {/* Avatar - Mobile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="w-9 h-9 cursor-pointer">
                <AvatarImage
                  src={photo ? `${BASE_URL_FILE}/${photo}` : ""}
                  alt="avatar"
                />
                <AvatarFallback>
                  {name ? name.charAt(0).toUpperCase() : "?"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-56" align="end">
              {/* User Info Header */}
              <div className="px-2 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-900">
                  {name || "Foydalanuvchi"}
                </p>
                {phone && <p className="text-xs text-gray-500 mt-1">{phone}</p>}
                {role && (
                  <p className="text-xs text-[#7F56D9] font-medium mt-1 capitalize">
                    {role}
                  </p>
                )}
              </div>

              <DropdownMenuSeparator />

              {/* Menu Items */}
              <DropdownMenuItem
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => navigate("/profile")}
              >
                <User size={16} className="text-gray-600" />
                <span>{t("Profil")}</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Logout */}
              <DropdownMenuItem asChild>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-red-600 
                  hover:text-red-700 hover:bg-red-50 cursor-pointer">
                  <LogOut size={16} />
                  <span>{t("CenterTeacher_Dashboard_Chiqish")}</span>
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            onClick={() => setIsMobileOpen && setIsMobileOpen(true)}
            className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <RiMenu3Line className="text-2xl font-bold" />
          </button>
        </div>

        {/* Right side - Desktop */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to={getRatingPath()}
            className="flex items-center justify-center w-11 h-11 bg-[#FEFCE8] rounded-lg 
              border border-[#e3a812] text-[#e3a812]
              transition-all group"
            title="Reyting"
          >
            <Trophy className="w-5 h-5 transition-colors group-hover:scale-110" />
          </Link>

          <Select 
            value={i18n.language} 
            onValueChange={(val) => {
              i18n.changeLanguage(val);
              localStorage.setItem("i18nextLng", val);
              localStorage.setItem("language", val);
            }}
          >
            <SelectTrigger className="w-[130px] h-11 bg-white rounded-lg border-none shadow-none text-gray-600 text-base">
              <SelectValue placeholder="Til" />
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
            className="bg-[#394659] text-white w-9 h-9 border border-white flex items-center justify-center">
            <Moon />
          </Button>

          {/* Avatar & dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="ml-2 w-11 h-11 cursor-pointer">
                <AvatarImage
                  src={photo ? `${BASE_URL_FILE}/${photo}` : ""}
                  alt="avatar"
                />
                <AvatarFallback>
                  {name ? name.charAt(0).toUpperCase() : "?"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-56" align="end">
              {/* User Info Header */}
              <div className="px-2 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-900">
                  {name || "Foydalanuvchi"}
                </p>
                {phone && <p className="text-xs text-gray-500 mt-1">{phone}</p>}
                {role && (
                  <p className="text-xs text-[#7F56D9] font-medium mt-1 capitalize">
                    {role}
                  </p>
                )}
              </div>

              <DropdownMenuSeparator />
              {/* Menu Items */}
              <DropdownMenuItem
                className="flex items-center gap-2 cursor-pointer w-full"
                onClick={() => navigate("/profile")}
              >
                <User size={16} className="text-gray-600" />
                <span>{t("Profil")}</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Logout */}
              <DropdownMenuItem asChild>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-red-600 
                  hover:text-red-700 hover:bg-red-50 cursor-pointer">
                  <LogOut size={16} />
                  <span>{t("CenterTeacher_Dashboard_Chiqish")}</span>
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
