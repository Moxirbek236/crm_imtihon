import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { eduCoin } from "@/assets";
import { Eye, RefreshCw } from "lucide-react";
import { BASE_URL_FILE } from "@/lib/constants";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";


interface EvaluationProps {
  title: string;
  data: any[];
  isLoading: boolean;
  emptyMessage?: string;
  onRefresh?: () => void;
}

export default function StudentRankingList({
  title,
  data,
  isLoading,
  emptyMessage,
  onRefresh,
}: EvaluationProps) {
  const { t } = useTranslation();
  const [page] = useState(1);
  const finalEmptyMessage = emptyMessage || t("Ma'lumot topilmadi");

  const limit = 10;

  return (
    <div className="bg-white rounded-lg p-4 flex flex-col">
      {/* HEADER */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors text-gray-600 hover:text-blue-600"
            title={t("Yangilash")}
          >

            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
          </button>
        )}
      </div>

      {/* TABLE */}
      <div className="flex-1 overflow-hidden">
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-y-auto max-h-[calc(100vh-280px)]">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50 border-b sticky top-0 z-10">
                <tr className="text-xs text-gray-600">
                  <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-center w-10 sm:w-16">
                    {t("TOP")}
                  </th>
                  <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-left">
                    {t("Ism Familiya")}
                  </th>
                  <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-center">{t("Coin")}</th>
                  <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-right w-10 sm:w-16"></th>
                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">
                {isLoading && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-gray-500 text-sm"
                    >
                      {t("Yuklanmoqda...")}
                    </td>

                  </tr>
                )}

                {!isLoading && data.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-gray-500 text-sm"
                    >
                      {finalEmptyMessage}
                    </td>

                  </tr>
                )}

                {!isLoading &&
                  data.map((student: any, index: number) => (
                    <tr
                      key={index}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {/* TOP */}
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-center text-xs sm:text-sm font-semibold text-gray-900">
                        {(page - 1) * limit + index + 1}
                      </td>

                      {/* Name + Avatar */}
                      <td className="px-2 sm:px-4 py-2 sm:py-3 max-w-[120px] sm:max-w-none">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Avatar className="h-6 w-6 sm:h-8 sm:w-8 flex-shrink-0">
                            <AvatarImage
                              src={
                                student.photo
                                  ? `${BASE_URL_FILE}/${student.photo}`
                                  : ``
                              }
                              alt={student.fullname}
                            />
                            <AvatarFallback className="bg-gray-100 text-gray-600 text-[10px] sm:text-xs">
                              {(student.fullName || student.fullname)?.charAt(
                                0,
                              ) || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs sm:text-sm text-gray-900 truncate block w-full">
                            {student.fullName || student.fullname}
                          </span>
                        </div>
                      </td>

                      {/* Coin */}
                      <td className="px-2 sm:px-4 py-2 sm:py-3">
                        <div className="flex items-center justify-center gap-1 sm:gap-1.5">
                          <img src={eduCoin} alt="coin" className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span
                            className={`text-xs sm:text-sm font-semibold ${(student.result || student.coins || 0) >= 0
                              ? "text-green-600"
                              : "text-red-600"
                              }`}
                          >
                            {student.result || student.coins || 0}
                          </span>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-right">
                        <Link
                          to={`/rating/history/${student.id}?type=SCHOOL_STUDENT&name=${encodeURIComponent(student.fullname || student.fullName || "")}`}
                          className="inline-flex p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-400 hover:text-blue-600"
                        >
                          <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
