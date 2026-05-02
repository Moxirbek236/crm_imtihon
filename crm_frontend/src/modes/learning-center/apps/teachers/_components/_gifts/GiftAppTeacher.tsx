import { useState, useRef } from "react";
import { RiSearch2Line } from "react-icons/ri";
import { RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import GiftProducts from "@/components/_gifts/GiftProducts";
import GiftCategory from "@/components/_gifts/GiftCategory";
import {
  useGetTeacherProductQuery,
  useGetStudentProductForTeacherQuery,
  useGetMyPurchasedProductQuery,
} from "@/features/gifts/giftApi";
import { useGetAllProductCategoriesQuery } from "@/features/gift-category/gift-categoryApi";
import { useAuth } from "@/contexts/AuthContext";
import PurchasedProduct from "@/components/_gifts/PurchasedProduct";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

// Counter skeleton
function CounterSkeleton() {
  return <Skeleton className="w-5 h-4 rounded-full" />;
}

export default function GiftAppTeacher() {
  const [activeTab, setActiveTab] = useState("student");
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { branchId, status } = useAuth();
  const { t } = useTranslation();

  const defaultStudentRole = status === "CENTER" ? "STUDENT" as const : "SCHOOL_STUDENT" as const;

  const numBranchId = branchId ? Number(branchId) : undefined;
  const shouldFetchCategories =
    numBranchId !== undefined && !Number.isNaN(numBranchId);

  // Qaysi tablar yuklangan - faqat bir marta yuklansin
  const loadedTabs = useRef<Set<string>>(new Set(["student"]));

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

  // Fetch active teacher gifts - faqat teacher tab ochilganda
  const {
    data: teacherProducts,
    isLoading: teacherLoading,
    refetch: refetchTeacher,
    isError: teacherError,
    isFetching: teacherFetching
  } = useGetTeacherProductQuery(
    {
      branchId: Number(branchId),
      ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
      search,
    },
    { skip: !branchId }
  );

  // Fetch student gifts - faqat student tab ochilganda
  const {
    data: studentProducts,
    isLoading: studentLoading,
    refetch: refetchStudent,
    isError: studentError,
    isFetching: studentFetching
  } = useGetStudentProductForTeacherQuery(
    {
      branchId: Number(branchId),
      studentRole: defaultStudentRole,
      ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
      search,
    },
    { skip: !branchId }
  );

  // Fetch purchased by this teacher - faqat purchased tab ochilganda
  const {
    data: purchasedProducts,
    isLoading: purchasedLoading,
    refetch: refetchPurchased,
    isFetching: purchasedFetching
  } = useGetMyPurchasedProductQuery({ branchId }, {
    skip: !branchId,
  });

  // Count values
  const teacherCount = teacherProducts?.pagination?.total || teacherProducts?.data?.length || 0;
  const studentCount = studentProducts?.pagination?.total || studentProducts?.data?.length || 0;
  const purchasedCount = purchasedProducts?.pagination?.total || purchasedProducts?.data?.length || 0;

  // Refresh handler
  const handleRefresh = () => {
    setIsRefreshing(true);
    refetchCategories();

    switch (activeTab) {
      case "teacher":
        refetchTeacher();
        break;
      case "student":
        refetchStudent();
        break;
      case "purchased":
        refetchPurchased();
        break;
    }
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Joriy tab uchun fetching holati
  const isCurrentTabFetching = (() => {
    switch (activeTab) {
      case "teacher":
        return teacherFetching || categoriesFetching;
      case "student":
        return studentFetching || categoriesFetching;
      case "purchased":
        return purchasedFetching;
      default:
        return false;
    }
  })();

  return (
    <div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 lg:mb-8">
          {/* Tabs */}
          <TabsList className="flex flex-wrap md:flex-nowrap items-center gap-1 bg-white border border-gray-200 rounded-md p-1 shadow-xs h-auto w-auto">
            {/* Student gifts */}
            <TabsTrigger
              value="student"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span className="hidden sm:inline">{t("CenterTeacher_Dashboard_Talabalar sovg'alari")}</span>
              <span className="sm:hidden">{t("CenterTeacher_Dashboard_Talabalar")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {studentLoading ? <CounterSkeleton /> : studentCount}
              </span>
            </TabsTrigger>

            {/* Teacher gifts */}
            <TabsTrigger
              value="teacher"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span className="hidden sm:inline">{t("CenterTeacher_Dashboard_O'qituvchilar sovg'alari")}</span>
              <span className="sm:hidden">{t("CenterTeacher_Dashboard_O'qituvchilar")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {teacherLoading ? <CounterSkeleton /> : teacherCount}
              </span>
            </TabsTrigger>

            {/* Purchased */}
            <TabsTrigger
              value="purchased"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span className="hidden sm:inline">{t("CenterTeacher_Dashboard_Xarid qilingan sovg'alar")}</span>
              <span className="sm:hidden">{t("CenterTeacher_Dashboard_Xarid")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {purchasedLoading ? <CounterSkeleton /> : purchasedCount}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* Search and Refresh */}
          <div className="flex items-center gap-2 mt-6">
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing || isCurrentTabFetching}
              className="h-10 w-10 border-gray-300"
              title={t("CenterTeacher_Dashboard_Yangilash")}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing || isCurrentTabFetching ? "animate-spin" : ""}`} />
            </Button>

            <div className="relative md:w-[280px] w-full">
              <RiSearch2Line className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500" />
              <Input
                placeholder={t("CenterTeacher_Dashboard_Qidirish")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 text-[15px] rounded-lg border-gray-300 bg-white shadow-sm placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Student products - Lazy rendered */}
        <TabsContent value="student">
          {activeTab === "student" && (
            <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
              <GiftCategory
                setSelectedCategoryId={setSelectedCategoryId}
                categories={categoriesData?.data || []}
                isLoading={categoriesLoading}
                isError={categoriesError}
                isFetching={categoriesFetching}
                refetch={refetchCategories}
              />
              <GiftProducts
                selectedCategoryId={selectedCategoryId}
                roleType={defaultStudentRole}
                type="ACTIVE"
                products={studentProducts?.data || []}
                isLoading={studentLoading}
                isError={studentError}
                isFetching={studentFetching}
                refetch={refetchStudent}
              />
            </div>
          )}
        </TabsContent>

        {/* Teacher products - Lazy rendered */}
        <TabsContent value="teacher">
          {activeTab === "teacher" && (
            <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
              <GiftCategory
                setSelectedCategoryId={setSelectedCategoryId}
                categories={categoriesData?.data || []}
                isLoading={categoriesLoading}
                isError={categoriesError}
                isFetching={categoriesFetching}
                refetch={refetchCategories}
              />
              <GiftProducts
                selectedCategoryId={selectedCategoryId}
                roleType="TEACHER"
                type="ACTIVE"
                products={teacherProducts?.data || []}
                isLoading={teacherLoading}
                isError={teacherError}
                isFetching={teacherFetching}
                refetch={refetchTeacher}
              />
            </div>
          )}
        </TabsContent>

        {/* Purchased - Lazy rendered */}
        <TabsContent value="purchased">
          {activeTab === "purchased" && (
            <PurchasedProduct setActiveTab={setActiveTab} search={search} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
