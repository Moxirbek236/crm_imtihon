import { useState, useEffect } from "react";
import {
  CreditCard,
  LogOut,
  Plus,
  Search,
  Settings,
  User,
  ChevronDown,
  Users2,
  BookOpen,
  Trophy,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Select } from "../ui/select";
import {
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "../ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Input } from "../ui/input";
import Moon from "../svg/Moon";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "@/features/auth/authSlice";
import ScheduleModal from "../_dashboard/ScheduleModal";
import PaymentAddModal from "../_dashboard/PaymentAddModal";
import Notification from "./Notification";
import { BASE_URL_FILE } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import LessonScheduleModal from "@/modes/private-school/apps/_components/_dashboard/LessonScheduleModal";
import StudentCreate from "../_students/StudentCreate";
import GroupsCreate from "../_groups/GroupsCreate";
import ClassCreate from "@/modes/private-school/apps/_components/classes/ClassCreate";
import StudentCreateSchl from "@/modes/private-school/apps/_components/students/StudentCreateSchl";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useGetAllStudentsQuery,
  useGetSchoolStudentsQuery,
} from "@/features/student/studentApi";
interface NavbarProps {
  setIsMobileOpen?: (value: boolean) => void;
}

export default function Navbar({ setIsMobileOpen }: NavbarProps) {
  const { i18n } = useTranslation();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isSchoolClassModalOpen, setIsSchoolClassModalOpen] = useState(false);
  const [isSchoolStudentModalOpen, setIsSchoolStudentModalOpen] =
    useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, status } = useAuth();

  const { photo = null, role = null, phone = null, name = null } = user || {};

  const getRatingPath = () => {
    if (role === "TEACHER") return "/teacher-coins";
    if (role === "STUDENT" && status === "CENTER") return "/my-coin";
    if (role === "SCHOOL_STUDENT" && status === "PRIVATE") return "/rating";
    return "/management/coin";
  };

  const { data: searchData, isLoading: isSearchLoading } =
    useGetAllStudentsQuery(
      {
        page: 1,
        limit: 10,
        search: debouncedSearchQuery,
        status: "ACTIVE",
      },
      {
        skip: debouncedSearchQuery.length < 2 || status !== "CENTER",
      },
    );

  const { data: schoolSearchData, isLoading: isSchoolSearchLoading } =
    useGetSchoolStudentsQuery(
      {
        page: 1,
        limit: 10,
        search: debouncedSearchQuery,
      },
      {
        skip: debouncedSearchQuery.length < 2 || status !== "PRIVATE",
      },
    );

  useEffect(() => {
    if (
      debouncedSearchQuery.length >= 2 &&
      (status === "CENTER" || status === "PRIVATE")
    ) {
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  }, [debouncedSearchQuery, status]);

  const handleOpenPaymentModal = () => setIsPaymentModalOpen(true);
  const handleClosePaymentModal = () => setIsPaymentModalOpen(false);

  const handleOpenStudentModal = () => setIsStudentModalOpen(true);
  const handleCloseStudentModal = () => setIsStudentModalOpen(false);

  const handleOpenGroupModal = () => setIsGroupModalOpen(true);
  const handleCloseGroupModal = () => setIsGroupModalOpen(false);

  const handleOpenSchoolClassModal = () => setIsSchoolClassModalOpen(true);
  const handleCloseSchoolClassModal = () => setIsSchoolClassModalOpen(false);

  const handleOpenSchoolStudentModal = () => setIsSchoolStudentModalOpen(true);
  const handleCloseSchoolStudentModal = () =>
    setIsSchoolStudentModalOpen(false);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.clear();
    navigate("/login");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement search logic here
  };

  return (
    <div className="w-full bg-transparent">
      <div className="flex items-center justify-between gap-2 md:gap-4">
        {/* Left side - Actions & Search */}
        <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
          {/* Mobile: Logo + Hamburger */}
          {setIsMobileOpen && (
            <div className="flex items-center gap-2 md:hidden flex-shrink-0">
              <Button
                variant="outline"
                size="icon"
                className="bg-white h-9 w-9 rounded-lg border border-gray-200 shadow-sm"
                onClick={() => setIsMobileOpen(true)}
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
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </Button>
            </div>
          )}

          <div className="hidden sm:block">
            {/* Schedule Modal */}
            {status === "CENTER" && <ScheduleModal />}
            {status === "PRIVATE" && <LessonScheduleModal />}
          </div>
          {/* Quick Add Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="bg-white h-10 rounded-lg hover:bg-gray-50 
                transition-colors shadow-sm border border-gray-200 
                hover:border-[#7F56D9] hover:text-[#7F56D9] flex items-center  px-3"
              >
                <Plus className="w-5 h-5" />
                {/* <span>Qo'shish</span> */}
                <ChevronDown className="w-4 h-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48" align="start">
              {status === "PRIVATE" ? (
                <>
                  <DropdownMenuItem
                    onClick={handleOpenSchoolStudentModal}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <User size={16} />
                    <span>Talaba qo'shish</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleOpenSchoolClassModal}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Users2 size={16} />
                    {/* Using Users2 for Class as well, or maybe BookOpen/Home etc. */}
                    <span>{t("NavbarSinfqo'shish")}</span>
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem
                    onClick={handleOpenStudentModal}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <User size={16} />
                    <span>{t("NavbarTalabqo'shish")}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleOpenGroupModal}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Users2 size={16} />
                    <span>{t("NavbarGuruhqo'shish")}</span>
                  </DropdownMenuItem>
                </>
              )}

              <DropdownMenuItem
                onClick={handleOpenPaymentModal}
                className="flex items-center gap-2 cursor-pointer"
              >
                <CreditCard size={16} />
                <span>{t("NavbarTo'lovqo'shish")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Search Bar */}
          <div className="relative w-64 ml-2 max-[1400px]:hidden">
            <form onSubmit={handleSearch}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  if (debouncedSearchQuery.length >= 2 && status === "CENTER") {
                    setShowSearchResults(true);
                  }
                }}
                onBlur={() =>
                  setTimeout(() => setShowSearchResults(false), 200)
                }
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Qidirish..."
                className="pl-10 h-11 bg-white rounded-lg border border-gray-200 
                shadow-sm text-gray-600 text-sm 
                focus:border-[#7F56D9] focus:ring-2 focus:ring-[#7F56D9] focus:ring-opacity-20
                transition-all"
              />
            </form>
            {/* Search Results Dropdown */}
            {showSearchResults && (
              <div className="absolute top-[110%] left-0 w-[400px] max-h-[400px] overflow-y-auto bg-white border border-gray-200 shadow-lg rounded-xl z-50 p-2">
                {isSearchLoading || isSchoolSearchLoading ? (
                  <div className="p-4 text-center text-sm text-gray-500">
                    {t("NavbarQidirilmoqda")}
                  </div>
                ) : (
                  (() => {
                    const students =
                      status === "PRIVATE"
                        ? schoolSearchData?.data || []
                        : searchData?.data || [];
                    return students.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {students.map((student: any) => (
                          <Link
                            key={student.id}
                            to={`/students/${student.id}`}
                            onClick={() => {
                              setShowSearchResults(false);
                              setSearchQuery("");
                            }}
                            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                          >
                            <Avatar className="w-10 h-10 border border-gray-100">
                              <AvatarImage
                                src={
                                  student.photo
                                    ? `${BASE_URL_FILE}/${student.photo}`
                                    : ""
                                }
                                alt={student.fullname}
                                className="object-cover"
                              />
                              <AvatarFallback className="bg-purple-50 text-[#7F56D9] font-medium">
                                {student?.fullname?.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col flex-1 min-w-0">
                              <span className="text-sm font-medium text-gray-900 truncate">
                                {student.fullname}
                              </span>
                              <span className="text-xs text-gray-500 truncate">
                                {student.phone
                                  ? `+${student.phone}`
                                  : t("NavbarTelefonRaqamiYoq")}
                              </span>
                            </div>
                            <div className="flex items-center">
                              {student.groups && student.groups.length > 0 ? (
                                <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md whitespace-nowrap">
                                  {student.groups[0].name}
                                </span>
                              ) : status === "PRIVATE" && student.class ? (
                                <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md whitespace-nowrap">
                                  {student.class?.classNumber}
                                  {student.class?.classLatter}
                                </span>
                              ) : null}
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center text-sm text-gray-500">
                        {t("NavbarTalabaTopilmadi")}
                      </div>
                    );
                  })()
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right side - Settings & Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to={getRatingPath()}
            className="flex items-center justify-center w-10 h-8 sm:w-12 sm:h-9  rounded-lg 
              border  bg-white shadow-xs text-[#e3a812]
              transition-all group"
            title="Coin reytingi"
          >
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5 transition-colors group-hover:scale-110" />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Select
              value={i18n.language}
              onValueChange={(val) => {
                i18n.changeLanguage(val);
                localStorage.setItem("i18nextLng", val);
              }}
            >
              <SelectTrigger
                className="w-[100px] sm:w-[130px] h-9 sm:h-11 bg-white rounded-lg 
            border border-gray-200 shadow-sm text-gray-600 text-xs sm:text-sm
            hover:border-gray-300 transition-colors px-2 sm:px-3"
              >
                <SelectValue placeholder="Til" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="uz">O'zbekcha</SelectItem>
                <SelectItem value="ru">Русский</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notifications */}
          <div className="flex items-center">
            <Notification />
          </div>
          {/* Dark Mode Toggle */}
          <Button
            variant="outline"
            size="icon"
            className="bg-[#394659] hover:bg-[#2d3847] text-white w-9 h-9 sm:w-10 sm:h-10 
            rounded-lg border border-gray-700 items-center justify-center
            transition-colors shadow-sm hidden sm:flex"
            title="Tungi rejim"
          >
            <Moon />
          </Button>

          {/* User Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="focus:outline-none focus:ring-2 focus:ring-[#7F56D9] 
              focus:ring-offset-2 rounded-full transition-all"
              >
                <Avatar
                  className="w-11 h-11 cursor-pointer border-2 border-transparent 
                hover:border-[#7F56D9] transition-all"
                >
                  <AvatarImage
                    src={photo ? `${BASE_URL_FILE}/${photo}` : ""}
                    alt={name || "User avatar"}
                  />
                  <AvatarFallback className="bg-[#7F56D9] text-white font-semibold">
                    {name ? name.charAt(0).toUpperCase() : "?"}
                  </AvatarFallback>
                </Avatar>
              </button>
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
              <Link to="/profile" className="w-full">
                <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
                  <User size={16} className="text-gray-600" />
                  <span>{t("NavbarProfil")}</span>
                </DropdownMenuItem>
              </Link>

              <DropdownMenuItem asChild>
                <Link
                  to="/settings"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Settings size={16} className="text-gray-600" />
                  <span>{t("NavbarSozlamalar")}</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  to="/billing-plans"
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <CreditCard size={16} className="text-gray-600" />
                  <span>{t("NavbarTo'lovrejasi")}</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Logout */}
              <DropdownMenuItem asChild>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-red-600 
                  hover:text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut size={16} />
                  <span>{t("NavbarChiqish")}</span>
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Payment Modal - Faqat ochilganda renderlanadi */}
      {isPaymentModalOpen && (
        <PaymentAddModal
          open={isPaymentModalOpen}
          onClose={handleClosePaymentModal}
        />
      )}

      {/* Student Create Modal - Center - Faqat ochilganda renderlanadi */}
      {isStudentModalOpen && (
        <StudentCreate
          open={isStudentModalOpen}
          setOpen={handleCloseStudentModal}
        />
      )}

      {/* Group Create Modal - Center - Faqat ochilganda renderlanadi */}
      {isGroupModalOpen && (
        <GroupsCreate open={isGroupModalOpen} setOpen={handleCloseGroupModal} />
      )}

      {/* School Class Create Modal - School - Faqat ochilganda renderlanadi */}
      {isSchoolClassModalOpen && (
        <ClassCreate
          open={isSchoolClassModalOpen}
          setOpen={setIsSchoolClassModalOpen}
        />
      )}

      {isSchoolStudentModalOpen && (
        <StudentCreateSchl
          open={isSchoolStudentModalOpen}
          setOpen={setIsSchoolStudentModalOpen}
        />
      )}
    </div>
  );
}
