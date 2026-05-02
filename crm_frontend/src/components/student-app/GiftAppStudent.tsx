import { useState, useRef } from "react";
import { RiSearch2Line } from "react-icons/ri";
import { RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import GiftCategory from "@/components/_gifts/GiftCategory";
import {
  useGetMyPurchasedProductQuery,
  useGetStudentProductQuery,
} from "@/features/gifts/giftApi";
import { useGetAllProductCategoriesQuery } from "@/features/gift-category/gift-categoryApi";
import { useAuth } from "@/contexts/AuthContext";
import GiftProductStudent from "./GiftProductStudent";
import PurchasedProduct from "../_gifts/PurchasedProduct";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

// Counter skeleton
function CounterSkeleton() {
  return <Skeleton className="w-5 h-4 rounded-full" />;
}

export default function GiftAppStudent() {
  const [activeTab, setActiveTab] = useState("active");
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { branchId } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const numBranchId = branchId ? Number(branchId) : undefined;
  const shouldFetchCategories =
    numBranchId !== undefined && !Number.isNaN(numBranchId);

  // Qaysi tablar yuklangan - faqat bir marta yuklansin
  const loadedTabs = useRef<Set<string>>(new Set(["active"]));

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    loadedTabs.current.add(tab);
  };

  // ============ MARKAZLASHTIRILGAN API SO'ROVLARI ============

  // Kategoriyalar
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
    isFetching: categoriesFetching,
  } = useGetAllProductCategoriesQuery(undefined, {
    skip: !shouldFetchCategories,
  });

  // Fetch student gifts - faqat active tab ochilganda
  const {
    data: studentProducts,
    isLoading: studentLoading,
    refetch: refetchStudent,
    isFetching: studentFetching
  } = useGetStudentProductQuery(
    { branchId, ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}) },
    { skip: !branchId }
  );

  // Fetch purchased by this student - faqat purchased tab ochilganda
  const {
    data: purchasedProducts,
    isLoading: purchasedLoading,
    refetch: refetchPurchased,
    isFetching: purchasedFetching
  } = useGetMyPurchasedProductQuery({ branchId }, {
    skip: !branchId,
  });

  // Count values
  const studentCount = studentProducts?.data?.length || 0;
  const purchasedCount = purchasedProducts?.data?.length || 0;

  // Refresh handler
  const handleRefresh = () => {
    setIsRefreshing(true);
    if (activeTab === "active") {
      setRefreshKey((prev) => prev + 1);
      refetchCategories();
      refetchStudent();
    } else {
      refetchPurchased();
    }
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const isCurrentTabFetching = activeTab === "active"
    ? studentFetching || categoriesFetching
    : purchasedFetching;

  return (
    <div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 sm:mb-6 lg:mb-2">
          {/* Tabs */}
          <TabsList className="flex flex-wrap md:flex-nowrap items-center gap-1 bg-white border border-gray-200 rounded-md p-1 shadow-xs h-auto w-auto">
            {/* Student gifts */}
            <TabsTrigger
              value="active"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span className="hidden sm:inline">{t("Sovg'alar")}</span>
              <span className="sm:hidden">{t("Sovg'alar")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {studentLoading ? <CounterSkeleton /> : studentCount}
              </span>
            </TabsTrigger>

            {/* Purchased */}
            <TabsTrigger
              value="purchased"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span className="hidden sm:inline">{t("Xarid qilingan sovg'alar")}</span>
              <span className="sm:hidden">{t("Xarid")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {purchasedLoading ? <CounterSkeleton /> : purchasedCount}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* Search and Refresh */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing || isCurrentTabFetching}
              className="h-10 w-10 border-gray-300"
              title={t("Yangilash")}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing || isCurrentTabFetching ? "animate-spin" : ""}`} />
            </Button>

            <div className="relative md:w-[280px] w-full">
              <RiSearch2Line className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500" />
              <Input
                placeholder={t("Qidirish")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 text-[15px] min-h-[20px] rounded-lg border-gray-300 bg-white shadow-sm placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Student products - Lazy rendered */}
        <TabsContent value="active" className="md:mt-4">
          {activeTab === "active" && (
            <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
              <GiftCategory
                setSelectedCategoryId={setSelectedCategoryId}
                categories={categoriesData?.data || []}
                isLoading={categoriesLoading}
                isError={categoriesError}
                isFetching={categoriesFetching}
                refetch={refetchCategories}
              />
              <GiftProductStudent
                selectedCategoryId={selectedCategoryId}
                hasDebt={studentProducts?.hasDebt ?? false}
                refreshKey={refreshKey}
                search={search}
              />
            </div>
          )}
        </TabsContent>

        {/* Purchased - Lazy rendered */}
        <TabsContent value="purchased" className="mt-4">
          {activeTab === "purchased" && (
            <PurchasedProduct setActiveTab={setActiveTab} search={search} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
