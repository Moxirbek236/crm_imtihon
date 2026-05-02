import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Eye, Download, RefreshCw } from "lucide-react";
import { eduCoin } from "@/assets";
import { Link } from "react-router-dom";
import { useGetPurchasedProductsQuery } from "@/features/gifts/giftApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/helpers/ui";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

// Table Skeleton
function TableSkeleton() {
  return (
    <div className="border rounded-lg bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4 w-10">
                <Skeleton className="h-4 w-4" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-24" />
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
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                <td className="p-4">
                  <Skeleton className="h-4 w-4" />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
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
                <td className="p-4">
                  <Skeleton className="h-8 w-16" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function GiftsTable({
  search,
  type,
  userId,
}: {
  search: string;
  type: "STATIC_USERS" | "CREATOR";
  userId?: string;
}) {
  const { t } = useTranslation();
  const { branchId, status } = useAuth();

  // Determine default student role based on application mode
  const defaultStudentRole = status === "CENTER" ? "STUDENT" : "SCHOOL_STUDENT";

  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const normalizedSearch =
    search && search.trim().length > 0 ? search : undefined;

  const { data, isLoading, isError, refetch, isFetching } =
    useGetPurchasedProductsQuery(
      {
        branchId,
        search: normalizedSearch,
        page: currentPage,
        limit,
      },
      {
        skip: !branchId,
      },
    );

  const gifts = data?.data || [];
  const totalPages = data?.pagination?.totalPages ?? 1;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PADDING":
        return t("GiftsTableKutilmoqda");
      case "DELIVERED":
        return t("GiftsTableTopshirildi");
      case "REJECTED":
        return t("GiftsTableBekorQilindi");
      case "SUBMITTED":
        return t("GiftsTableTopshirildi");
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

  // Loading state with skeleton
  if (isLoading) {
    return (
      <div className="w-full mt-5">
        <TableSkeleton />
      </div>
    );
  }

  // Error state with retry button
  if (isError || !data?.success) {
    return (
      <div className="w-full mt-5">
        <div className="flex flex-col justify-center items-center h-40 bg-white rounded-lg border">
          <p className="text-gray-500 mb-3">{t("GiftsTableXatolikYuzBerdi")}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            {t("GiftsTableQaytaYuklash")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-5">
      {/* Desktop view - jadval */}
      <div className="hidden lg:block border rounded-lg bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-4 font-medium text-left">#</th>
                <th className="p-4 font-medium text-left">
                  {t("GiftsTableKimXaridQildi")}
                </th>
                <th className="p-4 font-medium text-left">
                  {t("GiftsTableMahsulot")}
                </th>
                <th className="p-4 font-medium text-left">
                  {t("GiftsTableXaridID")}
                </th>
                <th className="p-4 font-medium text-left">
                  {t("GiftsTableXaridSanasi")}
                </th>
                <th className="p-4 font-medium text-left">
                  {t("GiftsTableTopshirilganSana")}
                </th>
                <th className="p-4 font-medium text-left">
                  {t("GiftsTableStatus")}
                </th>
                <th className="p-4 font-medium text-left">
                  {t("GiftsTableNarxi")}
                </th>
                <th className="p-4 font-medium text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="h-7 w-7"
                    title={t("GiftsTableYangilash")}
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
                    />
                  </Button>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {gifts.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="p-12 text-center text-sm text-gray-500"
                  >
                    {t("GiftsTableHechqandayxaridtopilmadi")}!
                  </td>
                </tr>
              ) : (
                gifts?.map((g: any, index: number) => (
                  <tr key={g?.id} className="hover:bg-gray-50 transition-all">
                    <td className="p-4 font-medium text-gray-600">
                      {(currentPage - 1) * limit + index + 1}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-9 h-9">
                          <AvatarImage
                            src={
                              g?.student?.photo
                                ? `${BASE_URL_FILE}/${g?.student?.photo}`
                                : ""
                            }
                          />
                          <AvatarFallback>
                            {(g?.buyerName || g?.student?.fullname)
                              ?.charAt(0)
                              .toUpperCase() || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium text-gray-900">
                          {g?.student?.fullname ||
                            g?.teacher?.fullname ||
                            g?.schoolStudent?.fullname ||
                            g?.buyerName ||
                            "-"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            g?.productImage
                              ? `${BASE_URL_FILE}/${g?.productImage}`
                              : g?.product?.img
                                ? `${BASE_URL_FILE}/${g?.product?.img}`
                                : ""
                          }
                          alt={g?.productName_uz || g?.product?.name_uz}
                          className="w-[80px] h-[50px] rounded-md object-cover"
                        />
                        <span className="text-sm text-gray-800">
                          {g?.productName_uz || g?.product?.name_uz || "-"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-700">{g?.sellId}</td>
                    <td className="p-4 text-sm text-gray-700">
                      {formatDateTime(g?.buyDate || g?.createdAt).slice(0, 11)}
                    </td>
                    <td className="p-4 text-sm text-gray-700">
                      {formatDateTime(g?.deliveredDate || g?.deliverDate).slice(
                        0,
                        11,
                      )}
                    </td>
                    <td className="p-4">
                      <Badge
                        className={`text-xs px-3 py-1 rounded-md font-medium ${getStatusColor(
                          g?.status,
                        )}`}
                      >
                        {getStatusLabel(g?.status)}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-gray-900 font-semibold">
                        <img src={eduCoin} alt="" className="w-4 h-4" />
                        <span>{g?.product?.price || g?.price}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 text-gray-500">
                        <Link
                          to={
                            type === "CREATOR"
                              ? `/gifts/purchases-history/${g?.productId}?role=${g?.schoolStudent ? "SCHOOL_STUDENT" : g?.teacher ? "TEACHER" : g?.student ? "STUDENT" : g?.buyerRole || defaultStudentRole}&purchaseId=${g?.id}&buyerId=${g?.schoolStudent?.id || g?.teacher?.id || g?.student?.id || g?.buyerId || g?.studentId}`
                              : `/gifts/${g?.productId}`
                          }
                          className="p-1.5 hover:bg-gray-100 rounded-md transition"
                        >
                          <Eye size={18} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Desktop Pagination */}
        {gifts.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t bg-white">
            <Button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              {t("GiftsTableOldingi")}
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === currentPage ? "secondary" : "ghost"}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </Button>
              ))}
            </div>

            <Button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              {t("GiftsTableKeyingi")}
            </Button>
          </div>
        )}
      </div>

      {/* Mobile view - cards */}
      <div className="lg:hidden space-y-4">
        {gifts.length === 0 ? (
          <div className="flex justify-center items-center h-40 bg-white rounded-lg border">
            <p className="text-gray-500">
              {t("GiftsTableHechqandayxaridtopilmadi")}
            </p>
          </div>
        ) : (
          gifts.map((g: any) => (
            <div
              key={g?.id}
              className="bg-white border rounded-lg p-4 shadow-sm space-y-4"
            >
              {/* Xaridor va Mahsulot */}
              <div className="flex items-start gap-3">
                <Avatar className="w-12 h-12 flex-shrink-0">
                  <AvatarImage
                    src={
                      g?.buyerPhoto ? `${BASE_URL_FILE}/${g?.buyerPhoto}` : ""
                    }
                  />
                  <AvatarFallback>
                    {g?.buyerName?.charAt(0).toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {g?.buyerName}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t("GiftsTableId")}: {g?.sellId}
                  </p>
                </div>
                <Badge
                  className={`text-xs px-2 py-1 rounded-md font-medium flex-shrink-0 ${getStatusColor(
                    g?.status,
                  )}`}
                >
                  {getStatusLabel(g?.status)}
                </Badge>
              </div>

              {/* Mahsulot rasmi va nomi */}
              <div className="flex items-center gap-3">
                <img
                  src={`${BASE_URL_FILE}/${g?.productImage}`}
                  alt={g?.productName_uz}
                  className="w-20 h-16 rounded-md object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 font-medium line-clamp-2">
                    {g?.productName_uz}
                  </p>
                </div>
              </div>

              {/* Ma'lumotlar */}
              <div className="grid grid-cols-2 gap-3 text-sm pt-2 border-t">
                <div>
                  <p className="text-gray-500 text-xs mb-1">
                    {t("GiftsTableXaridSana")}
                  </p>
                  <p className="text-gray-900 font-medium">
                    {new Date(g?.buyDate).toLocaleDateString("uz-UZ")}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs mb-1">
                    {t("GiftsTableTopshirilgan")}
                  </p>
                  <p className="text-gray-900 font-medium">
                    {g?.deliveredDate
                      ? new Date(g?.deliveredDate).toLocaleDateString("uz-UZ")
                      : "-"}
                  </p>
                </div>
              </div>

              {/* Narx va harakatlar */}
              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-1.5">
                  <img src={eduCoin} alt="" className="w-5 h-5" />
                  <span className="text-lg font-bold text-gray-900">
                    {g?.price}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Link
                    to={
                      type === "CREATOR"
                        ? `/gifts/purchases-history/${g?.productId}?role=${g?.schoolStudent ? "SCHOOL_STUDENT" : g?.teacher ? "TEACHER" : g?.student ? "STUDENT" : g?.buyerRole || defaultStudentRole}&purchaseId=${g?.id}&buyerId=${g?.schoolStudent?.id || g?.teacher?.id || g?.student?.id || g?.buyerId || g?.studentId}`
                        : `/gifts/${g?.productId}`
                    }
                    className="p-2 hover:bg-gray-100 rounded-md transition text-gray-600"
                  >
                    <Eye size={20} />
                  </Link>

                  <button className="p-2 hover:bg-gray-100 rounded-md transition text-gray-600">
                    <Download size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Mobile Pagination */}
        {gifts.length > 0 && (
          <div className="flex items-center justify-between pt-4">
            <Button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              {t("GiftsTableOldingi")}
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === currentPage ? "secondary" : "ghost"}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </Button>
              ))}
            </div>

            <Button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              {t("GiftsTableKeyingi")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
