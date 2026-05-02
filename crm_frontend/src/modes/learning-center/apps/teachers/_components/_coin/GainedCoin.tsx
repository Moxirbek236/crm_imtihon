import { Spinner } from "@/components/ui/spinner";
import { useEffect, useRef, useState } from "react";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { eduCoin } from "@/assets";
import { useAuth } from "@/contexts/AuthContext";
import { useGetTeacherCoinsQuery } from "@/features/teacher/teacherApi";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface CoinProps {
  type: "TEACHER" | "STUDENT";
  userId: number;
  refreshTrigger: number;
}

export default function GainedCoin({
  type,
  userId,
  refreshTrigger,
}: CoinProps) {
  const { branchId } = useAuth();
  const initialLoad = useRef(true);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;
  const { t } = useTranslation();

  const {
    data: teacherData,
    isLoading: teacherLoading,
    isError: teacherError,
    refetch: teacherRefetch,
  } = useGetTeacherCoinsQuery(
    {
      id: userId,
      branchId: Number(branchId),
      type: "RECEIVED",
    },
    {
      skip: type !== "TEACHER" || !userId || !branchId,
    }
  );

  useEffect(() => {
    if (refreshTrigger > 0 && !initialLoad.current) {
      if (type === "TEACHER") {
        teacherRefetch();
      }
      setCurrentPage(1);
    }
    initialLoad.current = false;
  }, [refreshTrigger, teacherRefetch, type]);

  if (teacherLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Spinner />
      </div>
    );
  }

  if (teacherError) {
    return (
      <div className="text-center py-8 text-red-500">
        {t("CenterTeacher_Dashboard_Xatolik yuz berdi")}
      </div>
    );
  }

  const data = teacherData?.data || [];
  const gainedCoins = data.filter(coin => coin.count > 0);

  const totalItems = gainedCoins.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;
  const paginatedCoins = gainedCoins.slice(
    (currentPage - 1) * limit,
    currentPage * limit
  );

  if (gainedCoins.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        {t("CenterTeacher_Dashboard_Olingan coinlar mavjud emas")}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Desktop table */}
      <div className="hidden sm:block flex-1 min-h-0 overflow-y-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b sticky top-0 z-10">
            <tr className="text-xs text-gray-600">
              <th className="px-4 py-3 font-medium text-left bg-gray-50">{t("CenterTeacher_Dashboard_Sabab")}</th>
              <th className="px-4 py-3 font-medium text-left bg-gray-50">{t("CenterTeacher_Dashboard_Coin miqdori")}</th>
              <th className="px-4 py-3 font-medium text-left bg-gray-50">{t("CenterTeacher_Dashboard_Beruvchi")}</th>
              <th className="px-4 py-3 font-medium text-left bg-gray-50">{t("CenterTeacher_Dashboard_Sana")}</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCoins.map((coin) => (
              <tr key={coin.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">
                  <div className="text-sm text-gray-900">
                    {coin.coinCategory?.reason_uz || coin.coinCategory?.reason_ru || coin.coinCategory?.reason_en || t("CenterTeacher_Dashboard_Sabab ko'rsatilmagan")}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <img src={eduCoin} alt="coin" className="w-5 h-5" />
                    <span className="text-green-600 font-medium">+{coin.count}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="text-sm text-gray-900">
                    {(coin as any).giverUser?.name || (coin as any).giverTeacher?.fullname || t("CenterTeacher_Dashboard_Noma'lum")}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="text-sm text-gray-500">
                    {formatDate(coin.createdAt)} {formatTime(coin.createdAt)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card view */}
      <div className="sm:hidden flex flex-col divide-y divide-gray-100">
        {paginatedCoins.map((coin) => (
          <div key={coin.id} className="p-3 flex items-center justify-between gap-3">
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[13px] font-medium text-gray-900 line-clamp-2">
                {coin.coinCategory?.reason_uz || coin.coinCategory?.reason_ru || t("CenterTeacher_Dashboard_Sabab ko'rsatilmagan")}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-1">
                <span>
                  {coin.createdAt
                    ? (() => {
                        const date = new Date(coin.createdAt);
                        return `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getFullYear()}`;
                      })()
                    : "---"}
                </span>
                <span>•</span>
                <span className="truncate">
                  {(coin as any).giverUser?.name || (coin as any).giverTeacher?.fullname || "---"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0 bg-green-50 px-2 py-1 rounded-md">
              <img src={eduCoin} alt="coin" className="w-3.5 h-3.5" />
              <span className="text-[13px] font-bold text-green-600">+{coin.count}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 px-3 sm:px-4 py-3">
          <div className="text-xs text-gray-600">
            {t("CenterTeacher_Dashboard_Sahifa")} {currentPage} / {totalPages}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="h-7 w-7 flex items-center justify-center rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="h-7 w-7 flex items-center justify-center rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
