import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Download, ShoppingBag, Calendar, Package } from "lucide-react";
import { eduCoin } from "@/assets";
import { Link } from "react-router-dom";
import { useGetMyPurchasedProductQuery } from "@/features/gifts/giftApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function PurchasedProducts() {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetMyPurchasedProductQuery({ branchId });

  const gifts = data?.data || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PADDING":
        return "bg-yellow-50 text-yellow-700 border border-yellow-200";
      case "DELIVERED":
        return "bg-green-50 text-green-700 border border-green-200";
      case "CANCELLED":
        return "bg-red-50 text-red-700 border border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border border-gray-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PADDING":
        return t("CenterTeacher_Dashboard_Kutilmoqda");
      case "DELIVERED":
        return t("CenterTeacher_Dashboard_Tasdiqlandi");
      case "CANCELLED":
        return t("CenterTeacher_Dashboard_Bekor qilindi");
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-40">
        <p className="text-sm text-gray-500">{t("CenterTeacher_Dashboard_Yuklanmoqda...")}</p>
      </div>
    );
  }

  if (isError || !data?.success) {
    return (
      <div className="flex justify-center items-center h-40">
        <p className="text-sm text-gray-500">{t("CenterTeacher_Dashboard_Xatolik yuz berdi")}</p>
      </div>
    );
  }

  return (
    <div className="w-full mt-3 sm:mt-5">
      {/* Desktop Table View */}
      <div className="hidden lg:block border rounded-lg bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-3 xl:p-4">
                  <Checkbox />
                </th>
                <th className="p-3 xl:p-4 font-medium text-left">{t("CenterTeacher_Dashboard_Mahsulot nomi")}</th>
                <th className="p-3 xl:p-4 font-medium text-left">{t("CenterTeacher_Dashboard_Xarid ID")}</th>
                <th className="p-3 xl:p-4 font-medium text-left">{t("CenterTeacher_Dashboard_Xarid sanasi")}</th>
                <th className="p-3 xl:p-4 font-medium text-left">{t("CenterTeacher_Dashboard_Topshirilgan sana")}</th>
                <th className="p-3 xl:p-4 font-medium text-left">{t("CenterTeacher_Dashboard_Holati")}</th>
                <th className="p-3 xl:p-4 font-medium text-left">{t("CenterTeacher_Dashboard_Narxi")}</th>
                <th className="p-3 xl:p-4 font-medium text-right"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {gifts && gifts.map((g: any) => (
                <tr key={g.id} className="hover:bg-gray-50 transition-all">
                  <td className="p-3 xl:p-4">
                    <Checkbox />
                  </td>

                  <td className="p-3 xl:p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={`${BASE_URL_FILE}/${g.productImage}`}
                        alt={g.productName_uz}
                        className="w-[80px] h-[50px] rounded-md object-cover"
                      />
                      <span className="text-sm text-gray-800">
                        {g.productName_uz}
                      </span>
                    </div>
                  </td>

                  <td className="p-3 xl:p-4 text-sm text-gray-700">{g.sellId}</td>
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    {new Date(g.buyDate).toLocaleDateString("uz-UZ")}
                  </td>
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    {g.deliveredDate
                      ? new Date(g.deliveredDate).toLocaleDateString("uz-UZ")
                      : "-"}
                  </td>

                  <td className="p-3 xl:p-4">
                    <Badge
                      className={`text-xs px-3 py-1 rounded-md font-medium ${getStatusColor(
                        g.status
                      )}`}
                    >
                      {getStatusText(g.status)}
                    </Badge>
                  </td>

                  <td className="p-3 xl:p-4">
                    <div className="flex items-center gap-1 text-gray-900 font-semibold">
                      <img src={eduCoin} alt="" className="w-4 h-4" />
                      <span>{g.price}</span>
                    </div>
                  </td>

                  <td className="p-3 xl:p-4 text-right">
                    <div className="flex justify-end gap-2 text-gray-500">
                      <Link
                        to={`/gifts/${g.productId}?purchaseId=${g.id}`}
                        className="p-1.5 hover:bg-gray-100 rounded-md transition"
                      >
                        <Eye size={18} />
                      </Link>
                      <button className="p-1.5 hover:bg-gray-100 rounded-md transition">
                        <Download size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-t bg-white">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg px-3 sm:px-4 py-2 h-9 text-xs sm:text-sm border-gray-200 hover:bg-gray-50"
          >
            {t("CenterTeacher_Dashboard_Oldingi")}
          </Button>

          <div className="flex items-center gap-1">
            {[1, 2, 3].map((p, i) => (
              <Button
                key={i}
                size="sm"
                variant={p === 1 ? "secondary" : "ghost"}
                className={`h-8 w-8 sm:h-9 sm:w-9 rounded-md text-xs sm:text-sm ${p === 1
                  ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                  : "text-gray-700 hover:bg-gray-100"
                  }`}
              >
                {p}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="rounded-lg px-3 sm:px-4 py-2 h-9 text-xs sm:text-sm border-gray-200 hover:bg-gray-50"
          >
            {t("CenterTeacher_Dashboard_Keyingi")}
          </Button>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-3">
        {gifts && gifts.map((g: any) => (
          <div
            key={g.id}
            className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden"
          >
            {/* Product Header with Image */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-start gap-3">
                <Checkbox className="mt-1" />
                <img
                  src={`${BASE_URL_FILE}/${g.productImage}`}
                  alt={g.productName_uz}
                  className="w-20 h-16 rounded-md object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">
                    {g.productName_uz}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-2">
                    <img src={eduCoin} alt="" className="w-4 h-4" />
                    <span className="text-base font-bold text-gray-900">
                      {g.price}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="p-4 space-y-3">
              {/* Purchase ID & Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <ShoppingBag size={14} className="text-gray-400" />
                  <span>ID: {g.sellId}</span>
                </div>
                <Badge
                  className={`text-xs px-2.5 py-0.5 rounded-md font-medium ${getStatusColor(
                    g.status
                  )}`}
                >
                  {getStatusText(g.status)}
                </Badge>
              </div>

              {/* Dates */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <Calendar size={14} className="text-gray-400 flex-shrink-0" />
                  <span className="text-gray-600">{t("CenterTeacher_Dashboard_Xarid")}:</span>
                  <span className="text-gray-900 font-medium">
                    {new Date(g.buyDate).toLocaleDateString("uz-UZ")}
                  </span>
                </div>

                {g.deliveredDate && (
                  <div className="flex items-center gap-2 text-xs">
                    <Package size={14} className="text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600">{t("CenterTeacher_Dashboard_Tasdiqlandi")}:</span>
                    <span className="text-gray-900 font-medium">
                      {new Date(g.deliveredDate).toLocaleDateString("uz-UZ")}
                    </span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <Link
                  to={`/gifts/${g.productId}?purchaseId=${g.id}`}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-md transition text-sm font-medium text-gray-700"
                >
                  <Eye size={16} />
                  {t("CenterTeacher_Dashboard_Ko'rish")}
                </Link>
                <button className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-md transition text-sm font-medium text-gray-700">
                  <Download size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between py-4">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg px-3 py-2 h-9 text-xs border-gray-200 hover:bg-gray-50"
          >
            {t("CenterTeacher_Dashboard_Oldingi")}
          </Button>

          <div className="flex items-center gap-1">
            {[1, 2, 3].map((p, i) => (
              <Button
                key={i}
                size="sm"
                variant={p === 1 ? "secondary" : "ghost"}
                className={`h-8 w-8 rounded-md text-xs ${p === 1
                  ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                  : "text-gray-700 hover:bg-gray-100"
                  }`}
              >
                {p}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="rounded-lg px-3 py-2 h-9 text-xs border-gray-200 hover:bg-gray-50"
          >
            {t("CenterTeacher_Dashboard_Keyingi")}
          </Button>
        </div>
      </div>
    </div>
  );
}