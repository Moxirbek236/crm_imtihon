import { useState, useRef, useMemo } from "react";
import { RiSearch2Line } from "react-icons/ri";
import { RefreshCw } from "lucide-react";
import { Input } from "../ui/input";
import GiftCategory from "./GiftCategory";
import GiftProducts from "./GiftProducts";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import GiftsTable from "./GiftsTable";
import {
  useGetAllProductsQuery,
  useGetPurchasedProductsQuery,
} from "@/features/gifts/giftApi";
import { useGetAllProductCategoriesQuery } from "@/features/gift-category/gift-categoryApi";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { useTranslation } from "react-i18next";

// Tab counter skeleton
function CounterSkeleton() {
  return <Skeleton className="w-6 h-5 rounded-full" />;
}

export default function GiftsAll() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("student");
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const limit = 10;

  const { branchId, status } = useAuth();

  const defaultStudentRole =
    status === "CENTER" ? ("STUDENT" as const) : ("SCHOOL_STUDENT" as const);
  // Qaysi tablar yuklangan - faqat bir marta yuklansin
  const loadedTabs = useRef<Set<string>>(
    new Set(["student", "teacher", "puchased-users", "archive"]),
  );

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    loadedTabs.current.add(tab);
  };

  // ============ MARKAZLASHTIRILGAN API SO'ROVLARI ============

  // Kategoriyalar - barcha tablar uchun umumiy
  const numBranchId = branchId ? Number(branchId) : undefined;
  const shouldFetchCategories =
    numBranchId !== undefined && !isNaN(numBranchId);

  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
    isFetching: categoriesFetching,
  } = useGetAllProductCategoriesQuery(undefined, {
    skip: !shouldFetchCategories,
  });

  // Teacher products - faqat kerak bo'lganda
  const shouldFetchTeacher = loadedTabs.current.has("teacher");
  // numBranchId yuqorida hisoblangan

  const {
    data: teacherProductsData,
    isLoading: teacherLoading,
    isError: teacherError,
    refetch: refetchTeacher,
    isFetching: teacherFetching,
  } = useGetAllProductsQuery(
    {
      role: "TEACHER",
      branchId: numBranchId,
      status: "ACTIVE",
      ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    { skip: !numBranchId || isNaN(numBranchId) || !shouldFetchTeacher },
  );

  // Student products - faqat kerak bo'lganda
  const shouldFetchStudent = loadedTabs.current.has("student");
  const {
    data: studentProductsData,
    isLoading: studentLoading,
    isError: studentError,
    refetch: refetchStudent,
    isFetching: studentFetching,
  } = useGetAllProductsQuery(
    {
      role: defaultStudentRole,
      branchId: numBranchId,
      status: "ACTIVE",
      ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    { skip: !numBranchId || isNaN(numBranchId) || !shouldFetchStudent },
  );

  // Purchased products - faqat kerak bo'lganda
  const shouldFetchPurchased = loadedTabs.current.has("puchased-users");
  const {
    data: purchasedProductsData,
    isLoading: purchasedLoading,
    isError: purchasedError,
    refetch: refetchPurchased,
    isFetching: purchasedFetching,
  } = useGetPurchasedProductsQuery(
    {
      branchId: numBranchId || 0,
      page: currentPage,
      limit,
    },
    { skip: !numBranchId || isNaN(numBranchId) || !shouldFetchPurchased },
  );

  // Archive - faqat archive tab ochilganda
  const shouldFetchArchive = loadedTabs.current.has("archive");
  const {
    data: archivedProductsStudent,
    isLoading: archiveStudentLoading,
    refetch: refetchArchiveStudent,
    isFetching: archiveStudentFetching,
  } = useGetAllProductsQuery(
    {
      role: defaultStudentRole,
      branchId: numBranchId,
      status: "INACTIVE",
      ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    { skip: !numBranchId || isNaN(numBranchId) || !shouldFetchArchive },
  );

  const {
    data: archivedProductsTeacher,
    isLoading: archiveTeacherLoading,
    refetch: refetchArchiveTeacher,
    isFetching: archiveTeacherFetching,
  } = useGetAllProductsQuery(
    {
      role: "TEACHER",
      branchId: numBranchId,
      status: "INACTIVE",
      ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    { skip: !numBranchId || isNaN(numBranchId) || !shouldFetchArchive },
  );

  // Calculate counts
  const teacherCount = teacherProductsData?.data?.length || 0;
  const studentCount = studentProductsData?.data?.length || 0;
  const purchasedCount = purchasedProductsData?.data?.length || 0;
  const archivedCount1 = archivedProductsStudent?.data?.length || 0;
  const archivedCount2 = archivedProductsTeacher?.data?.length || 0;

  // Refresh all data for current tab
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
      case "puchased-users":
        refetchPurchased();
        break;
      case "archive":
        refetchArchiveStudent();
        refetchArchiveTeacher();
        break;
    }
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Joriy tab uchun fetching holati
  const isCurrentTabFetching = useMemo(() => {
    switch (activeTab) {
      case "teacher":
        return teacherFetching || categoriesFetching;
      case "student":
        return studentFetching || categoriesFetching;
      case "puchased-users":
        return purchasedFetching;
      case "archive":
        return (
          archiveStudentFetching || archiveTeacherFetching || categoriesFetching
        );
      default:
        return false;
    }
  }, [
    activeTab,
    teacherFetching,
    studentFetching,
    purchasedFetching,
    archiveStudentFetching,
    archiveTeacherFetching,
    categoriesFetching,
  ]);

  return (
    <div>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <TabsList className="flex flex-wrap md:flex-nowrap items-center gap-1 bg-white border border-gray-200 rounded-md p-1 shadow-xs h-auto w-auto">
            <TabsTrigger
              value="student"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span>{t("GiftsAllO'quvchi")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {studentLoading ? <CounterSkeleton /> : studentCount}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="teacher"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span>{t("GiftsAllO'qituvchi")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {teacherLoading ? <CounterSkeleton /> : teacherCount}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="puchased-users"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span>{t("GiftsAllXaridlarRo'yxati")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {purchasedLoading ? <CounterSkeleton /> : purchasedCount}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="archive"
              className="px-5 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 text-gray-500 hover:text-gray-700 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm flex items-center gap-2"
            >
              <span>{t("GiftsAllArxiv")}</span>
              <span className="px-2 py-[1px] rounded-full border border-[#E9D7FE] bg-[#F9F5FF] text-xs font-medium text-[#6941C6] leading-none flex items-center">
                {archiveStudentLoading || archiveTeacherLoading ? (
                  <CounterSkeleton />
                ) : (
                  archivedCount1 + archivedCount2
                )}
              </span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-3">
            {/* Refresh tugmasi */}
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing || isCurrentTabFetching}
              className="h-10 w-10 border-gray-300"
              title={t("GiftsAllYangilash")}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing || isCurrentTabFetching ? "animate-spin" : ""}`}
              />
            </Button>

            <div className="relative w-[280px]">
              <RiSearch2Line className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500" />
              <Input
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 text-[15px] rounded-lg border-gray-300 bg-white shadow-sm placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Tab contents - DATA propslar bilan */}
        <TabsContent value="teacher">
          {activeTab === "teacher" && (
            <div className="flex gap-6 max-[1400px]:flex-col">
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
                products={teacherProductsData?.data || []}
                isLoading={teacherLoading}
                isError={teacherError}
                isFetching={teacherFetching}
                refetch={refetchTeacher}
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="student">
          {activeTab === "student" && (
            <div className="flex gap-6 max-[1400px]:flex-col">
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
                products={studentProductsData?.data || []}
                isLoading={studentLoading}
                isError={studentError}
                isFetching={studentFetching}
                refetch={refetchStudent}
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="puchased-users">
          {activeTab === "puchased-users" && (
            <GiftsTable search={search} type="CREATOR" />
          )}
        </TabsContent>

        <TabsContent value="archive">
          {activeTab === "archive" && (
            <div className="flex gap-6 max-[1400px]:flex-col">
              <GiftCategory
                setSelectedCategoryId={setSelectedCategoryId}
                categories={categoriesData?.data || []}
                isLoading={categoriesLoading}
                isError={categoriesError}
                isFetching={categoriesFetching}
                refetch={refetchCategories}
              />
              <div className="flex flex-col gap-4 flex-1">
                <div>
                  <h3 className="font-medium mb-3">
                    {t("GiftsAllOqituvchisovg'alariarxivi")}
                  </h3>
                  <GiftProducts
                    selectedCategoryId={selectedCategoryId}
                    roleType="TEACHER"
                    type="INACTIVE"
                    products={archivedProductsTeacher?.data || []}
                    isLoading={archiveTeacherLoading}
                    isError={false}
                    isFetching={archiveTeacherFetching}
                    refetch={refetchArchiveTeacher}
                  />
                </div>
                <hr />
                <div>
                  <h3 className="font-medium mb-3">
                    {t("GiftsAllOquvchisovg'alariarxivi")}
                  </h3>
                  <GiftProducts
                    selectedCategoryId={selectedCategoryId}
                    roleType={defaultStudentRole}
                    type="INACTIVE"
                    products={archivedProductsStudent?.data || []}
                    isLoading={archiveStudentLoading}
                    isError={false}
                    isFetching={archiveStudentFetching}
                    refetch={refetchArchiveStudent}
                  />
                </div>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
