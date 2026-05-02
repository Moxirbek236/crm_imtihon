import { eduCoin } from "@/assets";
import MinusCoin from "../coin_modals/MinusCoin";
import PlusCoin from "../coin_modals/PlusCoin";
import {
  useGetStudentCoinsQuery,
  useGetStudentCoinSummaryQuery,
} from "@/features/student/studentApi";
import { useState } from "react";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export default function StudentDetailLeftContentCoin() {
  const { userId, branchId, role } = useAuth();
  const { t } = useTranslation();
  let { studentId } = useParams();

  if (role == "STUDENT") {
    studentId = userId.toString();
  }
  const [activeTab, setActiveTab] = useState<"received" | "spent">("received");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const handleTabChange = (tab: "received" | "spent") => {
    setActiveTab(tab);
    setPage(1);
  };

  const {
    data: coinSummary,
    isLoading: isLoadingSummary,
    isError: isErrorSummary,
    refetch: refetchCoinSummary,
  } = useGetStudentCoinSummaryQuery({
    id: Number(studentId),
    branchId,
  });

  const {
    data: coinData,
    isLoading,
    isError,
    refetch: refetchCoinList,
  } = useGetStudentCoinsQuery({
    id: Number(studentId),
    type: activeTab === "received" ? "PLUS" : "MINUS",
    branchId,
    page,
    limit,
  });

  if (isLoading || isLoadingSummary)
    return <p className="text-center text-gray-500">{t("Yuklanmoqda...")}</p>;

  if (isError || isErrorSummary)
    return <p className="text-center text-red-500">{t("Xatolik yuz berdi")} 😔</p>;

  const summary = coinSummary?.data || { spentCoins: 0, receivedCoins: 0 };
  const coins = coinData?.data || [];
  const pagination = coinData?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 };
  const totalPages = pagination.totalPages || Math.ceil((pagination.total || 0) / limit);

  return (
    <div>


      {/* TABS */}
      <div className="flex items-center gap-[12px] my-[20px]">
        <button
          onClick={() => handleTabChange("received")}
          className={`text-[14px] pb-[10px] ${activeTab === "received"
            ? "text-main border-b-[2px] border-b-main"
            : "text-[#667085]"
            }`}>
          {t("Olingan coin")}
        </button>
        <button
          onClick={() => handleTabChange("spent")}
          className={`text-[14px] pb-[10px] ${activeTab === "spent"
            ? "text-main border-b-[2px] border-b-main"
            : "text-[#667085]"
            }`}>
          {t("Ayrilgan coin")}
        </button>
      </div>

      {/* TABLE */}
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="overflow-x-auto">
          {activeTab === "received" ? (
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs text-gray-600">
                  <th className="p-4 font-medium">{t("Tushgan sanasi")}</th>
                  <th className="p-4 font-medium">{t("Nima sabab berildi")}</th>
                  <th className="p-4 font-medium">{t("Beruvchi")}</th>
                  <th className="p-4 font-medium">{t("Hajmi")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {coins.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center p-4 text-gray-500 text-sm">
                      {t("Hozircha coinlar yo'q")}
                    </td>
                  </tr>
                ) : (
                  coins.map((coin: any) => (
                    <tr
                      key={coin?.id}
                      className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-sm text-gray-700">
                        {formatDate(coin?.createdAt)}
                        <div className="text-xs">
                          {formatTime(coin?.createdAt)}
                        </div>{" "}
                      </td>
                      <td className="p-4 text-sm text-gray-700">
                        {t(coin?.coinCategory?.reason_uz) || "-"}
                      </td>
                      <td className="p-4 text-sm text-gray-700">
                        {coin?.giverUser?.name ||
                          coin?.giverTeacher?.fullname ||
                          t("Noma'lum")}
                      </td>
                      <td className="p-4 text-sm text-gray-700 flex items-center gap-[5px]">
                        <img
                          src={eduCoin}
                          className="w-[15px] h-[15px]"
                          alt="Coin"
                        />
                        {coin?.count}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs text-gray-600">
                  <th className="p-4 font-medium">{t("Ayrilgan sanasi")}</th>
                  <th className="p-4 font-medium">{t("Sabab")}</th>
                  <th className="p-4 font-medium">{t("Hajmi")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {coins.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="text-center p-4 text-gray-500 text-sm">
                      {t("Hali ayrilgan coinlar yo'q")}
                    </td>
                  </tr>
                ) : (
                  coins.map((coin: any) => (
                    <tr
                      key={coin?.id}
                      className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-sm text-gray-700">
                        {formatDate(coin?.createdAt)}
                        <div className="text-xs">
                          {formatTime(coin?.createdAt)}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-700">
                        {t(coin?.coinCategory?.reason_uz) || "-"}
                      </td>
                      <td className="p-4 text-sm text-gray-700 flex items-center gap-[5px]">
                        <img
                          src={eduCoin}
                          className="w-[15px] h-[15px]"
                          alt="Coin"
                        />
                        {Math.abs(coin?.count)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="text-xs h-8"
            >
              {t("Oldingi")}
            </Button>
            <div className="text-xs text-gray-500">
              {t("Sahifa")} {page} / {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="text-xs h-8"
            >
              {t("Keyingi")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
