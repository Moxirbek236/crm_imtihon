import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { eduCoin } from "@/assets";
import { ChevronLeft, ChevronRight, RefreshCw, Eye, X } from "lucide-react";
import {
  useGetCoinRatingByBranchQuery,
  useGetSchoolStudentRatingQuery,
} from "@/features/coin-category/coinApi";
import { useGetSchoolTeacherMyClassesQuery } from "@/features/teacher/teacherApi";
import { useGetAllGroupsQuery } from "@/features/group/groupApi";
import { useState } from "react";
import { BASE_URL_FILE } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface RatingItem {
  id: number;
  fullName?: string;
  fullname?: string;
  result?: number;
  coins?: number;
  photo?: string | null;
  branchName?: string;
  role?: string;
  totalPlus?: number;
  totalMinus?: number;
}

type TabType = "STUDENT" | "TEACHER";

export default function RatingsTeachersStudents() {
  const { branchId, user, userId, role } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("STUDENT");
  const [currentPage, setCurrentPage] = useState(1);
  // Filter state
  const [teacherFilter, setTeacherFilter] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const limit = 10;
  const isSchool = user?.status === "PRIVATE";
  const isTeacher = role === "TEACHER";
  const { t } = useTranslation();

  const activeTeacherId = teacherFilter ? Number(userId) : undefined;

  // School teacher sinflari
  const { data: myClassesData } = useGetSchoolTeacherMyClassesQuery(
    { branchId: Number(branchId), teacherId: Number(userId) },
    { skip: !branchId || !userId || !isTeacher || !isSchool },
  );
  const myClasses: { id: number; name?: string; classNumber?: number; classLatter?: string }[] =
    myClassesData?.data || [];

  // Center teacher guruhlari
  const { data: myGroupsData } = useGetAllGroupsQuery(
    { branchId: Number(branchId), teacherId: Number(userId), limit: 100 },
    { skip: !branchId || !userId || !isTeacher || isSchool },
  );
  const myGroups: { id: number; name: string }[] = myGroupsData?.data || [];

  // O'quvchilar reytingi (Center)
  const {
    data: studentData,
    isLoading: studentLoading,
    isError: studentError,
    isFetching: studentFetching,
    refetch: refetchStudent,
  } = useGetCoinRatingByBranchQuery(
    {
      branchId: Number(branchId),
      type: "STUDENT",
      page: currentPage,
      limit,
      teacherId: activeTeacherId,
      groupId: selectedGroupId ?? undefined,
    },
    {
      skip: !branchId || activeTab !== "STUDENT" || isSchool,
    },
  );

  // O'quvchilar reytingi (School)
  const {
    data: schoolStudentData,
    isLoading: schoolStudentLoading,
    isError: schoolStudentError,
    isFetching: schoolStudentFetching,
    refetch: refetchSchoolStudent,
  } = useGetSchoolStudentRatingQuery(
    {
      branchId: Number(branchId),
      page: currentPage,
      limit,
      teacherId: activeTeacherId,
      classId: selectedClassId ?? undefined,
    },
    {
      skip: !branchId || activeTab !== "STUDENT" || !isSchool,
    },
  );

  // Ustozlar reytingi
  const {
    data: teacherData,
    isLoading: teacherLoading,
    isError: teacherError,
    isFetching: teacherFetching,
    refetch: refetchTeacher,
  } = useGetCoinRatingByBranchQuery(
    {
      branchId: Number(branchId),
      type: "TEACHER",
      page: currentPage,
      limit,
    },
    {
      skip: !branchId || activeTab !== "TEACHER",
    },
  );

  const getCurrentState = () => {
    if (activeTab === "STUDENT") {
      if (isSchool) {
        return {
          data: schoolStudentData,
          isLoading: schoolStudentLoading,
          isError: schoolStudentError,
          isFetching: schoolStudentFetching,
          refetch: refetchSchoolStudent,
        };
      }
      return {
        data: studentData,
        isLoading: studentLoading,
        isError: studentError,
        isFetching: studentFetching,
        refetch: refetchStudent,
      };
    }
    return {
      data: teacherData,
      isLoading: teacherLoading,
      isError: teacherError,
      isFetching: teacherFetching,
      refetch: refetchTeacher,
    };
  };

  const {
    data: currentData,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = getCurrentState();

  const displayedData = currentData?.data || [];

  const ratings: RatingItem[] = displayedData.map((item: any) => ({
    ...item,
    id: item.id,
    fullName: item.fullName || item.fullname,
    result: item.result ?? item.coinSum ?? item.coins ?? 0,
    photo: item.photo,
  }));

  const totalItems =
    currentData?.meta?.total ||
    currentData?.pagination?.total ||
    currentData?.total ||
    ratings.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;

  const handleTabChange = (tab: TabType) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
      setCurrentPage(1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const getDisplayValues = (item: RatingItem) => {
    const fullName = item.fullName || item.fullname || t("CenterTeacher_Dashboard_Noma'lum");
    const photo = item.photo;
    const value = item.result ?? item.coins ?? 0;
    return { fullName, photo, value };
  };

  const handleViewDetails = (item: RatingItem) => {
    const { fullName } = getDisplayValues(item);
    const encodedName = encodeURIComponent(fullName);
    navigate(
      `/teacher-coins/user-history/${item.id}?type=${activeTab}&name=${encodedName}`,
    );
  };

  const tabs = [
    { key: "STUDENT" as const, label: t("CenterTeacher_Dashboard_O'quvchilar ro'yxati") },
    { key: "TEACHER" as const, label: t("CenterTeacher_Dashboard_Ustozlar ro'yxati") },
  ];

  return (
    <div className="bg-white rounded-lg p-3 sm:p-6 flex flex-col max-h-[calc(100vh-100px)]">
      {/* HEADER */}
      <div className="flex-none mb-3 sm:mb-4">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-base sm:text-xl font-semibold text-gray-900">
            {activeTab === "TEACHER"
              ? t("CenterTeacher_Dashboard_Ustozlar reytingi")
              : t("CenterTeacher_Dashboard_O'quvchilar reytingi")}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-8 w-8 p-0"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`py-2.5 sm:py-3 px-3 sm:px-6 text-xs sm:text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === tab.key
                ? "text-indigo-600"
                : "text-gray-500 hover:text-gray-700"
                }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
              )}
            </button>
          ))}
        </div>

        {/* Filter — faqat TEACHER uchun, STUDENT tab da */}
        {isTeacher && activeTab === "STUDENT" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {/* Teacher filter */}
            <button
              onClick={() => {
                setTeacherFilter((prev) => !prev);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all flex items-center gap-2 cursor-pointer  ${teacherFilter
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-gray-700 border-gray-300 hover:border-indigo-500 hover:text-indigo-600"
                }`}
            >
              {t("O'zim bo'yicha")}
              {teacherFilter && <X size={14} />}
            </button>

            {/* School teacher: sinf bo'yicha select */}
            {isSchool && myClasses.length > 0 && (
              <select
                value={selectedClassId ?? ""}
                onChange={(e) => {
                  setSelectedClassId(e.target.value ? Number(e.target.value) : null);
                  setCurrentPage(1);
                }}
                className="text-xs border border-gray-300 rounded-full px-3 py-1.5 outline-none focus:border-indigo-500 bg-white text-gray-700 cursor-pointer"
              >
                <option value="">{t("Barcha sinflar")}</option>
                {myClasses.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name ?? `${cls.classNumber}${cls.classLatter ?? ""}`}
                  </option>
                ))}
              </select>
            )}

            {/* Center teacher: guruh bo'yicha select */}
            {!isSchool && myGroups.length > 0 && (
              <select
                value={selectedGroupId ?? ""}
                onChange={(e) => {
                  setSelectedGroupId(e.target.value ? Number(e.target.value) : null);
                  setCurrentPage(1);
                }}
                className="text-xs border border-gray-300 rounded-full px-3 py-1.5 outline-none focus:border-indigo-500 bg-white text-gray-700 cursor-pointer"
              >
                <option value="">{t("Barcha guruhlar")}</option>
                {myGroups.map((grp) => (
                  <option key={grp.id} value={grp.id}>
                    {grp.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      {/* TABLE SECTION */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="border rounded-lg flex flex-col overflow-hidden">
          <div className="overflow-y-auto min-h-0">
            <table className="w-full border-collapse table-fixed">
              <thead className="bg-gray-50 border-b sticky top-0 z-10">
                <tr className="text-[10px] sm:text-xs text-gray-600">
                  <th className="px-2 sm:px-4 py-2.5 sm:py-3 font-medium text-left w-10 sm:w-16 bg-gray-50">
                    TOP
                  </th>
                  <th className="px-2 sm:px-4 py-2.5 sm:py-3 font-medium text-left bg-gray-50">
                    {t("CenterTeacher_Dashboard_Ism Familiya")}
                  </th>
                  <th className="px-2 sm:px-4 py-2.5 sm:py-3 font-medium text-right w-16 sm:w-24 bg-gray-50">
                    {t("CenterTeacher_Dashboard_Coin")}
                  </th>
                  <th className="px-1 sm:px-4 py-2.5 sm:py-3 font-medium text-center w-10 sm:w-28 bg-gray-50">
                    {t("CenterTeacher_Dashboard_Amal")}
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {isLoading && (
                  <>
                    {Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index}>
                        <td className="px-2 sm:px-4 py-3">
                          <div className="w-5 sm:w-6 h-4 bg-gray-200 rounded animate-pulse" />
                        </td>
                        <td className="px-2 sm:px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gray-200 rounded-full animate-pulse flex-shrink-0" />
                            <div className="w-20 sm:w-28 h-4 bg-gray-200 rounded animate-pulse" />
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 py-3">
                          <div className="w-10 sm:w-14 h-4 bg-gray-200 rounded animate-pulse ml-auto" />
                        </td>
                        <td className="px-1 sm:px-4 py-3">
                          <div className="w-5 sm:w-6 h-5 sm:h-6 bg-gray-200 rounded animate-pulse mx-auto" />
                        </td>
                      </tr>
                    ))}
                  </>
                )}

                {isError && (
                  <tr>
                    <td colSpan={4} className="py-8 sm:py-12 text-center">
                      <div className="text-red-500 text-xs sm:text-sm mb-3">
                        {t("CenterTeacher_Dashboard_Ma'lumotlarni yuklashda xatolik!")}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refetch()}
                      >
                        {t("CenterTeacher_Dashboard_Qayta urinish")}
                      </Button>
                    </td>
                  </tr>
                )}

                {!isLoading && !isError && ratings.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 sm:py-12 text-center text-gray-500 text-xs sm:text-sm"
                    >
                      {t("CenterTeacher_Dashboard_Ma'lumot topilmadi")}
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  !isError &&
                  ratings.map((item, index) => {
                    const { fullName, photo, value } = getDisplayValues(item);
                    const rank = (currentPage - 1) * limit + index + 1;

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-2 sm:px-4 py-2.5 sm:py-3">
                          <span
                            className={`text-xs sm:text-sm font-semibold ${rank <= 3 ? "text-white bg-indigo-600 w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-sm" : "text-gray-700"}`}
                          >
                            {rank}
                          </span>
                        </td>
                        <td className="px-2 sm:px-4 py-2.5 sm:py-3">
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border border-gray-200 flex-shrink-0">
                              {photo ? (
                                <AvatarImage
                                  src={`${BASE_URL_FILE}/${photo}`}
                                  className="object-cover"
                                />
                              ) : null}
                              <AvatarFallback className="bg-gray-100 text-gray-600 text-[10px] sm:text-xs">
                                {fullName?.charAt(0)?.toUpperCase() || "?"}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs sm:text-sm font-medium text-gray-900 truncate block">
                              {fullName}
                            </span>
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 py-2.5 sm:py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <img src={eduCoin} alt="coin" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span
                              className={`text-xs sm:text-sm font-semibold ${value > 0 ? "text-green-600" : value < 0 ? "text-red-600" : "text-gray-600"}`}
                            >
                              {value > 0 ? `+${value}` : value}
                            </span>
                          </div>
                        </td>
                        <td className="px-1 sm:px-4 py-2.5 sm:py-3">
                          <div className="flex items-center justify-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDetails(item)}
                              className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                            >
                              <Eye size={14} className="sm:w-4 sm:h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {!isLoading && !isError && ratings.length > 0 && totalPages > 1 && (
            <div className="flex-none border-t border-gray-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3">
              <div className="flex items-center justify-between">
                <div className="text-[10px] sm:text-xs text-gray-600">
                  {t("CenterTeacher_Dashboard_Sahifa")} {currentPage} / {totalPages}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1 || isFetching}
                    className="h-7 w-7 p-0"
                  >
                    <ChevronLeft size={14} />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages || isFetching}
                    className="h-7 w-7 p-0"
                  >
                    <ChevronRight size={14} />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div >
  );
}
