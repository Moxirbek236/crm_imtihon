import { eduCoin } from "@/assets";
import { RefreshCcw } from "lucide-react";
import { useGetSchoolStudentCoinSummaryQuery } from "@/features/student/studentApi";
import { useGetSchoolStudentCoinsQuery } from "@/features/coin-category/coinApi";
import { useGetPurchasedProductQuery } from "@/features/gifts/giftApi";
import { useState } from "react";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "react-router-dom";
import EmptyData from "@/components/ui/EmptyData";
import { Button } from "@/components/ui/button";

const statusLabels: Record<string, { label: string; color: string }> = {
  PADDING: { label: "Kutilmoqda", color: "bg-yellow-100 text-yellow-700" },
  PENDING: { label: "Kutilmoqda", color: "bg-yellow-100 text-yellow-700" },
  DELIVERED: { label: "Topshirildi", color: "bg-green-100 text-green-700" },
  SUBMITTED: { label: "Tasdiqlandi", color: "bg-green-100 text-green-700" },
  REJECTED: { label: "Rad etildi", color: "bg-red-100 text-red-700" },
  CANCELED: { label: "Bekor qilingan", color: "bg-gray-100 text-gray-600" },
};

export default function StudentLeftContentCoinSchl() {
  const { userId, branchId, role } = useAuth();
  let { studentId } = useParams();

  if (role == "STUDENT") {
    studentId = userId.toString();
  }
  const [activeTab, setActiveTab] = useState<"received" | "spent">("received");

  // Received Coins Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Purchased Products Pagination
  const [purchasedPage, setPurchasedPage] = useState(1);
  const [purchasedLimit] = useState(10);

  const {
    data: coinSummary,
    isLoading: isLoadingSummary,
    isError: isErrorSummary,
    refetch: refetchCoinSummary,
  } = useGetSchoolStudentCoinSummaryQuery({
    studentId: Number(studentId),
    branchId,
  });

  const {
    data: receivedCoins,
    isLoading,
    isError,
    refetch: refetchCoinList,
  } = useGetSchoolStudentCoinsQuery({
    id: Number(studentId),
    type: "PLUS",
    branchId,
    page,
    limit,
  });

  const {
    data: purchasedData,
    isLoading: isLoadingPurchased,
    refetch: refetchPurchased,
  } = useGetPurchasedProductQuery({
    id: Number(studentId),
    role: "SCHOOL_STUDENT",
    page: purchasedPage,
    limit: purchasedLimit,
  });

  if (isLoading || isLoadingSummary)
    return <p className="text-center text-gray-500">Yuklanmoqda...</p>;

  if (isError || isErrorSummary)
    return <EmptyData onRetry={refetchCoinList} />

  const summary = coinSummary?.data || { spentCoins: 0, receivedCoins: 0 };
  const coins = receivedCoins?.data || [];
  const pagination = receivedCoins?.pagination || { total: 0, page: 1, limit: 10 };
  const purchases = purchasedData?.result?.data?.purchases || purchasedData?.data?.purchases || [];
  const purchasedPagination = (purchasedData as any)?.pagination || { total: 0, page: 1, limit: 10, totalPages: 0 };

  const totalPages = Math.ceil((pagination.total || 0) / limit);
  const totalPurchasedPages = purchasedPagination.totalPages || Math.ceil((purchasedPagination.total || 0) / purchasedLimit);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handlePurchasedPageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPurchasedPages) {
      setPurchasedPage(newPage);
    }
  };

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[6px]">
          <img src={eduCoin} className="w-[45px] h-[45px]" alt="Coin" />
          <h2 className="text-[18px] font-[600]">Coinlar hajmi</h2>
        </div>
        <RefreshCcw
          size={18}
          className="cursor-pointer text-gray-500 hover:text-black transition-all"
          onClick={() => { refetchCoinSummary(); refetchCoinList(); refetchPurchased(); }}
        />
      </div>

      {/* COIN SUMMARY */}
      <div className="p-[15px] mt-[20px] rounded-[10px] bg-[#F9FAFB]">
        <div className="flex items-center justify-between">
          <span className="text-[14px]">Jami coin</span>
          <span className="text-[14px] font-medium">
            {summary.receivedCoins}
          </span>
        </div>
        <div className="flex items-center justify-between mt-[12px]">
          <span className="text-[14px]">Sarflangan coin</span>
          <span className="text-[14px] font-medium">{summary?.spentCoins}</span>
        </div>
      </div>

      {/* TABS */}
      <div className="flex items-center gap-[12px] my-[20px]">
        <button
          onClick={() => setActiveTab("received")}
          className={`text-[14px] pb-[10px] ${activeTab === "received"
            ? "text-main border-b-[2px] border-b-main"
            : "text-[#667085]"
            }`}>
          Tushgan coin
        </button>
        <button
          onClick={() => setActiveTab("spent")}
          className={`text-[14px] pb-[10px] ${activeTab === "spent"
            ? "text-main border-b-[2px] border-b-main"
            : "text-[#667085]"
            }`}>
          Xaridlar tarixi
        </button>
      </div>

      {/* TABLE */}
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="overflow-x-auto">
          {activeTab === "received" ? (
            <>
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b">
                  <tr className="text-xs text-gray-600">
                    <th className="p-4 font-medium">Tushgan sanasi</th>
                    <th className="p-4 font-medium">Sababi</th>
                    <th className="p-4 font-medium">Beruvchi</th>
                    <th className="p-4 font-medium">Hajmi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {coins.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center p-4 text-gray-500 text-sm">
                        Hozircha coinlar yo'q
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
              {/* Pagination Controls for Received Coins */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="text-xs h-8"
                  >
                    Oldingi
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let p = i + 1;
                      if (totalPages > 5 && page > 3) {
                        p = page - 2 + i;
                      }
                      if (p > totalPages) return null;

                      return (
                        <Button
                          key={p}
                          variant={page === p ? "default" : "ghost"}
                          size="sm"
                          onClick={() => handlePageChange(p)}
                          className={`h-8 w-8 text-xs ${page === p ? "bg-blue-600 text-white" : ""}`}
                        >
                          {p}
                        </Button>
                      )
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className="text-xs h-8"
                  >
                    Keyingi
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b">
                  <tr className="text-xs text-gray-600">
                    <th className="p-4 font-medium">Sana</th>
                    <th className="p-4 font-medium">Mahsulot</th>
                    <th className="p-4 font-medium">Narxi</th>
                    <th className="p-4 font-medium">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoadingPurchased ? (
                    <tr>
                      <td colSpan={4} className="text-center p-4 text-gray-500 text-sm">
                        Yuklanmoqda...
                      </td>
                    </tr>
                  ) : purchases.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center p-4 text-gray-500 text-sm">
                        Hali xaridlar tarixi yo'q
                      </td>
                    </tr>
                  ) : (
                    purchases.map((item: any) => {
                      const statusInfo = statusLabels[item.status] || { label: item.status, color: "bg-gray-100 text-gray-600" };
                      return (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                          <td className="p-4 text-sm text-gray-700">
                            {formatDate(item.createdAt)}
                            <div className="text-xs text-gray-400">
                              {formatTime(item.createdAt)}
                            </div>
                          </td>
                          <td className="p-4 text-sm text-gray-700 font-medium">
                            {item.productName_uz || item.productName_en || item.productName_ru || "-"}
                          </td>
                          <td className="p-4 text-sm text-gray-700">
                            <div className="flex items-center gap-1">
                              <img src={eduCoin} className="w-[15px] h-[15px]" alt="Coin" />
                              {item.price}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusInfo.color}`}>
                              {statusInfo.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
              {/* Pagination Controls for Purchased Products */}
              {totalPurchasedPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePurchasedPageChange(purchasedPage - 1)}
                    disabled={purchasedPage === 1}
                    className="text-xs h-8"
                  >
                    Oldingi
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPurchasedPages, 5) }, (_, i) => {
                      let p = i + 1;
                      if (totalPurchasedPages > 5 && purchasedPage > 3) {
                        p = purchasedPage - 2 + i;
                      }
                      if (p > totalPurchasedPages) return null;

                      return (
                        <Button
                          key={p}
                          variant={purchasedPage === p ? "default" : "ghost"}
                          size="sm"
                          onClick={() => handlePurchasedPageChange(p)}
                          className={`h-8 w-8 text-xs ${purchasedPage === p ? "bg-blue-600 text-white" : ""}`}
                        >
                          {p}
                        </Button>
                      )
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePurchasedPageChange(purchasedPage + 1)}
                    disabled={purchasedPage === totalPurchasedPages}
                    className="text-xs h-8"
                  >
                    Keyingi
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
