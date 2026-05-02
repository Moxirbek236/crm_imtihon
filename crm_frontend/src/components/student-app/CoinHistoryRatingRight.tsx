import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { eduCoin } from "@/assets";
import { Eye } from "lucide-react";
import { useGetCoinRatingByBranchQuery } from "@/features/coin-category/coinApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function CoinHistoryRatingRight() {
  const { t } = useTranslation();
  const { branchId } = useAuth();

  const {
    data: response,
    isLoading,
    isError,
  } = useGetCoinRatingByBranchQuery({
    branchId: Number(branchId),
    type: "STUDENT", // ← faqat STUDENT
  });

  // API dan kelgan ma'lumotni to'g'ri extract qilish
  const ratings = response?.data || [];

  return (
    <div className="bg-white rounded-lg p-4 flex flex-col">
      {/* HEADER */}
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {t("Top-10 o'quvchilar reytingi")}
        </h2>
      </div>

      {/* TABLE */}
      <div className="flex-1 overflow-hidden">
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-y-auto max-h-[calc(100vh-300px)]">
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
                {isLoading && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-gray-500 text-sm">
                      {t("Yuklanmoqda...")}
                    </td>
                  </tr>
                )}

                {isError && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-red-500 text-sm">
                      {t("Ma'lumotlarni yuklashda xatolik yuz berdi!")}
                    </td>
                  </tr>
                )}

                {!isLoading && !isError && ratings.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-gray-500 text-sm">
                      {t("Ma'lumot topilmadi")}
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  !isError &&
                  ratings.map((user: any, index: number) => (
                    <tr
                      key={user.id || index}
                      className="hover:bg-gray-50 transition-colors">
                      {/* TOP */}
                      <td className="px-2 sm:px-4 py-3 text-center text-sm font-semibold text-gray-900 w-12 sm:w-16">
                        {index + 1}
                      </td>

                      {/* Name + Avatar */}
                      <td className="px-2 sm:px-4 py-3 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Avatar className="h-8 w-8 shrink-0">
                            <AvatarImage
                              src={
                                user.photo
                                  ? `${BASE_URL_FILE}/${user.photo}`
                                  : ``
                              }
                              alt={user.fullName}
                            />
                            <AvatarFallback>
                              {user.fullName?.charAt(0) || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-900 truncate font-medium">
                            {user.fullName}
                          </span>
                        </div>
                      </td>

                      {/* Coin */}
                      <td className="px-2 sm:px-4 py-3 w-20 sm:w-24">
                        <div className="flex items-center justify-center gap-1.5 bg-gray-50 w-fit mx-auto px-2 py-1 rounded-md">
                          <img src={eduCoin} alt="coin" className="w-4 h-4" />
                          <span
                            className={`text-[13px] font-bold ${user.result > 0
                              ? "text-[#039855]"
                              : user.result < 0
                                ? "text-[#D92D20]"
                                : "text-gray-600"
                              }`}>
                            {user.result}
                          </span>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="px-2 sm:px-4 py-3 text-right w-12 sm:w-16">
                        <Link
                          to={`/teacher-coins/student-coins/${user.id}`}
                          className="inline-flex p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                          <Eye size={16} className="text-[#98A2B3]" />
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
