import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { eduCoin } from "@/assets";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentCoinsQuery } from "@/features/student/studentApi";
import { useGetTeacherCoinsQuery } from "@/features/teacher/teacherApi";
import { useGetSchoolStudentCoinsQuery } from "@/features/coin-category/coinApi";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

type TabType = "RECEIVED" | "SPENT";

export default function UserCoinHistoryPage() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [searchParams] = useSearchParams();
  const { branchId, user } = useAuth();
  const isSchool = user?.status === "PRIVATE";
  const { t } = useTranslation();

  const userType = (searchParams.get("type") || "STUDENT") as
    | "STUDENT"
    | "TEACHER"
    | "SCHOOL_STUDENT";
  const userName =
    searchParams.get("name") || t("CenterTeacher_Dashboard_Noma'lum");

  const [activeTab, setActiveTab] = useState<TabType>("RECEIVED");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const queryType =
    userType === "STUDENT" || userType === "SCHOOL_STUDENT"
      ? activeTab === "RECEIVED"
        ? "PLUS"
        : "MINUS"
      : activeTab === "RECEIVED"
        ? "RECEIVED"
        : "SPENT";

  const {
    data: studentData,
    isLoading: studentLoading,
    isError: studentError,
    isFetching: studentFetching,
    refetch: refetchStudent,
  } = useGetStudentCoinsQuery(
    {
      id: Number(userId),
      type: queryType as "RECEIVED" | "SPENT",
      branchId: Number(branchId),
      page: currentPage,
      limit,
    },
    { skip: !userId || !branchId || userType !== "STUDENT" || isSchool },
  );

  const {
    data: teacherData,
    isLoading: teacherLoading,
    isError: teacherError,
    isFetching: teacherFetching,
    refetch: refetchTeacher,
  } = useGetTeacherCoinsQuery(
    {
      id: Number(userId),
      type: queryType as "RECEIVED" | "GIVEN" | "SPENT",
      branchId: Number(branchId),
      page: currentPage,
      limit,
    },
    { skip: !userId || !branchId || userType !== "TEACHER" },
  );

  const {
    data: schoolStudentData,
    isLoading: schoolStudentLoading,
    isError: schoolStudentError,
    isFetching: schoolStudentFetching,
    refetch: refetchSchoolStudent,
  } = useGetSchoolStudentCoinsQuery(
    {
      id: Number(userId),
      type: queryType,
      branchId: Number(branchId),
      page: currentPage,
      limit,
    },
    {
      skip:
        !userId ||
        !branchId ||
        (userType !== "SCHOOL_STUDENT" &&
          (userType !== "STUDENT" || !isSchool)),
    },
  );

  const getCurrentState = () => {
    let sourceData: any = null;
    let isLoading = false;
    let isError = false;
    let isFetching = false;
    let refetch = () => {};

    if (userType === "STUDENT") {
      if (isSchool) {
        sourceData = schoolStudentData;
        isLoading = schoolStudentLoading;
        isError = schoolStudentError;
        isFetching = schoolStudentFetching;
        refetch = refetchSchoolStudent;
      } else {
        sourceData = studentData;
        isLoading = studentLoading;
        isError = studentError;
        isFetching = studentFetching;
        refetch = refetchStudent;
      }
    } else if (userType === "SCHOOL_STUDENT") {
      sourceData = schoolStudentData;
      isLoading = schoolStudentLoading;
      isError = schoolStudentError;
      isFetching = schoolStudentFetching;
      refetch = refetchSchoolStudent;
    } else {
      sourceData = teacherData;
      isLoading = teacherLoading;
      isError = teacherError;
      isFetching = teacherFetching;
      refetch = refetchTeacher;
    }

    const transactions =
      sourceData?.data || (Array.isArray(sourceData) ? sourceData : []);
    const pagination = sourceData?.pagination;
    const total = pagination?.total || transactions.length;

    return {
      data: transactions,
      total,
      isLoading,
      isError,
      isFetching,
      refetch,
    };
  };

  const {
    data: transactions,
    total: totalItems,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = getCurrentState();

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

  const tabs = [
    {
      key: "RECEIVED" as const,
      label: t("CenterTeacher_Dashboard_Olingan coinlar"),
    },
    {
      key: "SPENT" as const,
      label: t("CenterTeacher_Dashboard_Ayrilgan coinlar"),
    },
  ];

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4 sm:mb-6"
      >
        <ArrowLeft size={18} />
        <span className="text-sm font-medium">
          {t("CenterTeacher_Dashboard_Ortga")}
        </span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-1">
        <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
          {t("CenterTeacher_Dashboard_Tarix")}
        </h1>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
          <span className="truncate max-w-[180px] sm:max-w-none">
            {userName}
          </span>
          <span>•</span>
          <span className="whitespace-nowrap">
            {userType === "STUDENT" || userType === "SCHOOL_STUDENT"
              ? t("CenterTeacher_Dashboard_O'quvchi")
              : t("CenterTeacher_Dashboard_Ustoz")}
          </span>
        </div>
      </div>

      <div className="flex border-b border-gray-200 mb-4 sm:mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`py-2.5 sm:py-3 px-3 sm:px-6 text-[13px] sm:text-sm font-medium transition-colors relative ${
              activeTab === tab.key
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
        <div className="ml-auto flex items-center">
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
      </div>

      <div className="bg-[#F9FAFB] rounded-lg p-3 sm:p-6 min-h-[400px]">
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg p-4 border border-gray-100 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full" />
                    <div className="space-y-2">
                      <div className="w-32 h-4 bg-gray-200 rounded" />
                      <div className="w-24 h-3 bg-gray-200 rounded" />
                    </div>
                  </div>
                  <div className="w-12 h-5 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-red-500 text-sm mb-3">
              {t("CenterTeacher_Dashboard_Ma'lumotlarni yuklashda xatolik!")}
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              {t("CenterTeacher_Dashboard_Qayta urinish")}
            </Button>
          </div>
        )}

        {!isLoading && !isError && transactions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-gray-500 text-sm">
              {activeTab === "RECEIVED"
                ? t("CenterTeacher_Dashboard_Olingan coinlar mavjud emas")
                : t("CenterTeacher_Dashboard_Ayrilgan coinlar mavjud emas")}
            </div>
          </div>
        )}

        {!isLoading && !isError && transactions.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {transactions.map((t: any, index: number) => {
                const isPositive = activeTab === "RECEIVED";
                return (
                  <div
                    key={t.id || index}
                    className="bg-white rounded-lg px-3 sm:px-4 py-3 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                        <div
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isPositive
                              ? "bg-green-50 text-green-600"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {isPositive ? (
                            <CheckCircle size={18} className="sm:w-5 sm:h-5" />
                          ) : (
                            <XCircle size={18} className="sm:w-5 sm:h-5" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] sm:text-sm font-medium text-gray-900 line-clamp-1 flex gap-2">
                            {t.coinCategory?.reason_uz ||
                              t.category ||
                              t.reason ||
                              "-"}
                          </div>
                          <div className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                            {t.createdAt
                              ? `${formatDate(t.createdAt)} ${formatTime(t.createdAt)}`
                              : "-"}
                          </div>
                          {(t.giverTeacher?.fullname || t.giverUser?.name) && (
                            <div className="text-[11px] sm:text-xs text-indigo-500 truncate mt-0.5 ">
                              {t.giverTeacher?.fullname || t.giverUser?.name}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-1 sm:gap-2 flex-shrink-0">
                        <div className="flex items-center">
                          {" "}
                          <img
                            src={eduCoin}
                            alt="coin"
                            className="w-4 h-4 sm:w-5 sm:h-5"
                          />
                          <span
                            className={`text-base sm:text-lg font-semibold ${
                              isPositive ? "text-green-600" : "text-red-600"
                            }`}
                          >
                            {isPositive
                              ? `+${t.count}`
                              : `-${Math.abs(t.count)}`}
                          </span>
                        </div>
                        <span>
                          {userType === "SCHOOL_STUDENT" ? (
                            <Badge className="text-white rounded-sm bg-indigo-500">
                              {t?.subject?.name || "Boshqa"}
                            </Badge>
                          ) : (
                            ""
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-gray-600">
                {t("CenterTeacher_Dashboard_Sahifa")} {currentPage} /{" "}
                {totalPages} ({totalItems}{" "}
                {t("CenterTeacher_Dashboard_ta o'quvchi")})
              </div>
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft size={16} />
                  </Button>

                  {Array.from({ length: Math.min(5, totalPages) }).map(
                    (_, index) => {
                      let displayPage = index + 1;
                      if (totalPages > 5) {
                        if (currentPage <= 3) {
                          displayPage = index + 1;
                        } else if (currentPage >= totalPages - 2) {
                          displayPage = totalPages - 4 + index;
                        } else {
                          displayPage = currentPage - 2 + index;
                        }
                      }

                      if (displayPage > totalPages || displayPage < 1)
                        return null;

                      return (
                        <Button
                          key={displayPage}
                          variant={
                            currentPage === displayPage ? "default" : "outline"
                          }
                          size="sm"
                          onClick={() => setCurrentPage(displayPage)}
                          className={`h-8 w-8 p-0 text-xs sm:text-sm ${
                            currentPage === displayPage
                              ? "bg-indigo-600 text-white"
                              : ""
                          }`}
                        >
                          {displayPage}
                        </Button>
                      );
                    },
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight size={16} />
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
