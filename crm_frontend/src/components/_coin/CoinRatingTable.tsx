import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Eye, Download, RefreshCw } from "lucide-react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { eduCoin } from "@/assets";
import {
  useGetCoinRatingByBranchQuery,
  useGetSchoolStudentRatingQuery,
} from "@/features/coin-category/coinApi";
import { useGetAllSubjectsQuery } from "@/features/subjects/subjectsApi";
import { useGetAllCoursesQuery } from "@/features/courses/courseApi";
import { useGetGroupsForModalQuery } from "@/features/group/groupApi";
import { useGetClassesShortInfoQuery } from "@/features/classes/classApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useState, useMemo } from "react";
import { BASE_URL_FILE } from "@/lib/constants";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

type UserRole = "STUDENT" | "TEACHER" | "ADMIN" | "CREATOR" | "SCHOOL_STUDENT";

interface UserItem {
  id: number;
  fullName: string;
  fullname?: string; // School student API returns "fullname" (lowercase)
  role: UserRole;
  totalPlus: number;
  totalMinus: number;
  result: number;
  coins?: number; // School student API returns "coins"
  photo?: string;
}

type FilterType = "ADMIN" | "TEACHER" | "STUDENT";

export default function CoinRatingTable() {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<FilterType>("STUDENT");
  // Input state — faqat UI da ko'rsatish uchun (API chaqirmaydi)
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [groupId, setGroupId] = useState("");
  const [classId, setClassId] = useState("");

  // Applied state — faqat "Filterlash" bosilganda yangilanadi (API chaqiradi)
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");
  const [appliedSubjectId, setAppliedSubjectId] = useState("");
  const [appliedCourseId, setAppliedCourseId] = useState("");
  const [appliedGroupId, setAppliedGroupId] = useState("");
  const [appliedClassId, setAppliedClassId] = useState("");
  const itemsPerPage = 10;

  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { user } = useAuth();
  const isPrivateSchool = user?.status === "PRIVATE";

  // ISO formatga o'tkazish: YYYY-MM-DD => YYYY-MM-DDT00:00:00Z
  const toIso = (d: string) => (d ? `${d}T00:00:00Z` : undefined);

  // Filter ma'lumotlarini yuklash
  const { data: groupsData } = useGetGroupsForModalQuery(
    { branchId: Number(branchId), status: "ACTIVE" },
    { skip: !branchId || isPrivateSchool },
  );
  const { data: coursesData } = useGetAllCoursesQuery(Number(branchId), {
    skip: !branchId || isPrivateSchool,
  });
  const { data: subjectsData } = useGetAllSubjectsQuery(Number(branchId), {
    skip: !branchId || !isPrivateSchool,
  });
  const { data: classesData } = useGetClassesShortInfoQuery(Number(branchId), {
    skip: !branchId || !isPrivateSchool,
  });

  // Xodimlar (ADMIN) - faqat ADMIN tab aktiv bo'lganda yuklaydi
  const {
    data: adminData,
    isLoading: isLoadingAdmin,
    isError: isErrorAdmin,
    refetch: refetchAdmin,
  } = useGetCoinRatingByBranchQuery(
    {
      branchId: Number(branchId),
      type: "ADMIN" as any,
      page: currentPage,
      limit: itemsPerPage,
      startDate: toIso(appliedStartDate),
      endDate: toIso(appliedEndDate),
      groupId:
        appliedGroupId && appliedGroupId !== "all"
          ? Number(appliedGroupId)
          : undefined,
      courseId:
        appliedCourseId && appliedCourseId !== "all"
          ? Number(appliedCourseId)
          : undefined,
      subjectId:
        appliedSubjectId && appliedSubjectId !== "all"
          ? Number(appliedSubjectId)
          : undefined,
      classId:
        appliedClassId && appliedClassId !== "all"
          ? Number(appliedClassId)
          : undefined,
    },
    { skip: activeTab !== "ADMIN" },
  );

  // Ustozlar (TEACHER) - faqat TEACHER tab aktiv bo'lganda yuklaydi
  const {
    data: teacherData,
    isLoading: isLoadingTeacher,
    isError: isErrorTeacher,
    refetch: refetchTeacher,
  } = useGetCoinRatingByBranchQuery(
    {
      branchId: Number(branchId),
      type: "TEACHER" as any,
      page: currentPage,
      limit: itemsPerPage,
      startDate: toIso(appliedStartDate),
      endDate: toIso(appliedEndDate),
      groupId:
        appliedGroupId && appliedGroupId !== "all"
          ? Number(appliedGroupId)
          : undefined,
      courseId:
        appliedCourseId && appliedCourseId !== "all"
          ? Number(appliedCourseId)
          : undefined,
      subjectId:
        appliedSubjectId && appliedSubjectId !== "all"
          ? Number(appliedSubjectId)
          : undefined,
      classId:
        appliedClassId && appliedClassId !== "all"
          ? Number(appliedClassId)
          : undefined,
    },
    { skip: activeTab !== "TEACHER" },
  );

  // Talabalar (STUDENT) - faqat STUDENT tab aktiv bo'lganda yuklaydi
  const {
    data: studentData,
    isLoading: isLoadingStudent,
    isError: isErrorStudent,
    refetch: refetchStudent,
  } = useGetCoinRatingByBranchQuery(
    {
      branchId: Number(branchId),
      type: "STUDENT" as any,
      page: currentPage,
      limit: itemsPerPage,
      startDate: toIso(appliedStartDate),
      endDate: toIso(appliedEndDate),
      groupId:
        appliedGroupId && appliedGroupId !== "all"
          ? Number(appliedGroupId)
          : undefined,
      courseId:
        appliedCourseId && appliedCourseId !== "all"
          ? Number(appliedCourseId)
          : undefined,
      subjectId:
        appliedSubjectId && appliedSubjectId !== "all"
          ? Number(appliedSubjectId)
          : undefined,
      classId:
        appliedClassId && appliedClassId !== "all"
          ? Number(appliedClassId)
          : undefined,
    },
    { skip: activeTab !== "STUDENT" || isPrivateSchool },
  );

  // Private school student API - Coin rating bo'yicha
  const {
    data: schoolStudentData,
    isLoading: isLoadingSchool,
    isError: isErrorSchool,
    refetch: refetchSchool,
  } = useGetSchoolStudentRatingQuery(
    {
      branchId: Number(branchId),
      page: currentPage,
      limit: itemsPerPage,
      startDate: toIso(appliedStartDate),
      endDate: toIso(appliedEndDate),
      groupId:
        appliedGroupId && appliedGroupId !== "all"
          ? Number(appliedGroupId)
          : undefined,
      courseId:
        appliedCourseId && appliedCourseId !== "all"
          ? Number(appliedCourseId)
          : undefined,
      subjectId:
        appliedSubjectId && appliedSubjectId !== "all"
          ? Number(appliedSubjectId)
          : undefined,
      classId:
        appliedClassId && appliedClassId !== "all"
          ? Number(appliedClassId)
          : undefined,
    },
    { skip: !isPrivateSchool || activeTab !== "STUDENT" },
  );

  // Aktiv tabga qarab loading/error holatini aniqlash
  const getActiveState = () => {
    if (activeTab === "ADMIN") {
      return {
        data: adminData,
        isLoading: isLoadingAdmin,
        isError: isErrorAdmin,
        refetch: refetchAdmin,
      };
    }
    if (activeTab === "TEACHER") {
      return {
        data: teacherData,
        isLoading: isLoadingTeacher,
        isError: isErrorTeacher,
        refetch: refetchTeacher,
      };
    }
    // STUDENT tab
    if (isPrivateSchool) {
      return {
        data: schoolStudentData,
        isLoading: isLoadingSchool,
        isError: isErrorSchool,
        refetch: refetchSchool,
      };
    }
    return {
      data: studentData,
      isLoading: isLoadingStudent,
      isError: isErrorStudent,
      refetch: refetchStudent,
    };
  };

  const { data: currentData, isLoading, isError, refetch } = getActiveState();

  // Transform school student rating data to match the expected format
  const transformSchoolStudentData = (data: any[]): UserItem[] => {
    return data.map((item: any) => ({
      id: item.id,
      fullName: item.fullname || item.fullName || "Noma'lum",
      role: "SCHOOL_STUDENT" as UserRole,
      totalPlus: item.totalPlus || 0,
      totalMinus: item.totalMinus || 0,
      result: item.coins ?? item.result ?? 0,
      coins: item.coins ?? 0,
      photo: item.photo || null,
    }));
  };

  // Get raw data based on active tab
  const getRawData = (): UserItem[] => {
    if (activeTab === "STUDENT" && isPrivateSchool) {
      const rawData = schoolStudentData?.data || [];
      return transformSchoolStudentData(rawData);
    }
    return currentData?.data ?? [];
  };

  // Server-side pagination: use data as is (10 items)
  // Server-side pagination
  const paginatedData: UserItem[] = getRawData();

  // Maktab talabalar uchun alohida total olish (pagination ichidan)
  const getTotalItems = () => {
    if (activeTab === "STUDENT" && isPrivateSchool) {
      return (
        schoolStudentData?.pagination?.total ||
        schoolStudentData?.meta?.total ||
        schoolStudentData?.total ||
        schoolStudentData?.count ||
        0
      );
    }
    return (
      currentData?.pagination?.total ||
      currentData?.meta?.total ||
      currentData?.total ||
      currentData?.count ||
      0
    );
  };

  const totalItems = getTotalItems();
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + paginatedData.length, totalItems);

  const getRoleColor = (role: UserRole) => {
    const roleColors: Record<
      UserRole,
      { bg: string; text: string; border: string }
    > = {
      STUDENT: { bg: "#F3F4F6", text: "#6B7280", border: "#E5E7EB" },
      TEACHER: { bg: "#ECFDF5", text: "#059669", border: "#D1FAE5" },
      ADMIN: { bg: "#FEF3F2", text: "#B42318", border: "#FECDCA" },
      CREATOR: { bg: "#F0F9FF", text: "#0369A1", border: "#BAE6FD" },
      SCHOOL_STUDENT: { bg: "#F3F4F6", text: "#6B7280", border: "#E5E7EB" },
    };
    return roleColors[role];
  };

  const getRoleLabel = (role: UserRole) => {
    const roleLabels: Record<UserRole, string> = {
      STUDENT: "O'quvchi",
      TEACHER: "O'qituvchi",
      ADMIN: "Admin",
      CREATOR: "Creator",
      SCHOOL_STUDENT: "O'quvchi",
    };
    return roleLabels[role];
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as FilterType);
    setCurrentPage(1);
    // Input va applied state ikkalasini ham tozalash
    setStartDate("");
    setEndDate("");
    setAppliedStartDate("");
    setAppliedEndDate("");
    setSubjectId("");
    setCourseId("");
    setGroupId("");
    setClassId("");
    setAppliedSubjectId("");
    setAppliedCourseId("");
    setAppliedGroupId("");
    setAppliedClassId("");
  };

  const handleFilter = () => {
    // Faqat shu yerda applied state yangilanadi — API so'rovi ketadi
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
    setAppliedSubjectId(subjectId);
    setAppliedCourseId(courseId);
    setAppliedGroupId(groupId);
    setAppliedClassId(classId);
    setCurrentPage(1);
  };

  const handleClearFilter = () => {
    setStartDate("");
    setEndDate("");
    setAppliedStartDate("");
    setAppliedEndDate("");
    setSubjectId("");
    setCourseId("");
    setGroupId("");
    setClassId("");
    setAppliedSubjectId("");
    setAppliedCourseId("");
    setAppliedGroupId("");
    setAppliedClassId("");
    setCurrentPage(1);
  };

  // Skeleton loader for loading state
  const RatingSkeleton = () => (
    <div className="border rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-14" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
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
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div>
                      <Skeleton className="h-4 w-28 mb-1" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-16 rounded-full" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-16" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-16" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-14" />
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

  if (isLoading) return <RatingSkeleton />;

  if (isError) {
    return (
      <div className="w-full mt-[10px]">
        <div className="text-center text-red-500 py-8">
          {t("CoinRatingMa'lumotniyuklashdaxatoyuzberdi")}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="ml-4"
          >
            {t("CoinRatingQaytayuklash")}
          </Button>
        </div>
      </div>
    );
  }

  // Get isFetching state
  const isFetching =
    (activeTab === "ADMIN" && isLoadingAdmin) ||
    (activeTab === "TEACHER" && isLoadingTeacher) ||
    (activeTab === "STUDENT" &&
      (isPrivateSchool ? isLoadingSchool : isLoadingStudent));

  return (
    <div className="w-full mt-[10px]">
      {/* Header with Filter and Tabs */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Tabs
          defaultValue="STUDENT"
          value={activeTab}
          onValueChange={handleTabChange}
          className="w-full sm:w-auto"
        >
          <TabsList className="grid grid-cols-3 w-full sm:w-[300px]">
            <TabsTrigger value="STUDENT">
              {t("CoinRatingTalabalar")}
            </TabsTrigger>
            <TabsTrigger value="TEACHER">{t("CoinRatingUstozlar")}</TabsTrigger>
            <TabsTrigger value="ADMIN">{t("CoinRatingXodimlar")}</TabsTrigger>
          </TabsList>
        </Tabs>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2"
        >
          <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
          {t("CoinRatingYangilash")}
        </Button>
      </div>

      {/* Date Range Filter - Hamma tablar uchun ko'rinadi */}
      <div className="mb-5 flex flex-wrap items-end gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
        {activeTab === "STUDENT" && (
          <>
            {!isPrivateSchool ? (
              <>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">
                    {t("CoinRatingKurs")}
                  </label>
                  <Select value={courseId} onValueChange={setCourseId}>
                    <SelectTrigger className="h-9 w-[150px] bg-white text-gray-800">
                      <SelectValue placeholder={t("CoinRatingBarchasi")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("CoinRatingBarchasi")}
                      </SelectItem>
                      {coursesData?.data?.map((course: any) => (
                        <SelectItem
                          key={course.id}
                          value={course.id.toString()}
                        >
                          {course.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">
                    {t("CoinRatingGuruh")}
                  </label>
                  <Select value={groupId} onValueChange={setGroupId}>
                    <SelectTrigger className="h-9 w-[150px] bg-white text-gray-800">
                      <SelectValue placeholder={t("CoinRatingBarchasi")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("CoinRatingBarchasi")}
                      </SelectItem>
                      {groupsData?.data?.map((group: any) => (
                        <SelectItem key={group.id} value={group.id.toString()}>
                          {group.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">
                    {t("CoinRatingFan")}
                  </label>
                  <Select value={subjectId} onValueChange={setSubjectId}>
                    <SelectTrigger className="h-9 w-[150px] bg-white text-gray-800">
                      <SelectValue placeholder={t("CoinRatingBarchasi")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("CoinRatingBarchasi")}
                      </SelectItem>
                      {subjectsData?.data?.map((subject: any) => (
                        <SelectItem
                          key={subject.id}
                          value={subject.id.toString()}
                        >
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">
                    {t("CoinRatingSinf")}
                  </label>
                  <Select value={classId} onValueChange={setClassId}>
                    <SelectTrigger className="h-9 w-[150px] bg-white text-gray-800">
                      <SelectValue placeholder={t("CoinRatingBarchasi")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("CoinRatingBarchasi")}
                      </SelectItem>
                      {classesData?.data?.map((cls: any) => (
                        <SelectItem
                          key={cls.classId}
                          value={cls.classId.toString()}
                        >
                          <span className="font-medium">{cls.className}</span>
                          <span className="ml-1 text-gray-500">
                            {cls.description}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">
            {t("CoinRatingBoshlanishSanasi")}
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">
            {t("CoinRatingTugashSanasi")}
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate || undefined}
            className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <Button
          size="sm"
          onClick={handleFilter}
          disabled={
            !startDate &&
            !endDate &&
            !subjectId &&
            !groupId &&
            !classId &&
            !courseId
          }
          className="h-9 px-4"
        >
          {t("CoinRatingFilterlash")}
        </Button>
        {(startDate ||
          endDate ||
          subjectId ||
          groupId ||
          classId ||
          courseId) && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleClearFilter}
            className="h-9 px-4"
          >
            {t("CoinRatingTozalash")}
          </Button>
        )}
        {(startDate || endDate) && (
          <span className="text-xs text-blue-600 font-medium self-end pb-1 w-full sm:w-auto">
            {startDate && endDate
              ? `${startDate} — ${endDate}`
              : startDate
                ? `${startDate} dan`
                : `${endDate} gacha`}{" "}
            {t("CoinRatingOraligiKo'rsatilmoqda")}
          </span>
        )}
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-4 font-medium w-16 whitespace-nowrap">#</th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinRatingNomi")}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinRatingVazifasi")}
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    <ArrowUp size={14} className="text-green-600" />
                    {t("CoinRatingUmumiyPlusCoin")}
                  </div>
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    <ArrowDown size={14} className="text-red-600" />
                    {t("CoinRatingUmumiyMinusCoin")}
                  </div>
                </th>
                <th className="p-4 font-medium whitespace-nowrap">
                  {t("CoinRatingBalans")}
                </th>
                <th className="p-4 font-medium text-right whitespace-nowrap">
                  {t("CoinRatingAmallar")}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedData.map((item, index) => {
                const roleColor = getRoleColor(item.role);
                const rankNumber = startIndex + index + 1;
                const isTopThree = rankNumber <= 3;
                const isBottomFive = rankNumber > totalItems - 5;

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900 font-medium">
                        {rankNumber}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-start gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage
                            src={
                              item.photo
                                ? `${BASE_URL_FILE}/${item.photo} `
                                : ""
                            }
                            alt={item.fullName}
                          />
                          <AvatarFallback>
                            {item.fullName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm text-gray-900 font-medium">
                            {item.fullName}
                          </div>
                          <div className="text-xs text-gray-500">
                            ID: {item?.id}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <Badge
                        style={{
                          backgroundColor: roleColor.bg,
                          color: roleColor.text,
                          borderColor: roleColor.border,
                        }}
                        className="px-3 py-1.5 rounded-full border font-medium text-xs"
                      >
                        {getRoleLabel(item.role)}
                      </Badge>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <img className="w-5" src={eduCoin} alt="coin.png" />
                        <span className="text-sm font-medium text-green-600">
                          +{item.totalPlus.toLocaleString()}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <img className="w-5" src={eduCoin} alt="coin.png" />
                        <span className="text-sm font-medium text-red-600">
                          {item.totalMinus.toLocaleString()}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <img className="w-5" src={eduCoin} alt="coin.png" />
                        <span className="text-sm font-semibold text-gray-900">
                          {item.result.toLocaleString()}
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2 text-gray-500">
                        <Link
                          to={`/management/coin/user-history/${item.id}?type=${item.role === "SCHOOL_STUDENT" ? "SCHOOL_STUDENT" : item.role === "TEACHER" ? "TEACHER" : "STUDENT"}&name=${encodeURIComponent(item.fullName)}`}
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                          title="Ko'rish"
                        >
                          <Eye size={18} />
                        </Link>

                        {/* <button
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                          title="Yuklab olish">
                          <Download size={18} />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {paginatedData.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              {activeTab === "ADMIN" && t("CoinRatingXodimlarRoyxatiBos")}
              {activeTab === "TEACHER" && t("CoinRatingUstozlarRoyxatiBos")}
              {activeTab === "STUDENT" && t("CoinRatingTalabalarRoyxatiBos")}
            </div>
            <p className="text-sm text-gray-500">
              {t("CoinRatingFiltrParametrlariniOzgartiribKoring")}
            </p>
          </div>
        )}

        {/* Pagination - Only show if there's data */}
        {paginatedData.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
            <Button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
              className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            >
              ← {t("CoinRatingOldingi")}
            </Button>

            <div className="flex items-center gap-1">
              {(() => {
                const pages = [];
                const maxVisiblePages = 5;
                let startPage = Math.max(
                  1,
                  currentPage - Math.floor(maxVisiblePages / 2),
                );
                const endPage = Math.min(
                  totalPages,
                  startPage + maxVisiblePages - 1,
                );

                if (endPage - startPage + 1 < maxVisiblePages) {
                  startPage = Math.max(1, endPage - maxVisiblePages + 1);
                }

                if (startPage > 1) {
                  pages.push(
                    <Button
                      key={1}
                      onClick={() => setCurrentPage(1)}
                      size="sm"
                      variant="ghost"
                      className="h-9 w-9 rounded-md text-sm text-gray-700 hover:bg-gray-100"
                    >
                      1
                    </Button>,
                  );
                  if (startPage > 2) {
                    pages.push(
                      <span key="start-ellipsis" className="mx-1 text-gray-400">
                        ...
                      </span>,
                    );
                  }
                }

                for (let i = startPage; i <= endPage; i++) {
                  pages.push(
                    <Button
                      key={i}
                      onClick={() => setCurrentPage(i)}
                      size="sm"
                      variant={currentPage === i ? "secondary" : "ghost"}
                      className={`h-9 w-9 rounded-md text-sm ${
                        currentPage === i
                          ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {i}
                    </Button>,
                  );
                }

                if (endPage < totalPages) {
                  if (endPage < totalPages - 1) {
                    pages.push(
                      <span key="end-ellipsis" className="mx-1 text-gray-400">
                        ...
                      </span>,
                    );
                  }
                  pages.push(
                    <Button
                      key={totalPages}
                      onClick={() => setCurrentPage(totalPages)}
                      size="sm"
                      variant="ghost"
                      className="h-9 w-9 rounded-md text-sm text-gray-700 hover:bg-gray-100"
                    >
                      {totalPages}
                    </Button>,
                  );
                }

                return pages;
              })()}
            </div>

            <div className="text-sm text-gray-600">
              {startIndex + 1}-{endIndex} dan {totalItems} ta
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
              {t("CoinRatingKeyingi")} →
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
