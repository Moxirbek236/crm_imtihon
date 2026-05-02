import { useState, useRef } from "react";
import { RefreshCw } from "lucide-react";
import { formatDate } from "@/lib/helpers/ui";
import { BASE_URL_FILE } from "@/lib/constants";
import {
  useGetCanceledProductQuery,
  useGetPendingProductQuery,
} from "@/features/gifts/giftApi";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import GiftInfoCard from "./GiftInfoCard";
import { useTranslation } from "react-i18next";

export default function GiftsMore({ giftData }) {
  const [activeTab, setActiveTab] = useState<"pending" | "returned">("pending");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { t } = useTranslation();
  // Qaysi tablar yuklangan - faqat bir marta yuklansin
  const loadedTabs = useRef<Set<string>>(new Set(["pending"]));

  const {
    data: pendingData,
    isLoading: loadingPending,
    refetch: refetchPending,
  } = useGetPendingProductQuery(giftData?.id, {
    skip: !giftData?.id || !loadedTabs.current.has("pending"),
  });

  const {
    data: cancelledData,
    isLoading: loadingCancelled,
    refetch: refetchCancelled,
  } = useGetCanceledProductQuery(giftData?.id, {
    skip: !giftData?.id || !loadedTabs.current.has("returned"),
  });

  if (!giftData) return null;

  const tabs = [
    { key: "pending", label: t("GiftsMorePending") },
    { key: "returned", label: t("GiftsMoreReturned") },
  ];

  const handleTabChange = (tab: "pending" | "returned") => {
    setActiveTab(tab);
    loadedTabs.current.add(tab);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    if (activeTab === "pending") {
      refetchPending();
    } else {
      refetchCancelled();
    }
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const tableData =
    activeTab === "pending"
      ? pendingData?.data?.ProductSell || []
      : cancelledData?.data?.ProductSell || [];

  const isLoading =
    (activeTab === "pending" && loadingPending) ||
    (activeTab === "returned" && loadingCancelled);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5">
      {/* LEFT */}
      <GiftInfoCard gift={giftData} />

      {/* RIGHT */}
      <div className="lg:col-span-2 bg-white border rounded-2xl shadow-sm">
        {/* TABS */}
        <div className="border-b px-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-8">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key as any)}
                  className={`py-4 text-sm font-medium border-b-2 transition-all ${
                    activeTab === tab.key
                      ? "border-purple-600 text-purple-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Refresh tugmasi */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50"
              title={t("GiftsMoreRefresh")}
            >
              <RefreshCw
                className={`h-4 w-4 text-gray-500 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-3 px-4 text-left text-gray-600">
                    {t("GiftsMoreKimxaridqildi")}
                  </th>
                  <th className="py-3 px-4 text-left text-gray-600">
                    {t("GiftsMoreSana")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {/* 🔹 SKELETON */}
                {isLoading &&
                  [1, 2, 3].map((i) => (
                    <tr key={i} className="border-b">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="w-10 h-10 rounded-full" />
                          <Skeleton className="h-4 w-32" />
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Skeleton className="h-4 w-24" />
                      </td>
                      <td className="py-4 px-4 text-right">
                        <Skeleton className="h-8 w-16 ml-auto" />
                      </td>
                    </tr>
                  ))}

                {/* 🔹 EMPTY */}
                {!isLoading && tableData.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-10 text-center text-gray-500">
                      {t("GiftsMoreNoData")}
                    </td>
                  </tr>
                )}

                {/* 🔹 DATA */}
                {!isLoading &&
                  tableData.map((item) => {
                    const purchaser = item.user || item.student || item.teacher;
                    const name =
                      purchaser?.fullname || purchaser?.name || "Noma'lum";
                    const photo = purchaser?.photo || purchaser?.avatar || "";

                    return (
                      <tr key={item.id} className="border-b hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage
                                src={photo ? `${BASE_URL_FILE}${photo}` : ""}
                              />
                              <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{name}</span>
                          </div>
                        </td>

                        <td className="py-4 px-4 text-gray-700">
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
