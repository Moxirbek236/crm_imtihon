import { useGetTeacherPurchaseHistoryQuery } from "@/features/teacher/teacherApi";
import { Spinner } from "../ui/spinner";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/helpers/ui";
import { eduCoin } from "@/assets";
import type { TeacherPurchaseItem } from "@/features/teacher/teacher.types";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface TeacherPurchaseHistoryProps {
  teacherId: number;
  refreshTrigger: number;
}

export default function TeacherPurchaseHistory({
  teacherId,
  refreshTrigger,
}: TeacherPurchaseHistoryProps) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const initialLoad = useRef(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const { t } = useTranslation();

  const { data, isLoading, isError, refetch } =
    useGetTeacherPurchaseHistoryQuery({
      recivedId: teacherId,
      branchId,
      role: "TEACHER",
      page: currentPage,
      limit: limit,
    });

  useEffect(() => {
    // Faqat refreshTrigger o'zgarganda refetch qilish, birinchi renderda emas
    if (initialLoad.current) {
      initialLoad.current = false;
      return;
    }
    refetch();
  }, [refreshTrigger]);

  // Reset to page 1 when refreshTrigger changes
  useEffect(() => {
    setCurrentPage(1);
  }, [refreshTrigger]);

  if (isLoading)
    return (
      <div className="w-full flex items-center justify-center h-12">
        <Spinner />
      </div>
    );

  if (isError)
    return <p className="text-gray-500 p-3">Ma&apos;lumotlar topilmadi!</p>;

  const transactions: TeacherPurchaseItem[] = data?.data || [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages || 1;
  const currentPageNumber = pagination?.page || currentPage;

  const getStatusClass = (status: TeacherPurchaseItem["status"]) => {
    switch (status) {
      case "SUBMITTED":
        return "bg-green-100 text-green-800";
      case "PADDING":
        return "bg-yellow-100 text-yellow-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showPages = 5; // Number of page buttons to show

    if (totalPages <= showPages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (currentPageNumber > 3) {
        pages.push("...");
      }

      // Show pages around current page
      const start = Math.max(2, currentPageNumber - 1);
      const end = Math.min(totalPages - 1, currentPageNumber + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPageNumber < totalPages - 2) {
        pages.push("...");
      }

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="rounded-lg border border-[#F9FAFB] shadow-sm bg-white">
      <div className="overflow-x-auto scrollbar-hide">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b bg-[#F9FAFB] border-[#EAECF0]">
              <th className="px-6 py-4 text-left text-sm font-medium text-[#667085]">
                {t("TeacherCoinHistoryBerilganSana")}
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#667085]">
                {t("TeacherCoinHistoryMahsulotNomi")}
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#667085]">
                {t("TeacherCoinHistoryHolati")}
              </th>
              <th className="px-6 py-4 text-right text-sm font-medium text-[#667085]">
                {t("TeacherCoinHistoryHajmi")}
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.length > 0 ? (
              transactions.map((t, index) => (
                <tr
                  key={t.boughtAt + index}
                  className="border-b border-[#EAECF0] hover:bg-gray-50"
                >
                  <td className="px-6 py-5 text-sm text-[#101828]">
                    {formatDate(t.boughtAt)}
                  </td>
                  <td className="px-6 py-5 text-sm text-[#101828]">
                    {t.product_name_uz || "-"}
                  </td>
                  <td className="px-6 py-5 text-sm">
                    <span
                      className={`px-3 py-1 rounded-md text-xs font-medium ${getStatusClass(
                        t.status,
                      )}`}
                    >
                      {t.status === "SUBMITTED"
                        ? "Tasdiqlangan"
                        : t.status === "PADDING"
                          ? "Jarayonda"
                          : "Rad etilgan"}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm text-[#101828] text-right">
                    <div className="flex items-center justify-end gap-2">
                      <img
                        src={eduCoin}
                        alt="coin"
                        className="w-[15px] h-[15px]"
                      />
                      <span className="font-medium text-red-600">
                        {t.coinAmount}
                      </span>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-5 text-center text-sm text-gray-500"
                >
                  {t("TeacherCoinHistoryHaliBerilganCoinYoq")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {pagination && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-4 bg-white border-t border-[#EAECF0] gap-4">
          {/* Info */}
          <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
            Showing{" "}
            <span className="font-medium">
              {(currentPageNumber - 1) * limit + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {Math.min(currentPageNumber * limit, pagination.total)}
            </span>{" "}
            of <span className="font-medium">{pagination.total}</span> results
          </div>

          {/* Page Controls */}
          <div className="flex items-center gap-2">
            {/* Previous Button */}
            <button
              onClick={() => handlePageChange(currentPageNumber - 1)}
              disabled={currentPageNumber === 1}
              className="p-2 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {getPageNumbers().map((page, index) => {
                if (page === "...") {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-3 py-1 text-gray-500"
                    >
                      ...
                    </span>
                  );
                }

                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page as number)}
                    className={`min-w-[36px] px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      currentPageNumber === page
                        ? "bg-purple-600 text-white"
                        : "text-gray-700 hover:bg-gray-100 border border-gray-300"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            {/* Next Button */}
            <button
              onClick={() => handlePageChange(currentPageNumber + 1)}
              disabled={currentPageNumber === totalPages}
              className="p-2 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
