import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { eduCoin } from "@/assets";
import {
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  User,
  CreditCard,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { BASE_URL_FILE } from "@/lib/constants";
import { formatDate } from "@/lib/helpers/ui";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { AvatarImage } from "@radix-ui/react-avatar";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface Buyer {
  id: number;
  fullname: string;
  email: string;
  phone: string;
  photo: string;
  gender?: "MALE" | "FEMALE" | string;
  birthdate?: string;
  otherDetails?: string;
}

interface Purchase {
  id: number;
  productName_uz: string;
  productName_en?: string;
  productName_ru?: string;
  price: number;
  status: string;
  createdAt: string;
}

interface GiftData {
  id: number;
  price: number;
  amount: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  img: string;
  description_uz: string;
  description_ru?: string;
  description_en?: string;
  photo?: string;
  createdAt?: string;
  productDetails?: Array<{
    ProductCategory: {
      id: number;
      name_uz: string;
      name_ru?: string;
      name_en?: string;
    };
  }>;
}

interface HistoryPurchaseProps {
  giftData?: GiftData;
  buyer?: Buyer;
  purchases: Purchase[];
  isLoading?: boolean;
}

export default function HistoryPurchase({
  giftData,
  buyer,
  purchases,
  isLoading = false,
}: HistoryPurchaseProps) {
  const [imageLoading, setImageLoading] = useState<Record<number, boolean>>({});
  const { t } = useTranslation();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PADDING":
        return "bg-yellow-50 text-yellow-700 border border-yellow-200";
      case "SUBMITTED":
        return "bg-green-50 text-green-700 border border-green-200";
      case "REJECTED":
        return "bg-red-50 text-red-700 border border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border border-gray-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PADDING":
        return t("GiftsHistoryPurchaseKutilmoqda");
      case "SUBMITTED":
        return t("GiftsHistoryPurchaseTopshirildi");
      case "REJECTED":
        return t("GiftsHistoryPurchaseQaytarilgan");
      default:
        return status;
    }
  };

  const formatBirthdate = (dateString?: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("uz-UZ", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const currentPurchaseStatus = purchases?.[0]?.status || "PADDING";
  const imgSrc = giftData?.img
    ? `${BASE_URL_FILE}/${giftData.img}`
    : giftData?.photo || "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5 w-full max-w-full">
      <div className="space-y-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <div className="cursor-pointer w-full h-full relative">
            {(imageLoading[giftData?.id || 0] !== false || isLoading) && (
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
            )}

            {!isLoading && (
              <img
                src={imgSrc}
                alt={giftData?.name_uz || "Gift"}
                loading="lazy"
                onLoad={() =>
                  setImageLoading((prev) => ({
                    ...prev,
                    [giftData?.id || 0]: false,
                  }))
                }
                onError={() =>
                  setImageLoading((prev) => ({
                    ...prev,
                    [giftData?.id || 0]: false,
                  }))
                }
                className={`w-full h-full object-cover rounded-2xl transition-opacity duration-300 ${
                  imageLoading[giftData?.id || 0] !== false
                    ? "opacity-0"
                    : "opacity-100"
                }`}
              />
            )}
          </div>
        </div>

        <div className="bg-white border rounded-2xl mt-[20px] p-4 sm:p-5 w-full max-w-full overflow-hidden">
          <h2 className="font-semibold text-gray-900 mb-4">
            {t("GiftsHistoryPurchaseXaridma'lumoti")}
          </h2>
          {isLoading ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-6 w-24 rounded-md" />
              </div>
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-8 w-32 mt-4" />
            </div>
          ) : (
            <>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    {t("GiftsHistoryPurchaseStatus")}
                  </span>
                  <Badge
                    className={`px-3 py-1 rounded-md text-xs font-medium ${getStatusColor(
                      currentPurchaseStatus,
                    )}`}
                  >
                    {getStatusText(currentPurchaseStatus)}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    {t("GiftsHistoryPurchaseXaridSanasi")}
                  </span>
                  <span className="text-gray-900">
                    {formatDate(purchases?.[0]?.createdAt)}
                  </span>
                </div>
              </div>
              <button className="mt-4 text-blue-600 font-medium text-sm hover:text-blue-700">
                {t("GiftsHistoryPurchaseShaxsiyma'lumoti")}
              </button>
            </>
          )}
        </div>

        <div className="bg-white border rounded-2xl p-4 sm:p-5 w-full max-w-full overflow-hidden">
          <h2 className="font-semibold text-gray-900 mb-4">
            {t("GiftsHistoryPurchaseSovg'ama'lumoti")}
          </h2>
          {isLoading ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-12" />
              </div>
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="mt-4 pt-4 border-t space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    {t("GiftsHistoryPurchaseKategoriyasi")}
                  </span>
                  <span className="text-gray-900">
                    {giftData?.productDetails?.[0]?.ProductCategory?.name_uz ||
                      "-"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    {t("GiftsHistoryPurchaseNarxi")}
                  </span>
                  <span className="text-gray-900">{giftData?.price || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    {t("GiftsHistoryPurchaseMavjud")}
                  </span>
                  <span className="text-gray-900">{giftData?.amount || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    {t("GiftsHistoryPurchaseYaratilganSanasi")}
                  </span>
                  <span className="text-gray-900">{giftData?.createdAt}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <span className="font-semibold text-gray-900 block mb-2 text-sm">
                  {t("GiftsHistoryPurchaseDescription")}
                </span>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {giftData?.description_uz ||
                    giftData?.description_en ||
                    giftData?.description_ru ||
                    "-"}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6 min-w-0 w-full max-w-full">
        <div className="bg-white rounded-2xl p-4 sm:p-6 w-full max-w-full overflow-hidden">
          <h2 className="font-semibold text-gray-900 mb-5">
            {t("GiftsHistoryPurchaseQabulqiluvchima'lumoti")}
          </h2>
          <div className="flex flex-col xl:flex-row flex-wrap gap-6 w-full max-w-full">
            <div className="flex-1 min-w-0 bg-white rounded-2xl p-4 sm:p-6 w-full max-w-full overflow-hidden">
              {isLoading ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-5 space-y-3">
                    <Skeleton className="h-4 w-32 mb-4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-3 mb-5">
                    <Avatar>
                      <AvatarImage
                        src={
                          buyer?.photo ? `${BASE_URL_FILE}/${buyer.photo}` : ""
                        }
                      />
                      <AvatarFallback>
                        {buyer?.fullname?.[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {buyer?.fullname || "-"}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {buyer?.email || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 sm:p-5 w-full max-w-full overflow-hidden">
                    <h3 className="font-semibold text-gray-900 mb-4 text-sm">
                      {t("GiftsHistoryPurchaseShaxsiyma'lumoti")}
                    </h3>
                    <div className="space-y-3 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={16}
                          className="text-gray-400 flex-shrink-0"
                        />
                        <span>{formatBirthdate(buyer?.birthdate)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone
                          size={16}
                          className="text-gray-400 flex-shrink-0"
                        />
                        <span>{buyer?.phone || "-"}</span>
                      </div>
                      <div className="flex items-center gap-2 min-w-0">
                        <Mail
                          size={16}
                          className="text-gray-400 flex-shrink-0"
                        />
                        <span className="truncate">{buyer?.email || "-"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User
                          size={16}
                          className="text-gray-400 flex-shrink-0"
                        />
                        <span>
                          {buyer?.gender === "MALE" ? "Erkak" : "Ayol"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 min-w-0">
                        <CreditCard
                          size={16}
                          className="text-gray-400 flex-shrink-0"
                        />
                        <span className="truncate">
                          {buyer?.otherDetails || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex-[2] min-w-0 bg-white border rounded-2xl p-4 sm:p-6 shadow-sm w-full max-w-full overflow-hidden">
              <h2 className="font-semibold text-gray-900 mb-5">
                {t("GiftsHistoryPurchaseOldingiharidlari")}
              </h2>
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm min-w-[500px]">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="py-3 px-4 text-left font-medium text-gray-600 whitespace-nowrap">
                        {t("GiftsHistoriyPurchasesXaridsanasi")}
                      </th>
                      <th className="py-3 px-4 text-left font-medium text-gray-600 whitespace-nowrap">
                        {t("GiftsHistoryPurchsesSovg'a")}
                      </th>
                      <th className="py-3 px-4 text-left font-medium text-gray-600 whitespace-nowrap">
                        {t("GiftsHistoryPurchsesNarhi")}
                      </th>
                      <th className="py-3 px-4 text-left font-medium text-gray-600 whitespace-nowrap">
                        {t("GiftsHistoryPurchsesStatus")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <>
                        {[1, 2, 3].map((i) => (
                          <tr key={i} className="border-t">
                            <td className="py-4 px-4">
                              <Skeleton className="h-4 w-24" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-4 w-32" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-4 w-16" />
                            </td>
                            <td className="py-4 px-4">
                              <Skeleton className="h-6 w-24 rounded-md" />
                            </td>
                          </tr>
                        ))}
                      </>
                    ) : purchases && purchases.length > 0 ? (
                      purchases.map((purchase, i) => (
                        <tr
                          key={purchase.id || i}
                          className="border-t hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-4 px-4 text-gray-700 whitespace-nowrap">
                            {formatDate(purchase.createdAt)}
                          </td>
                          <td className="py-4 px-4 text-gray-700 whitespace-nowrap">
                            {purchase.productName_uz ||
                              purchase.productName_en ||
                              purchase.productName_ru ||
                              "-"}
                          </td>
                          <td className="py-4 px-4 text-gray-900 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <img src={eduCoin} alt="" className="w-4 h-4" />
                              <span className="font-medium">
                                {purchase.price || 0}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <Badge
                              className={`text-xs px-3 py-1 rounded-md font-medium ${getStatusColor(
                                purchase.status,
                              )}`}
                            >
                              {getStatusText(purchase.status)}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-gray-500"
                        >
                          Hech qanday xarid topilmadi
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
