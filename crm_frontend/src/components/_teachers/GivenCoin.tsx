import { useGetTeacherCoinsQuery } from "@/features/teacher/teacherApi";
import { Spinner } from "../ui/spinner";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useEffect, useRef, useState } from "react";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { t } from "i18next";

interface GivenCoinProps {
  teacherId: number | string;
  refreshTrigger: number;
}

export default function GivenCoin({
  teacherId,
  refreshTrigger,
}: GivenCoinProps) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const initialLoad = useRef(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);

  const { data, isLoading, isError, refetch } = useGetTeacherCoinsQuery({
    id: typeof teacherId === "string" ? Number(teacherId) : teacherId,
    type: "GIVEN",
    branchId,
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
  }, [refreshTrigger, refetch]);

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

  const coinsData = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const currentPageNumber = data?.page || currentPage;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showPages = 5;

    if (totalPages <= showPages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPageNumber > 3) {
        pages.push("...");
      }

      const start = Math.max(2, currentPageNumber - 1);
      const end = Math.min(totalPages - 1, currentPageNumber + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPageNumber < totalPages - 2) {
        pages.push("...");
      }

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
                {t("teacherGiverCoinQaysiTalabagaBerildi")}
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#667085]">
                {t("teacherGiverCoinBerilganSana")}
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#667085]">
                {t("teacherGiverCoinSabab")}
              </th>
              <th className="px-6 py-4 text-right text-sm font-medium text-[#667085]">
                {t("teacherGiverCoinHajmi")}
              </th>
            </tr>
          </thead>
          <tbody>
            {coinsData.length > 0 ? (
              coinsData.map((coin: any, index: number) => (
                <tr
                  key={coin.id}
                  className="border-b border-[#EAECF0] hover:bg-gray-50"
                >
                  {/* Talaba */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={
                            coin.student?.photo
                              ? coin.student.photo
                              : coin.schoolStudent?.photo
                                ? coin.schoolStudent.photo
                                : "/avatar.png"
                          }
                          alt={
                            coin.student?.fullname ||
                            coin.schoolStudent?.fullname ||
                            "Noma'lum talaba"
                          }
                          onError={(e) => {
                            e.currentTarget.src = "/avatar.png";
                          }}
                        />
                        <AvatarFallback>
                          {coin.student?.fullname ||
                          coin.schoolStudent?.fullname
                            ? (
                                coin.student?.fullname ||
                                coin.schoolStudent?.fullname
                              )
                                .charAt(0)
                                .toUpperCase()
                            : "N"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium text-[#101828]">
                        {coin.student?.fullname ||
                          coin.schoolStudent?.fullname ||
                          "Noma'lum talaba"}
                      </span>
                    </div>
                  </td>

                  {/* Sana */}
                  <td className="px-6 py-5 text-sm text-[#101828]">
                    {formatDate(coin?.createdAt)}
                    <div className="text-xs">{formatTime(coin?.createdAt)}</div>
                  </td>

                  {/* Sabab */}
                  <td className="px-6 py-5 text-sm text-[#101828]">
                    {coin.coinCategory?.reason_uz || "-"}
                  </td>

                  {/* Coin qiymati */}
                  <td className="px-6 py-5 text-sm text-right">
                    <span
                      className={`font-semibold ${
                        coin.count < 0 ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      {coin.count > 0 ? `+${coin.count}` : coin.count}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-5 text-center text-sm text-gray-500"
                >
                  {t("teacherGiverCoinHaliBerilganCoinYoq")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-4 bg-white border-t border-[#EAECF0] gap-4">
          {/* Info */}
          <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
            Showing{" "}
            <span className="font-medium">
              {(currentPageNumber - 1) * limit + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {Math.min(currentPageNumber * limit, total)}
            </span>{" "}
            of <span className="font-medium">{total}</span> results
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
