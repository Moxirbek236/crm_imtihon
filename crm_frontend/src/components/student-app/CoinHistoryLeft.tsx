import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentByIdQuery } from "@/features/student/studentApi";
import { useGetGroupRatingQuery } from "@/features/coin-category/coinApi";
import { Spinner } from "@/components/ui/spinner";
import { eduCoin } from "@/assets";
import { RefreshCw, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BASE_URL_FILE } from "@/lib/constants";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function CoinHistoryLeft() {
  const { t } = useTranslation();
  const { user, branchId } = useAuth();
  const studentId = Number(user?.id);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // 1. Get student info to find the group
  const { data: studentResponse, isLoading: isStudentLoading, isError: isStudentError } = useGetStudentByIdQuery(
    {
      id: studentId,
      branchId: Number(branchId),
    },
    {
      skip: !studentId || !branchId,
    }
  );

  const groupId = studentResponse?.data?.groups?.[0]?.id;

  // 2. Get group rating
  const {
    data: ratingsResponse,
    isLoading: isRatingsLoading,
    isError: isRatingsError,
    refetch,
    isFetching,
  } = useGetGroupRatingQuery(
    { branchId: Number(branchId), groupId: Number(groupId), page: currentPage, limit: pageSize },
    {
      skip: !groupId || !branchId,
    }
  );

  const ratings = ratingsResponse?.data || [];
  const meta = ratingsResponse?.meta || {};
  const totalPages = meta.totalPages || 1;

  const generatePageNumbers = (current: number, total: number) => {
    const pages: (number | string)[] = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      if (current <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push("...");
        pages.push(total);
      } else if (current >= total - 3) {
        pages.push(1);
        pages.push("...");
        for (let i = total - 4; i <= total; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(current - 1);
        pages.push(current);
        pages.push(current + 1);
        pages.push("...");
        pages.push(total);
      }
    }
    return pages;
  };

  const pageNumbers = generatePageNumbers(currentPage, totalPages);
  const isLoading = isStudentLoading || isRatingsLoading;
  const isError = isStudentError || isRatingsError;

  const handleRefresh = () => {
    refetch();
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="w-full flex items-center justify-center py-20">
          <Spinner />
        </div>
      );
    }

    if (isError) {
      return (
        <div className="w-full text-center py-20 text-red-500">
          {t("Ma'lumot topilmadi!")}
        </div>
      );
    }

    if (!groupId) {
      return (
        <div className="w-full text-center py-20 text-gray-500">
          {t("Guruh ma'lumotlari topilmadi")}
        </div>
      );
    }

    return (
      <div className="w-full flex-1 overflow-hidden">
        <div className="border border-[#EAECF0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-300px)]">
            <table className="w-full border-collapse">
              <thead className="bg-[#F9FAFB] border-b border-[#EAECF0] sticky top-0 z-10">
                <tr className="text-xs text-[#667085]">
                  <th className="px-2 sm:px-4 py-3 font-medium text-center w-12 sm:w-16">{t("TOP")}</th>
                  <th className="px-2 sm:px-4 py-3 font-medium text-left">
                    {t("Ism Familiya")}
                  </th>
                  <th className="px-2 sm:px-4 py-3 font-medium text-center w-20 sm:w-24">{t("Coin")}</th>
                  <th className="px-2 sm:px-4 py-3 font-medium text-right w-12 sm:w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ratings.length > 0 ? (
                  ratings.map((item: any, index: number) => (
                    <tr key={item.id || index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-2 sm:px-4 py-3 text-center text-sm font-semibold text-gray-900 w-12 sm:w-16">
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>
                      <td className="px-2 sm:px-4 py-3 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Avatar className="h-8 w-8 shrink-0">
                            <AvatarImage
                              src={item.photo ? `${BASE_URL_FILE}/${item.photo}` : ``}
                              alt={item.fullName}
                            />
                            <AvatarFallback>
                              {item.fullName?.charAt(0) || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-900 truncate font-medium">
                            {item.fullName}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-3 w-20 sm:w-24">
                        <div className="flex items-center justify-center gap-1.5 bg-gray-50 w-fit mx-auto px-2 py-1 rounded-md">
                          <img src={eduCoin} alt="coin" className="w-4 h-4" />
                          <span className={`text-[13px] font-bold ${item.result > 0 ? "text-[#039855]" : item.result < 0 ? "text-[#D92D20]" : "text-gray-600"}`}>
                            {item.result}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-3 text-right w-12 sm:w-16">
                        <Link
                          to={`/teacher-coins/student-coins/${item.id}`}
                          className="inline-flex p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                          <Eye size={16} className="text-[#98A2B3]" />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 text-sm">
                      {t("Ma'lumot topilmadi")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white">
              <Button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                variant="outline"
                size="sm"
                className="rounded-lg h-9 px-3">
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <div className="flex items-center gap-1">
                {pageNumbers.map((pageNum, index) => (
                  <Button
                    key={`${pageNum}-${index}`}
                    onClick={() => {
                      if (typeof pageNum === "number") setCurrentPage(pageNum);
                    }}
                    size="sm"
                    variant={currentPage === pageNum ? "secondary" : "ghost"}
                    className={`h-9 px-3 rounded-md text-sm min-w-[36px] ${currentPage === pageNum
                      ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                      : pageNum === "..."
                        ? "text-gray-400 cursor-default"
                        : "text-gray-700 hover:bg-gray-100"
                      }`}
                    disabled={pageNum === "..."}>
                    {pageNum}
                  </Button>
                ))}
              </div>

              <Button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                variant="outline"
                size="sm"
                className="rounded-lg h-9 px-3">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-white rounded-lg p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          {t("Guruh reytingi")}
        </h2>
        <button
          onClick={handleRefresh}
          disabled={isFetching}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50">
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
        </button>
      </div>

      {renderContent()}
    </div>
  );
}
