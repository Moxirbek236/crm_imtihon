import React, { useMemo } from "react";
import { Check, Minus, RefreshCw } from "lucide-react";
import { useGetGroupCoinAttendanceQuery } from "@/features/student/studentApi";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

interface StudentProfileRightHistoryProps {
  groupId: number;
  studentId: number;
}

// Helper to get attendance display config
const getAttendanceConfig = (
  status: string | null,
  isPresent: boolean | undefined,
  t: any,
) => {
  if (isPresent === true) {
    return {
      bgColor: "bg-green-600",
      icon: Check,
      title: t("Keldi"),
      textColor: "text-white",
    };
  } else {
    // Treat null (not marked) and false (absent) as red if it's past
    return {
      bgColor: "bg-red-500",
      icon: Minus,
      title: isPresent === false ? t("Kelmadi") : t("Yo'qlama qilinmagan"),
      textColor: "text-white",
    };
  }
};

// Function to capitalize month name and translate it
const formatMonthName = (monthYear: string, t: any): string => {
  const [month, year] = monthYear.split(", ");
  const translatedMonth = t(month.toLowerCase());
  const capitalizedMonth =
    translatedMonth.charAt(0).toUpperCase() + translatedMonth.slice(1);
  return `${capitalizedMonth} ${year}`;
};

// Helper function to check if a date is in the future (fixed version)
const isFutureDateCheck = (dateString: string): boolean => {
  const today = new Date();
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const targetDate = new Date(dateString);
  const targetStart = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
  );

  return targetStart > todayStart;
};

// Loading Skeleton Component
function AttendanceTableSkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-3 md:p-4">
                <Skeleton className="h-4 w-24" />
              </th>
              {[...Array(5)].map((_, i) => (
                <th key={i} className="p-3 md:p-4 text-center">
                  <Skeleton className="h-4 w-8 mx-auto" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            <tr>
              <td className="p-3 md:p-4">
                <Skeleton className="h-4 w-16" />
              </td>
              {[...Array(5)].map((_, i) => (
                <td key={i} className="p-3 md:p-4 text-center">
                  <Skeleton className="h-6 w-6 mx-auto rounded-md" />
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3 md:p-4">
                <Skeleton className="h-4 w-12" />
              </td>
              {[...Array(5)].map((_, i) => (
                <td key={i} className="p-3 md:p-4 text-center">
                  <Skeleton className="h-4 w-8 mx-auto" />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="border-t bg-gray-50 p-3 md:p-4">
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
    </div>
  );
}

export default function StudentProfileRightHistory({
  groupId,
  studentId,
}: StudentProfileRightHistoryProps) {
  const { t } = useTranslation();
  const { branchId } = useAuth();

  // Fetch attendance and coin data
  const {
    data: attendanceData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetGroupCoinAttendanceQuery({
    branchId,
    groupId,
    studentId,
  });

  // Process data for display - organize by month
  const monthsData = useMemo(() => {
    if (!attendanceData?.data) {
      return [];
    }

    // Convert data object to array of { monthName, days }
    return Object.entries(attendanceData?.data || {})
      .map(([monthYear, days]) => {
        // Sort days by day number
        const sortedDays = [...days].sort((a, b) => a.day - b.day);

        // Calculate statistics for this month using isPresent (Binary logic requested by user)
        const presentCount = sortedDays.filter(
          (day) => day.isPresent === true,
        ).length;
        const absentCount = sortedDays.filter(
          (day) => day.isPresent === false,
        ).length;
        const totalCoins = sortedDays.reduce((sum, day) => sum + day.coin, 0);

        return {
          monthName: formatMonthName(monthYear, t),
          originalMonthYear: monthYear,
          days: sortedDays,
          stats: {
            presentCount,
            absentCount,
            totalCoins,
          },
        };
      })
      .sort((a, b) => {
        // Sort months chronologically (newest first)
        const parseDate = (monthYearStr: string) => {
          const [month, year] = monthYearStr.split(", ");
          const monthNames = [
            "yanvar",
            "fevral",
            "mart",
            "aprel",
            "may",
            "iyun",
            "iyul",
            "avgust",
            "sentabr",
            "oktabr",
            "noyabr",
            "dekabr",
          ];
          const monthIndex = monthNames.indexOf(month.toLowerCase());
          return new Date(parseInt(year), monthIndex);
        };

        return (
          parseDate(b.originalMonthYear).getTime() -
          parseDate(a.originalMonthYear).getTime()
        );
      });
  }, [attendanceData]);

  // Handle loading state with skeleton
  if (isLoading) {
    return (
      <div className="space-y-4">
        <AttendanceTableSkeleton />
      </div>
    );
  }

  // Handle error state
  if (isError) {
    return (
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm mb-3 md:mb-4 p-4">
        <div className="text-center text-red-600 py-8">
          <p className="font-semibold text-sm md:text-base">
            {t("Davomat ma'lumotlarini yuklashda xatolik")}
          </p>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            {(error as any)?.data?.message ||
              t("Iltimos keyinroq urinib ko'ring")}
          </p>
        </div>
      </div>
    );
  }

  // Handle empty data state
  if (monthsData.length === 0) {
    return (
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm mb-3 md:mb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs md:text-sm text-gray-600">
                <th className="p-3 md:p-4 font-medium">{t("Davomat")}</th>
                <th colSpan={5} className="p-3 md:p-4 text-center">
                  {t("Hozircha davomat ma'lumotlari mavjud emas")}
                </th>
              </tr>
            </thead>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {monthsData.map((monthData, monthIndex) => (
        <div
          key={monthIndex}
          className="border rounded-lg overflow-hidden bg-white shadow-sm"
        >
          {/* Mobile: Scrollable table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px] table-fixed md:table-auto">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs md:text-sm text-gray-600">
                  <th className="w-[120px] min-w-[120px] md:w-1 md:whitespace-nowrap p-3 md:p-4 font-medium sticky left-0 bg-gray-50 z-20 border-r border-gray-100 shadow-[2px_0_5px_rgba(0,0,0,0.05)]">
                    <div className="flex items-center gap-2">
                      {monthData.monthName}
                      <button
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="p-1 hover:bg-gray-200 rounded-md transition-colors"
                        title={t("Yangilash")}
                      >
                        <RefreshCw
                          size={14}
                          className={isFetching ? "animate-spin" : ""}
                        />
                      </button>
                    </div>
                  </th>
                  {monthData.days.map((day) => (
                    <th
                      key={day.date}
                      className="w-[45px] min-w-[45px] md:w-auto p-2 md:p-4 font-medium text-center"
                    >
                      {day.day}
                    </th>
                  ))}
                  <th className="w-full md:hidden p-0"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {/* Attendance Row */}
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="w-[120px] min-w-[120px] md:w-1 md:whitespace-nowrap p-3 md:p-4 text-xs md:text-sm font-medium text-gray-700 sticky left-0 bg-white z-10 border-r border-gray-100 shadow-[2px_0_5px_rgba(0,0,0,0.05)] whitespace-nowrap">
                    {t("Davomat")}
                  </td>
                  {monthData.days.map((day) => {
                    const config = getAttendanceConfig(
                      day.attendance,
                      day.isPresent,
                      t,
                    );
                    const Icon = config.icon;
                    return (
                      <td
                        key={day.date}
                        className="w-[45px] min-w-[45px] md:w-auto p-2 md:p-4 text-center"
                      >
                        <div
                          className={`
                            inline-flex items-center justify-center w-5 h-5 md:w-6 md:h-6 
                            rounded-md transition-all
                            ${config.bgColor}
                          `}
                          title={config.title}
                        >
                          <Icon
                            className={`${config.textColor} w-3 h-3 md:w-4 md:h-4`}
                          />
                        </div>
                      </td>
                    );
                  })}
                  <td className="w-full md:hidden p-0"></td>
                </tr>

                {/* Coin Row */}
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="w-[120px] min-w-[120px] md:w-1 md:whitespace-nowrap p-3 md:p-4 text-xs md:text-sm font-medium text-gray-700 sticky left-0 bg-white z-10 border-r border-gray-100 shadow-[2px_0_5px_rgba(0,0,0,0.05)] whitespace-nowrap">
                    {t("Coin")}
                  </td>
                  {monthData.days.map((day) => (
                    <td
                      key={day.date}
                      className="w-[45px] min-w-[45px] md:w-auto p-2 md:p-4 text-center text-xs md:text-sm text-gray-700"
                    >
                      <div
                        className={`font-medium ${
                          day.coin > 0
                            ? "text-green-600"
                            : day.coin < 0
                              ? "text-red-600"
                              : "text-gray-500"
                        }`}
                      >
                        {day.coin}
                      </div>
                    </td>
                  ))}
                  <td className="w-full md:hidden p-0"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Summary Statistics - Responsive */}
          <div className="border-t bg-gray-50 px-3 md:px-4 py-2 md:py-3 text-xs text-gray-600">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 md:gap-0">
              <div className="flex flex-wrap items-center gap-2 md:gap-4">
                <div
                  className="flex items-center"
                  title={t("Darsda bo'lganlar")}
                >
                  <div className="w-3 h-3 bg-green-600 rounded mr-1.5"></div>
                  <span className="whitespace-nowrap">
                    {t("Darsda")}: {monthData.stats.presentCount}
                  </span>
                </div>
                <div className="flex items-center" title={t("Qatnashmaganlar")}>
                  <div className="w-3 h-3 bg-red-500 rounded mr-1.5"></div>
                  <span className="whitespace-nowrap">
                    {t("Yo'q")}: {monthData.stats.absentCount}
                  </span>
                </div>
              </div>
              <div className="font-medium" title={t("Jami coinlar")}>
                {t("Jami Coin")}: {monthData.stats.totalCoins}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
