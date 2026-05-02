import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Eye, RefreshCw } from "lucide-react";
import { eduCoin } from "@/assets";
import { Link } from "react-router-dom";
import { useGetMyPurchasedProductQuery } from "@/features/gifts/giftApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime } from "@/lib/helpers/ui";
import { useTranslation } from "react-i18next";

// Table skeleton
function TableSkeleton() {
  return (
    <div className="border rounded-lg bg-white overflow-hidden">
      <table className="w-full border-collapse">
        <thead className="bg-gray-50 border-b">
          <tr className="text-xs text-gray-600">
            <th className="p-4">
              <Skeleton className="h-4 w-4" />
            </th>
            <th className="p-4">
              <Skeleton className="h-4 w-20" />
            </th>
            <th className="p-4">
              <Skeleton className="h-4 w-16" />
            </th>
            <th className="p-4">
              <Skeleton className="h-4 w-20" />
            </th>
            <th className="p-4">
              <Skeleton className="h-4 w-20" />
            </th>
            <th className="p-4">
              <Skeleton className="h-4 w-16" />
            </th>
            <th className="p-4">
              <Skeleton className="h-4 w-12" />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {[...Array(4)].map((_, i) => (
            <tr key={i}>
              <td className="p-4">
                <Skeleton className="h-4 w-4" />
              </td>
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-[50px] w-[80px] rounded-md" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </td>
              <td className="p-4">
                <Skeleton className="h-4 w-16" />
              </td>
              <td className="p-4">
                <Skeleton className="h-4 w-20" />
              </td>
              <td className="p-4">
                <Skeleton className="h-4 w-20" />
              </td>
              <td className="p-4">
                <Skeleton className="h-6 w-20 rounded-md" />
              </td>
              <td className="p-4">
                <Skeleton className="h-4 w-12" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PurchasedProduct({
  setActiveTab,
  search,
}: {
  setActiveTab?: (tab: string) => void;
  search?: string;
}) {
  const [page, setPage] = useState(1);
  const limit = 10;

  // Search o'zgarganda page ni 1 ga tushirish
  useEffect(() => {
    setPage(1);
  }, [search]);

  const { t, i18n } = useTranslation();
  const { branchId, role } = useAuth();
  const { data, isLoading, isError, refetch, isFetching } =
    useGetMyPurchasedProductQuery({ branchId, search, page, limit }, { skip: !branchId });

  const gifts = data?.data || [];
  const pagination = data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PADDING":
        return t("CenterTeacher_Dashboard_Kutilmoqda");
      case "DELIVERED":
        return t("CenterTeacher_Dashboard_Topshirildi");
      case "REJECTED":
        return t("CenterTeacher_Dashboard_Bekor qilindi");
      case "SUBMITTED":
        return t("CenterTeacher_Dashboard_Topshirildi");
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PADDING":
        return "bg-yellow-50 text-yellow-700 border border-yellow-200";
      case "DELIVERED":
        return "bg-green-50 text-green-700 border border-green-200";
      case "REJECTED":
        return "bg-red-50 text-red-700 border border-red-200";
      case "SUBMITTED":
        return "bg-green-50 text-green-700 border border-green-200";
      default:
        return "bg-gray-50 text-gray-700 border border-gray-200";
    }
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="w-full mt-5">
        <div className="hidden lg:block">
          <TableSkeleton />
        </div>
        <div className="lg:hidden space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-16 w-20 rounded-md" />
                <Skeleton className="h-4 w-32" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state with retry
  if (isError || !data?.success) {
    return (
      <div className="flex flex-col justify-center items-center h-40 bg-white rounded-lg border">
        <p className="text-gray-500 mb-3">{t("CenterTeacher_Dashboard_Xatolik yuz berdi")}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          {t("CenterTeacher_Dashboard_Qayta urinish")}
        </Button>
      </div>
    );
  }

  // Empty state
  if (gifts.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-40 space-y-2 bg-white rounded-lg border">
        <p className="text-gray-500">{t("CenterTeacher_Dashboard_Hali xarid qilmadingiz")}</p>
        <Link to="/gifts">
          <Button
            onClick={() =>
              setActiveTab && setActiveTab(role === "TEACHER" ? "teacher" : "active")
            }
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
          >
            {t("CenterTeacher_Dashboard_Mahsulotlarni ko'rish")}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full mt-5 px-4 sm:px-4">
      {/* Desktop view - jadval */}
      <div className="hidden lg:block border rounded-lg bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse ">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600 ">
                <th className="px-6 py-4">
                  #
                </th>
                <th className="px-6 py-4 font-medium text-left">{t("CenterTeacher_Dashboard_Mahsulot")}</th>
                <th className="px-6 py-4 font-medium text-left">{t("CenterTeacher_Dashboard_Xarid ID")}</th>
                <th className="px-6 py-4 font-medium text-left">{t("CenterTeacher_Dashboard_Xarid sanasi")}</th>
                <th className="px-6 py-4 font-medium text-left">{t("CenterTeacher_Dashboard_Topshirilgan sana")}</th>
                <th className="px-6 py-4 font-medium text-left">{t("CenterTeacher_Dashboard_Status")}</th>
                <th className="px-6 py-4 font-medium text-right">{t("CenterTeacher_Dashboard_Narxi")}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 ">
              {gifts.map((g: any) => (
                <tr key={g.id} className="hover:bg-gray-50 transition-all ">
                  <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                    {(page - 1) * limit + (gifts.indexOf(g) + 1)}
                  </td>

                  <td className="px-6 py-4 ">
                    <div className="flex items-center gap-3 ">
                      <img
                        src={`${BASE_URL_FILE}/${g.productImage}`}
                        alt={g[`productName_${i18n.language}`] || g.productName_uz}
                        className="w-[80px] h-[50px] rounded-md object-cover"
                      />
                      <div className="flex flex-col">
                        {" "}
                        {/* flex-col qo'shildi */}
                        <span className="text-sm font-medium text-gray-800">
                          {g[`productName_${i18n.language}`] || g.productName_uz}
                        </span>
                        {/* Tavsif qismi */}
                        <span className="text-xs text-gray-500 line-clamp-1 max-w-[200px]">
                          {g[`description_${i18n.language}`] || g.description_uz}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">{g.sellId}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {formatDate(g.buyDate) || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {g.deliveredDate ? formatDateTime(g.deliveredDate) : "-"}
                  </td>

                  <td className="px-6 py-4">
                    <Badge
                      className={`text-xs px-3 py-1 rounded-md font-medium ${getStatusColor(
                        g.status,
                      )}`}
                    >
                      {getStatusLabel(g.status)}
                    </Badge>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-0.5 text-gray-900 font-semibold">
                      <img src={eduCoin} alt="" className="w-4 h-4" />
                      <span>{g.price}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Desktop Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-white ">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1 || isFetching}
            onClick={() => setPage((old) => Math.max(old - 1, 1))}
            className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50"
          >
            {t("CenterTeacher_Dashboard_Oldingi")}
          </Button>

          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-600">
              {t("CenterTeacher_Dashboard_Sahifa")} {page} {t("CenterTeacher_Dashboard_dan")} {totalPages}
            </span>

          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || isFetching}
            onClick={() => setPage((old) => old + 1)}
            className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50"
          >
            {t("CenterTeacher_Dashboard_Keyingi")}
          </Button>
        </div>
      </div>

      {/* Mobile view - cards */}
      <div className="lg:hidden space-y-4">


        {gifts.map((g: any) => (
          <div
            key={g.id}
            className="bg-white border rounded-lg p-4 shadow-sm space-y-4"
          >
            {/* Status badge yuqorida */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">ID: {g.sellId}</p>
              </div>
              <Badge
                className={`text-xs px-2 py-1 rounded-md font-medium flex-shrink-0 ${getStatusColor(
                  g.status,
                )}`}
              >
                {getStatusLabel(g.status)}
              </Badge>
            </div>

            {/* Mahsulot rasmi va nomi */}
            <div className="flex items-center gap-3">
              <img
                src={`${BASE_URL_FILE}/${g.productImage}`}
                alt={g[`productName_${i18n.language}`] || g.productName_uz}
                className="w-20 h-16 rounded-md object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 font-medium line-clamp-2">
                  {g[`productName_${i18n.language}`] || g.productName_uz}
                </p>
              </div>
            </div>

            {/* Ma'lumotlar */}
            <div className="grid grid-cols-2 gap-3 text-sm pt-2 border-t">
              <div>
                <p className="text-gray-500 text-xs mb-1">{t("CenterTeacher_Dashboard_Xarid sanasi")}</p>
                <p className="text-gray-900 font-medium">
                  {formatDateTime(g.buyDate)}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-xs mb-1">{t("CenterTeacher_Dashboard_Topshirilgan sana")}</p>
                <p className="text-gray-900 font-medium">
                  {g.deliveredDate ? formatDateTime(g.deliveredDate) : "-"}
                </p>
              </div>
              {g.deliveredDate && (
                <div className="col-span-2">
                  <p className="text-gray-500 text-xs mb-1">{t("CenterTeacher_Dashboard_Topshirgan")}</p>
                  <p className="text-gray-900 font-medium">
                    {g.deliveredByName ||
                      t(g.teacherName) ||
                      t(g.teacher?.fullname) ||
                      "-"}
                  </p>

                </div>
              )}
            </div>

            {/* Narx va harakatlar */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex items-center gap-1.5">
                <img src={eduCoin} alt="" className="w-5 h-5" />
                <span className="text-lg font-bold text-gray-900">
                  {g.price}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/gifts/${g.productId}?purchaseId=${g.id}`}
                  className="p-2 hover:bg-gray-100 rounded-md transition text-gray-600"
                  title={t("CenterTeacher_Dashboard_Mahsulot haqida batafsil")}
                >
                  <Eye size={20} />
                </Link>

                <button
                  className="p-2 hover:bg-gray-100 rounded-md transition text-gray-600"
                  title={t("CenterTeacher_Dashboard_Yuklab olish")}
                >
                  <Download size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
