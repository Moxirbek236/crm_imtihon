import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { eduCoin } from "@/assets";
import { ChevronUp, ChevronDown, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useGetCoinHistoryByBranchQuery } from "@/features/coin-category/coinApi";
import FilterCoinHistory from "./FilterCoinHistory";
import { BASE_URL_FILE } from "@/lib/constants";
import { formatDateTime } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

// Skeleton loader component
function CoinHistorySkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4 w-12 text-center">#</th>
              <th className="p-4">
                <Skeleton className="h-4 w-20" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-14" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-18" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-20" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-14" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                <td className="p-4 text-center">
                  <Skeleton className="h-4 w-4 mx-auto" />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-16 rounded-full" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-12" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CoinHistory() {
  const { t } = useTranslation();
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { branchId } = useAuth();
  const {
    data: historyData,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetCoinHistoryByBranchQuery(
    { branchId: Number(branchId), page: currentPage, limit: itemsPerPage },
    { skip: !branchId },
  );

  const data = historyData?.data || [];
  const pagination = historyData?.pagination;

  // Pagination hisoblash - serverdan kelgan ma'lumotga asoslanadi
  const totalPages =
    pagination?.totalPages ||
    Math.ceil((pagination?.total || data.length) / itemsPerPage) ||
    1;

  // Ma'lumotlar slicing qilmaymiz, chunki server-side pagination ishlatayapmiz
  let displayData = data;

  // Sorting - server-side bo'lishi maqsadga muvofiq, lekin hozircha client-side qoldiramiz agar kerak bo'lsa
  // Lekin server-side paginated ma'lumotda client-side sorting faqat joriy sahifani sort qiladi
  if (sortBy) {
    displayData = [...displayData].sort((a, b) => {
      let aVal: any = a.giver?.name || "";
      let bVal: any = b.giver?.name || "";

      if (sortDirection === "desc") {
        return bVal.localeCompare(aVal);
      }
      return aVal.localeCompare(bVal);
    });
  }

  const getRoleColor = (role: string) => {
    const roleColors: Record<
      string,
      { bg: string; text: string; border: string }
    > = {
      STUDENT: { bg: "#F3F4F6", text: "#6B7280", border: "#E5E7EB" },
      "O'quvchi": { bg: "#F3F4F6", text: "#6B7280", border: "#E5E7EB" },
      TEACHER: { bg: "#ECFDF5", text: "#059669", border: "#D1FAE5" },
      "O'qituvchi": { bg: "#ECFDF5", text: "#059669", border: "#D1FAE5" },
      ADMIN: { bg: "#FEF3F2", text: "#B42318", border: "#FECDCA" },
      Buxgalter: { bg: "#FEF3F2", text: "#B42318", border: "#FECDCA" },
      CREATOR: { bg: "#F0F9FF", text: "#0369A1", border: "#BAE6FD" },
    };
    return (
      roleColors[role] || { bg: "#F3F4F6", text: "#6B7280", border: "#E5E7EB" }
    );
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortDirection("asc");
    }
  };

  if (isLoading) return <CoinHistorySkeleton />;

  if (isError) {
    return (
      <div className="w-full">
        <div className="text-center text-red-500 py-8">
          {t("CoinHistoryMa'lumotniyuklashdaxatoyuzberdi")}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="ml-4"
          >
            {t("CoinHistoryQaytayuklash")}
          </Button>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full">
        <div className="text-center text-gray-500 py-8">
          {t("CoinHistoryTarixtopilmadi")}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-5 flex items-center justify-between">
        <FilterCoinHistory />
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2"
        >
          <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
          {t("CoinHistoryQaytayuklash")}
        </Button>
      </div>

      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-4 w-12 text-center font-medium">#</th>
                <th
                  className="p-4 font-medium cursor-pointer hover:text-gray-900 flex items-center gap-1 whitespace-nowrap"
                  onClick={() => handleSort("from")}
                >
                  {t("CoinHistoryKimtomondan")}
                  {sortBy === "from" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={14} />
                    ) : (
                      <ChevronDown size={14} />
                    ))}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinHistoryKimga")}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinHistoryRoli")}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinHistoryFilialnomi")}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinHistorySababi")}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinHistoryHarakatSanasi")}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinHistoryHarakat")}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {displayData.map((item, idx) => {
                const roleColor = getRoleColor(item.role || "");
                const coinAmount = item.count || 0;

                return (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-center text-sm text-gray-500 whitespace-nowrap font-medium">
                      {(currentPage - 1) * itemsPerPage + idx + 1}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage
                            className="object-fit"
                            src={
                              item.giver?.photo
                                ? `${BASE_URL_FILE}/${item.giver.photo}`
                                : ""
                            }
                            alt={item.giver?.name}
                          />
                          <AvatarFallback>
                            {item.giver?.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-900 font-medium">
                          {item.giver?.name || t("CoinHistoryNoma'lum")}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage
                            src={
                              item.receiver?.photo
                                ? `${BASE_URL_FILE}/${item.receiver.photo}`
                                : ""
                            }
                            alt={item.receiver?.name}
                          />
                          <AvatarFallback>
                            {item.receiver?.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-900 font-medium">
                          {item.receiver?.name || t("CoinHistoryNoma'lum")}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <Badge
                        style={{
                          backgroundColor: roleColor.bg,
                          color: roleColor.text,
                          borderColor: roleColor.border,
                        }}
                        className="px-3 py-1 rounded-full border font-medium text-xs whitespace-nowrap"
                      >
                        {item.role || t("CoinHistoryNoma'lum")}
                      </Badge>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span className="text-sm text-gray-700">
                        {item.branch || "-"}
                      </span>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span className="text-sm text-gray-700">
                        {item.category || "-"}
                      </span>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span className="text-sm text-gray-700">
                        {formatDateTime(item.date)}
                      </span>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <img src={eduCoin} alt="coin" className="w-5" />
                        <span
                          className={`text-sm font-semibold ${
                            coinAmount >= 0 ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {coinAmount >= 0 ? "+" : "-"}
                          {Math.abs(coinAmount).toLocaleString()}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
          <Button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            variant="outline"
            size="sm"
            className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
          >
            ← {t("CoinHistoryOld")}
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let pageNum: number | string = i + 1;

              if (i === 3 && totalPages > 7) {
                pageNum = "...";
              } else if (i > 3 && totalPages > 7) {
                pageNum = totalPages - (6 - i);
              }

              return (
                <Button
                  key={`${pageNum}-${i}`}
                  onClick={() => {
                    if (typeof pageNum === "number") {
                      setCurrentPage(pageNum);
                    }
                  }}
                  size="sm"
                  variant={currentPage === pageNum ? "secondary" : "ghost"}
                  className={`h-9 px-3 rounded-md text-sm ${
                    currentPage === pageNum
                      ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                      : pageNum === "..."
                        ? "text-gray-400 hover:bg-transparent cursor-default"
                        : "text-gray-700 hover:bg-gray-100"
                  }`}
                  disabled={pageNum === "..."}
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>

          <Button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            variant="outline"
            size="sm"
            className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
          >
            {t("CoinHistoryNew")} →
          </Button>
        </div>
      </div>
    </div>
  );
}
