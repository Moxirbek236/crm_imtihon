import { eduCoin } from "@/assets";
import MinusCoin from "../coin_modals/MinusCoin";
import PlusCoin from "../coin_modals/PlusCoin";
import {
  useGetStudentCoinsQuery,
  useGetStudentCoinSummaryQuery,
} from "@/features/student/studentApi";
import { useState } from "react";
import { formatDate } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

export default function StudentLeftContentCoin() {
  const { t } = useTranslation();
  const { userId, branchId, role } = useAuth();
  const { groupId, studentId: paramStudentId } = useParams();
  const studentId = paramStudentId || userId;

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
    return <p className="text-center text-gray-500">{t("Loading")}</p>;

  if (isError || isErrorSummary)
    return <p className="text-center text-red-500">{t("Error")}</p>;

  const summary = coinSummary?.data || { spentCoins: 0, receivedCoins: 0 };
  const coins = coinData?.data || [];
  const pagination = coinData?.pagination || {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  };
  const totalPages =
    pagination.totalPages || Math.ceil((pagination.total || 0) / limit);

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[6px]">
          <img src={eduCoin} className="w-[45px] h-[45px]" alt="Coin" />
          <h2 className="text-[18px] font-[600]">
            {t("StudentProfileCOntentCoinHajmi")}
          </h2>
        </div>
        {role !== "STUDENT" && (
          <div className="flex items-center gap-1 bg-[#F9FAFB] p-[4px] rounded-[10px]">
            <MinusCoin
              id={Number(studentId)}
              groupId={groupId}
              refetchCoinSummary={refetchCoinSummary}
              refetchCoinList={refetchCoinList}
              type="student"
            />
            <PlusCoin
              groupId={groupId}
              id={Number(studentId)}
              refetchCoinSummary={refetchCoinSummary}
              refetchCoinList={refetchCoinList}
              type="student"
            />
          </div>
        )}
      </div>

      {/* COIN SUMMARY */}
      <div className="p-[15px] mt-[20px] rounded-[10px] bg-[#F9FAFB]">
        <div className="flex items-center justify-between">
          <span className="text-[14px]">
            {t("StudentProfileCOntentJamiCoin")}
          </span>
          <span className="text-[14px] font-medium">
            {summary.receivedCoins}
          </span>
        </div>
        <div className="flex items-center justify-between mt-[12px]">
          <span className="text-[14px]">
            {t("StudentProfileCOntentSarflanganCoin")}
          </span>
          <span className="text-[14px] font-medium">{summary?.spentCoins}</span>
        </div>
      </div>

      {/* TABS */}
      <div className="flex items-center gap-[12px] my-[20px]">
        <button
          onClick={() => handleTabChange("received")}
          className={`text-[14px] pb-[10px] ${
            activeTab === "received"
              ? "text-main border-b-[2px] border-b-main"
              : "text-[#667085]"
          }`}
        >
          {t("StudentProfileCOntentTushganCoin")}
        </button>
        <button
          onClick={() => handleTabChange("spent")}
          className={`text-[14px] pb-[10px] ${
            activeTab === "spent"
              ? "text-main border-b-[2px] border-b-main"
              : "text-[#667085]"
          }`}
        >
          {t("StudentProfileCOntentAyrilganCoin")}
        </button>
      </div>

      {/* TABLE */}
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="overflow-x-auto">
          {activeTab === "received" ? (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs text-gray-600">
                  <th className="p-4 font-medium">
                    {t("StudentProfileCOntentTushganSanasi")}
                  </th>
                  <th className="p-4 font-medium">
                    {t("StudentProfileCOntentNimaSababBerildi")}
                  </th>
                  <th className="p-4 font-medium">
                    {t("StudentProfileCOntentBeruvchi")}
                  </th>
                  <th className="p-4 font-medium">
                    {t("StudentProfileCOntentHajmi")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {coins.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center p-4 text-gray-500 text-sm"
                    >
                      {t("StudentProfileCOntentHozirchaCoinlarYoq")}
                    </td>
                  </tr>
                ) : (
                  coins.map((coin: any) => (
                    <tr
                      key={coin?.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4 text-sm text-gray-700">
                        {formatDate(coin?.createdAt)}
                      </td>
                      <td className="p-4 text-sm text-gray-700">
                        {coin?.coinCategory?.reason_uz || "-"}
                      </td>
                      <td className="p-4 text-sm text-gray-700">
                        {coin?.giverUser?.name ||
                          coin?.giverTeacher?.fullname ||
                          "Noma'lum"}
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
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs text-gray-600">
                  <th className="p-4 font-medium">
                    {t("StudentProfileCOntentAyrilganSanasi")}
                  </th>
                  <th className="p-4 font-medium">
                    {t("StudentProfileCOntentSabab")}
                  </th>
                  <th className="p-4 font-medium">
                    {t("StudentProfileCOntentHajmi")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {coins.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="text-center p-4 text-gray-500 text-sm"
                    >
                      {t("StudentProfileCOntentHaliAyrilganCoinlarYoq")}
                    </td>
                  </tr>
                ) : (
                  coins.map((coin: any) => (
                    <tr
                      key={coin?.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4 text-sm text-gray-700">
                        {formatDate(coin?.createdAt)}
                      </td>
                      <td className="p-4 text-sm text-gray-700">
                        {coin?.coinCategory?.reason_uz || "-"}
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
              {t("StudentProfileCOntentOldingi")}
            </Button>
            <div className="text-xs text-gray-500">
              {t("StudentProfileCOntentSahifa")} {page} / {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="text-xs h-8"
            ></Button>
          </div>
        )}
      </div>
    </div>
  );
}
