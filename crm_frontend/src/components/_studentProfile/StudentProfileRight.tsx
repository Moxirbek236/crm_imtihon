import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StudentProfileRightHistory from "./StudentProfileRightHistory";
import StudentProfileRightFinance from "./StudentProfileRightFinance";
import { formatDate } from "@/lib/helpers/ui";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowRight,
  Snowflake,
  Percent,
  Edit2,
  Trash2,
  Calendar,
  Hash,
  RefreshCw,
} from "lucide-react";
import { useState, useMemo } from "react";
import DiscountModal from "./DeptEditModal";
import DiscountDeleteModal from "./DiscountDeleteModal";
import DiscountEditModal from "./DiscountEditModal";
import { useGetStudentDiscountsQuery } from "@/features/group/groupApi";
import StudentLeftContentCoin from "./StudentLeftContentCoin";
import SingleStudentHistoryTable from "./SingleStudentHistoryTable";
import PaymentHistoryByStudent from "./PaymentHistoryByStudent";
import { useTranslation } from "react-i18next";
import UpdatePaymentEndDateModal from "./UpdatePaymentEndDateModal";

export interface DiscountData {
  id: number;
  studentGroupId: number;
  userId: number;
  branchId: number;
  type: "FIXED" | "PERCENT";
  value: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: "ACTIVE" | "INACTIVE" | "EXPIRED";
  createdAt: string;
  updatedAt: string;
  studentGroupName?: string;
  branch: {
    id: number;
    name: string;
    center: {
      id: number;
      name: string;
      logo: string;
      phone: string;
      status: string;
      description: string;
      subdomain: string;
      updatedAt: string;
      createdAt: string;
    };
  };
  studentGroup: {
    id: number;
    groupId: number;
    studentId: number;
    branchId: number;
    status: string;
    updatedAt: string;
    createdAt: string;
    group?: {
      id: number;
      name: string;
      course?: {
        name: string;
      };
    };
  };
}

interface Course {
  id: number;
  name: string;
  durationMinut: number;
}

interface Group {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  days: number[];
  course: Course;
  status: "ACTIVE" | "inactive" | "completed" | "archived" | "FREEZ";
}

interface StudentGroup {
  group: Group;
}

interface StudentData {
  id: number;
  photo: string;
  fullname: string;
  birthdate: string;
  email: string;
  gender: string;
  phone: string;
  otherDetails: string;
  studentGroup: StudentGroup[];
}

interface StudentProfileRightProps {
  data: StudentData | null;
  isLoading: boolean;
  error: any;
  studentId: number;
}

export default function StudentProfileRight({
  data,
  isLoading,
  error,
  studentId,
}: any) {
  const student = data?.data;
  const { branchId } = useAuth();
  const { t } = useTranslation();
  // RTK Query for student-specific discounts
  const {
    data: studentDiscountsData,
    isLoading: isDiscountsLoading,
    error: discountsError,
    refetch: refetchDiscounts,
  } = useGetStudentDiscountsQuery(
    { branchId, studentId },
    {
      skip: !branchId || !studentId,
    },
  );

  const [activeTab, setActiveTab] = useState<
    | "ACTIVE"
    | "ARCHIEVE"
    | "FREEZ"
    | "discounts"
    | "COIN"
    | "HISTORY"
    | "PAYMENT_HISTORY"
  >("ACTIVE");
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [selectedGroupForDiscount, setSelectedGroupForDiscount] =
    useState<any>(null);

  // Discounts state
  const [discounts, setDiscounts] = useState<DiscountData[]>([]);
  const [editingDiscount, setEditingDiscount] = useState<DiscountData | null>(
    null,
  );
  const [deletingDiscount, setDeletingDiscount] = useState<DiscountData | null>(
    null,
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Payment End Date states
  const [groupTabs, setGroupTabs] = useState<Record<number, string>>({});
  const [updatingPaymentEndDateGroup, setUpdatingPaymentEndDateGroup] =
    useState<any>(null);

  // Process discounts data when it changes
  useMemo(() => {
    if (studentDiscountsData?.success && studentDiscountsData.data) {
      setDiscounts(studentDiscountsData.data);
    } else {
      setDiscounts([]);
    }
  }, [studentDiscountsData, studentId]);

  const dayLabels: Record<number, string> = {
    0: "Yakshanba",
    1: "Dushanba",
    2: "Seshanba",
    3: "Chorshanba",
    4: "Payshanba",
    5: "Juma",
    6: "Shanba",
  };

  // Separate groups into active, archived, and frozen based on group status
  const { activeGroups, archivedGroups, freezGroups } = useMemo(() => {
    if (!student?.groups) {
      return { activeGroups: [], archivedGroups: [], freezGroups: [] };
    }

    const active = [];
    const archived = [];
    const freez = [];

    for (const group of student.groups) {
      // Check group status to determine category
      if (group.status === "FREEZ") {
        freez.push(group);
      } else if (
        group.status === "ACTIVE" ||
        group.status === "inactive" ||
        group.status === "EXITE" ||
        group.status === "EXIT"
      ) {
        active.push(group);
      } else if (group.status === "completed" || group.status === "archived") {
        archived.push(group);
      } else {
        // Fallback to date-based logic if status is not available
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endDate = new Date(group.endDate);
        endDate.setHours(0, 0, 0, 0);

        if (endDate >= today) {
          active.push(group);
        } else {
          archived.push(group);
        }
      }
    }

    // Sort active groups: actives first, then EXITE, then by start date
    active.sort((a, b) => {
      const aIsExite = a.status === "EXITE" || a.status === "EXIT";
      const bIsExite = b.status === "EXITE" || b.status === "EXIT";
      if (!aIsExite && bIsExite) return -1;
      if (aIsExite && !bIsExite) return 1;
      return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
    });

    // Sort archived groups by end date (newest first)
    archived.sort(
      (a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime(),
    );

    // Sort frozen groups by freeze date or start date (newest first)
    freez.sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
    );

    return {
      activeGroups: active,
      archivedGroups: archived,
      freezGroups: freez,
    };
  }, [student?.groups]);

  // Get all groups for the modal dropdown
  const allGroups = useMemo(() => {
    if (!student?.groups) return [];
    return [...activeGroups, ...freezGroups, ...archivedGroups];
  }, [student?.groups, activeGroups, freezGroups, archivedGroups]);

  const formatDays = (days: number[]) => {
    return days.map((d) => dayLabels[d]).join(", ");
  };

  const formatDateRange = (startDate: string, endDate: string) => {
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium border-green-200 bg-green-50 text-green-700">
            {t("StudentProfileRightFaol")}
          </span>
        );
      case "INACTIVE":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium border-yellow-200 bg-yellow-50 text-yellow-700">
            {t("StudentProfileRightNofaol")}
          </span>
        );
      case "EXITE":
      case "EXIT":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium border-red-200 bg-red-50 text-red-600">
            {t("StudentProfileRightGuruhniTarkEtgan")}
          </span>
        );
      case "COMPLETED":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium border-blue-200 bg-blue-50 text-blue-700">
            {t("StudentProfileRightYakunlangan")}
          </span>
        );
      case "ARCHIEVED":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium border-red-200 bg-red-50 text-red-700">
            {t("StudentProfileRightArxivlangan")}
          </span>
        );
      case "FREEZ":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium border-cyan-200 bg-cyan-50 text-cyan-700">
            <Snowflake className="w-3 h-3 mr-1" />
            {t("StudentProfileRightMuzlatilgan")}
          </span>
        );
      default:
        return null;
    }
  };

  const getDiscountStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
            {t("StudentProfileRightFaol")}
          </span>
        );
      case "INACTIVE":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
            {t("StudentProfileRightNofaol")}
          </span>
        );
      case "EXPIRED":
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
            {t("StudentProfileRightMuddatiTugagan")}
          </span>
        );
      default:
        return null;
    }
  };

  const getDiscountTypeBadge = (type: string) => {
    if (type === "FIXED") {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-purple-50 text-purple-700">
          <Hash className="w-3 h-3 mr-1" />
          {t("StudentProfileRightMiqdoriy")}
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700">
          <Percent className="w-3 h-3 mr-1" />
          {t("StudentProfileRightFoizli")}
        </span>
      );
    }
  };

  const formatDiscountValue = (discount: DiscountData) => {
    if (discount.type === "FIXED") {
      return (
        <span className="font-semibold text-green-600">
          {discount.value.toLocaleString()} UZS
        </span>
      );
    } else {
      return (
        <span className="font-semibold text-blue-600">{discount.value}%</span>
      );
    }
  };

  const handleOpenDiscountModal = (group?: any) => {
    if (group) {
      setSelectedGroupForDiscount(group);
    } else {
      setSelectedGroupForDiscount(null);
    }
    setIsDiscountModalOpen(true);
  };

  const handleEditDiscount = (discount: DiscountData) => {
    setEditingDiscount(discount);
    setIsEditModalOpen(true);
  };

  const handleDeleteDiscount = (discount: DiscountData) => {
    setDeletingDiscount(discount);
    setIsDeleteModalOpen(true);
  };

  const handleUpdateDiscount = (updatedDiscount: DiscountData) => {
    // Update local state and refetch from server
    setDiscounts((prev) =>
      prev.map((d) => (d.id === updatedDiscount.id ? updatedDiscount : d)),
    );
    setIsEditModalOpen(false);
    setEditingDiscount(null);
    // Refetch to ensure data consistency
    refetchDiscounts();
  };

  const handleDeleteConfirm = () => {
    if (deletingDiscount) {
      setDiscounts((prev) => prev.filter((d) => d.id !== deletingDiscount.id));
      setIsDeleteModalOpen(false);
      setDeletingDiscount(null);
      refetchDiscounts();
    }
  };

  const handleRefreshDiscounts = () => {
    refetchDiscounts();
  };

  const renderGroupCard = (studentGroup: any, index: number) => {
    const formattedDays = formatDays(studentGroup.days);
    const dateRange = formatDateRange(
      studentGroup.startDate,
      studentGroup.endDate,
    );
    const statusBadge = getStatusBadge(studentGroup.status);

    return (
      <div
        key={studentGroup.id}
        className="w-full bg-white rounded-xl p-4 md:p-6 shadow-sm mb-3 md:mb-4"
      >
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value={`item-${studentGroup.id}`}>
            <AccordionTrigger className="no-underline hover:no-underline [&[data-state=open]>div]:mb-4">
              <div className="w-full pr-2">
                {/* Group Header */}
                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
                  <Link
                    to={`/groups/${studentGroup.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-base md:text-lg font-semibold hover:text-main hover:underline transition-colors"
                  >
                    {studentGroup.name}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium border-[#E9D7FE] bg-[#F9F5FF] text-purple-700">
                      {studentGroup.course.name}
                    </span>
                    <div className="border-2 border-[#D0D5DD] text-xs px-2 py-0.5 rounded-md">
                      {dateRange}
                    </div>
                    {statusBadge}
                    <Link
                      to={`/groups/${studentGroup.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold text-main border border-main/30 bg-main/5 hover:bg-main/10 transition-colors"
                    >
                      {t("StudentProfileRightGuruhgaOtish")}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Schedule Info */}
                <div className="flex flex-wrap gap-3 items-center mt-2 md:mt-3">
                  <span className="text-main font-semibold text-xs md:text-sm">
                    {formattedDays} • {studentGroup.course.durationMinut}{" "}
                    {t("StudentProfileRightDaqiqa")}
                  </span>

                  {studentGroup.course.price && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-green-50 border border-green-200 text-green-700 text-xs font-semibold">
                      {t("StudentProfileRightGuruhNarxi")}{" "}
                      {new Intl.NumberFormat("uz-UZ").format(
                        studentGroup.course.price,
                      )}{" "}
                      {t("StudentProfileRightSoM")}
                    </span>
                  )}
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent>
              <Tabs
                value={groupTabs[studentGroup.id] || "info"}
                onValueChange={(val) =>
                  setGroupTabs((prev) => ({ ...prev, [studentGroup.id]: val }))
                }
                className="w-full"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <TabsList className="grid w-[320px] grid-cols-2 bg-gray-100 rounded-lg">
                    <TabsTrigger
                      value="info"
                      className="text-xs md:text-sm px-2"
                    >
                      {t("StudentProfileRightDavomatVaCoin")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="coin"
                      className="text-xs md:text-sm px-2"
                    >
                      {t("StudentProfileRightTolovlar")}
                    </TabsTrigger>
                  </TabsList>

                  {(groupTabs[studentGroup.id] || "info") === "coin" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setUpdatingPaymentEndDateGroup(studentGroup);
                      }}
                      className="flex items-center gap-1.5 px-3 cursor-pointer py-2 border border-[#D0D5DD] bg-white text-[#344054] rounded-md hover:bg-gray-50 text-xs font-semibold transition-colors "
                    >
                      <Calendar size={14} className="text-purple-600" />
                      <span>{t("EditPaymentEndDate")}</span>
                    </button>
                  )}
                </div>

                <TabsContent value="info" className="mt-4">
                  <StudentProfileRightHistory
                    groupId={studentGroup?.id}
                    studentId={studentId}
                  />
                </TabsContent>

                <TabsContent value="coin" className="mt-4">
                  <StudentProfileRightFinance
                    groupId={studentGroup?.id}
                    studentId={studentId}
                    studentName={student?.fullname || data?.fullname}
                    groupName={studentGroup?.name}
                  />
                </TabsContent>
              </Tabs>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    );
  };

  const renderDiscountsTab = () => {
    if (isDiscountsLoading) {
      return (
        <div className="w-full bg-white rounded-xl p-8 shadow-sm">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-main"></div>
          </div>
        </div>
      );
    }

    // Bck API returns 404 when there are no discounts, treat it as empty
    const isNotFoundError =
      discountsError && (discountsError as any)?.status === 404;

    if (discountsError && !isNotFoundError) {
      return (
        <div className="w-full bg-white rounded-xl p-8 shadow-sm text-center">
          <div className="text-red-500 mb-2">
            {t(
              "StudentProfileRightChegirmamalumotlariniyuklashdaxatolikyuzberdi",
            )}
          </div>
          <button
            onClick={handleRefreshDiscounts}
            className="flex items-center gap-2 px-4 py-2 bg-main text-white rounded-lg hover:bg-main-dark"
          >
            <RefreshCw className="w-4 h-4" />
            {t("StudentProileRightQaytaurinish")}
          </button>
        </div>
      );
    }

    if (discounts.length === 0) {
      return (
        <div className="w-full bg-white rounded-xl p-8 md:p-12 shadow-sm text-center">
          <div className="mx-auto max-w-md">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <Percent className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("StudentProfileChegirmalarmavjudemas")}
            </h3>
            <p className="text-gray-600">
              {t("StudentProfileUshbuo'quvchidahozirdachegirmalarmavjudemas")}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full">
        {/* ── MOBILE: Card layout (hidden on md+) ── */}
        <div className="flex flex-col gap-3 md:hidden">
          {discounts.map((discount) => (
            <div
              key={discount.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
            >
              {/* Purple top accent */}
              <div className="h-1 bg-[#7F56D9]" />

              <div className="p-4">
                {/* Header: group name + actions */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 text-[14px] leading-snug truncate">
                      {discount.studentGroupName ||
                        discount.studentGroup?.group?.name ||
                        t("StudentProfileRightNoma'lumguruh")}
                    </div>
                    {discount.studentGroup?.group?.course?.name && (
                      <div className="text-[11px] text-[#667085] mt-0.5 truncate">
                        {discount.studentGroup.group.course.name}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleEditDiscount(discount)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title={t("StudentProfileRightTahrirlash")}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteDiscount(discount)}
                      className={`p-2 rounded-lg transition-colors ${
                        discount.status === "ACTIVE"
                          ? "text-red-500 hover:bg-red-50"
                          : "text-green-600 hover:bg-green-50"
                      }`}
                      title={
                        discount.status === "ACTIVE"
                          ? t("StudentProfileRightOchirish")
                          : t("StudentProfileRightFaollashtirish")
                      }
                    >
                      {discount.status === "ACTIVE" ? (
                        <Trash2 className="w-4 h-4" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-100 my-3" />

                {/* Info grid */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {/* Miqdor / Foiz */}
                  <div>
                    <p className="text-[10px] font-semibold text-[#667085] uppercase tracking-wide mb-1">
                      {t("StudentProfileRightMiqdorFoiz")}
                    </p>
                    <div className="text-sm">
                      {formatDiscountValue(discount)}
                    </div>
                  </div>

                  {/* Holati */}
                  <div>
                    <p className="text-[10px] font-semibold text-[#667085] uppercase tracking-wide mb-1">
                      {t("StudentProfileRightHolati")}
                    </p>
                    {getDiscountStatusBadge(discount.status)}
                  </div>

                  {/* Sana */}
                  <div>
                    <p className="text-[10px] font-semibold text-[#667085] uppercase tracking-wide mb-1">
                      {t("StudentProfileRightSana")}
                    </p>
                    <div className="text-[12px] text-[#344054]">
                      <div className="font-medium">
                        {formatDate(discount.startDate)}
                      </div>
                      <div className="text-[#667085]">
                        {formatDate(discount.endDate)}
                      </div>
                    </div>
                  </div>

                  {/* Admin */}
                  <div>
                    <p className="text-[10px] font-semibold text-[#667085] uppercase tracking-wide mb-1">
                      {t("StudentProfileRightAdmin")}
                    </p>
                    <div className="text-[12px] text-[#344054] font-medium">
                      ID: {discount.userId}
                    </div>
                    <div className="text-[11px] text-[#667085]">
                      {formatDate(discount.createdAt)}
                    </div>
                  </div>

                  {/* Sabab — full width */}
                  <div className="col-span-2">
                    <p className="text-[10px] font-semibold text-[#667085] uppercase tracking-wide mb-1">
                      {t("StudentProfileRightSabab")}
                    </p>
                    <div className="text-[12px] text-[#475467] line-clamp-2">
                      {discount.reason || "—"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── DESKTOP: Table layout (hidden on mobile) ── */}
        <div className="hidden md:block w-full bg-white rounded-xl shadow-sm overflow-hidden mb-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F9FAFB] border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4 text-left text-[11px] font-bold text-[#475467] uppercase tracking-wider">
                    {t("StudentProfileRightGuruhNomi")}
                  </th>
                  <th className="py-3 px-4 text-left text-[11px] font-bold text-[#475467] uppercase tracking-wider">
                    {t("StudentProfileRightMiqdorFoiz")}
                  </th>
                  <th className="py-3 px-4 text-left text-[11px] font-bold text-[#475467] uppercase tracking-wider">
                    {t("StudentProfileRightBoshlanishTugash")}
                  </th>
                  <th className="py-3 px-4 text-left text-[11px] font-bold text-[#475467] uppercase tracking-wider">
                    {t("StudentProfileRightSabab")}q
                  </th>
                  <th className="py-3 px-4 text-left text-[11px] font-bold text-[#475467] uppercase tracking-wider">
                    {t("StudentProfileRightHolati")}
                  </th>
                  <th className="py-3 px-4 text-left text-[11px] font-bold text-[#475467] uppercase tracking-wider">
                    {t("StudentProfileRightAdmin")}
                  </th>
                  <th className="py-3 px-4 text-center text-[11px] font-bold text-[#475467] uppercase tracking-wider">
                    <div className="flex items-center justify-center gap-2 ml-8">
                      <span>{t("StudentProfileRightAmallar")}</span>
                      <button
                        onClick={handleRefreshDiscounts}
                        className="p-1 text-gray-400 hover:text-main transition-colors rounded-md hover:bg-gray-100"
                        title={t("StudentProfileRightYangilash")}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {discounts.map((discount) => (
                  <tr
                    key={discount.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="font-semibold text-gray-900 text-sm">
                        {discount.studentGroupName ||
                          discount.studentGroup?.group?.name ||
                          t("StudentProfileRightNoma'lumGuruh")}
                      </div>
                      {discount.studentGroup?.group?.course?.name && (
                        <div className="text-[11px] text-[#667085] mt-0.5">
                          {discount.studentGroup?.group?.course?.name}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 text-sm whitespace-nowrap">
                      {formatDiscountValue(discount)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col text-[11px] text-[#344054] gap-0.5 whitespace-nowrap">
                        <span className="font-medium">
                          {formatDate(discount.startDate)} —
                        </span>
                        <span className="text-[#667085]">
                          {formatDate(discount.endDate)}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="text-sm text-[#475467] line-clamp-2 max-w-[200px]">
                        {discount.reason}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {getDiscountStatusBadge(discount.status)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-[11px] leading-tight">
                        <div className="font-medium text-[#344054]">
                          ID: {discount.userId}
                        </div>
                        <div className="text-[#667085] mt-1 whitespace-nowrap">
                          {formatDate(discount.createdAt)}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => handleEditDiscount(discount)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title={t("StudentProfileRightTahrirlash")}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDiscount(discount)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            discount.status === "ACTIVE"
                              ? "text-red-600 hover:bg-red-50"
                              : "text-green-600 hover:bg-green-50"
                          }`}
                          title={
                            discount.status === "ACTIVE"
                              ? t("StudentProfileRightOchirish")
                              : t("StudentProfileRightFaollashtirish")
                          }
                        >
                          {discount.status === "ACTIVE" ? (
                            <Trash2 className="w-4 h-4" />
                          ) : (
                            <RefreshCw className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderEmptyState = () => (
    <div className="w-full bg-white rounded-xl p-8 md:p-12 shadow-sm text-center">
      <div className="mx-auto max-w-md">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
          {activeTab === "FREEZ" ? (
            <Snowflake className="w-8 h-8 text-gray-400" />
          ) : activeTab === "discounts" ? (
            <Percent className="w-8 h-8 text-gray-400" />
          ) : (
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          )}
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {activeTab === "ACTIVE"
            ? t("StudentProfileRightFaolguruhlarmavjudemas")
            : activeTab === "ARCHIEVE"
              ? t("StudentProfileRightArxivlanganGuruhlarMavjudEmas")
              : activeTab === "discounts"
                ? t("StudentProfileRightChegirmalarMavjudEmas")
                : t("StudentProfileRightMuzlatilganGuruhlarMavjudEmas")}
        </h3>
        <p className="text-gray-600">
          {activeTab === "ACTIVE"
            ? t("StudentProfileRightFaolGuruhlarMavjudEmasDescription")
            : activeTab === "ARCHIEVE"
              ? t("StudentProfileRightArxivlanganGuruhlarMavjudEmasDescription")
              : activeTab === "discounts"
                ? t("StudentProfileRightChegirmalarMavjudEmasDescription")
                : t(
                    "StudentProfileRightMuzlatilganGuruhlarMavjudEmasDescription",
                  )}
        </p>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="col-span-1 lg:col-span-5 w-full flex items-center justify-center py-12">
        <div className="text-gray-500">
          {t("StudentProfileRightYuklanmoqda")}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="col-span-1 lg:col-span-5 w-full flex items-center justify-center py-12">
        <div className="text-gray-600">
          {t("StudentProfileRightMalumotlarTopilmadi")}
        </div>
      </div>
    );
  }

  return (
    <div className="col-span-1 lg:col-span-5 w-full">
      {/* Header: tabs row + action button */}
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          {/* ── MOBILE: select dropdown (hidden on md+) ── */}
          <div className="flex-1 md:hidden">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as any)}
              className="w-full h-9 px-3 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-main/40 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <option value="ACTIVE">
                {t("StudentHistoryTableActive")} ({activeGroups.length})
              </option>
              <option value="COIN">
                {t("StudentHistoryTableCoinlarTarixi")}
              </option>
              <option value="FREEZ">
                {t("StudentHistoryTableMuzlatilganGuruhlar")} (
                {freezGroups.length})
              </option>
              <option value="ARCHIEVE">
                {t("StudentHistoryTableArxivlanganGuruhlar")} (
                {archivedGroups.length})
              </option>
              <option value="discounts">
                {t("StudentHistoryTableOquvchiChegirmalari")} (
                {discounts.length})
              </option>
              <option value="PAYMENT_HISTORY">
                {t("StudentHistoryTableTolovTarixi")}
              </option>
              <option value="HISTORY">
                {t("StudentHistoryTableTalabaTarixi")}
              </option>
            </select>
          </div>

          {/* ── DESKTOP: scrollable pill tabs (hidden on mobile) ── */}
          <div className="hidden md:flex items-center gap-0.5 bg-white border border-gray-200 rounded-md p-1 shadow-xs overflow-x-auto scrollbar-hide flex-1 md:flex-none">
            <button
              className={`px-3 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${activeTab === "ACTIVE" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("ACTIVE")}
            >
              {t("StudentProfileRightFaol")}({activeGroups.length})
            </button>
            <button
              className={`px-3 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${activeTab === "COIN" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("COIN")}
            >
              {t("StudentHistoryTableCoinlarTarixi")}
            </button>
            <button
              className={`px-3 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${activeTab === "FREEZ" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("FREEZ")}
            >
              {t("StudentProfileRightMuzlatilgan")} ({freezGroups.length})
            </button>
            <button
              className={`px-3 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${activeTab === "ARCHIEVE" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("ARCHIEVE")}
            >
              {t("StudentProfileRightArxiv")}({archivedGroups.length})
            </button>
            <button
              className={`px-3 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${activeTab === "discounts" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("discounts")}
            >
              {t("StudentProfileRightChegirmalar1")}({discounts.length})
            </button>
            <button
              className={`px-3 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${activeTab === "PAYMENT_HISTORY" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("PAYMENT_HISTORY")}
            >
              {t("StudentProfileRightTo'lovTarixi1")}
            </button>
            <button
              className={`px-3 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${activeTab === "HISTORY" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              onClick={() => setActiveTab("HISTORY")}
            >
              {t("StudentProfileRightTarix1")}
            </button>
          </div>

          {/* Chegirma qo'shish — faqat "discounts" tabida ko'rinadi */}
          {activeTab === "discounts" && (
            <button
              onClick={() => handleOpenDiscountModal()}
              className="shrink-0 flex items-center gap-1.5 px-3 py-2 md:px-4 bg-[#7F56D9] text-white rounded-lg hover:bg-[#6E46C9] transition-colors text-sm font-medium"
            >
              <span className="hidden sm:inline">
                {t("StudentProfileRightChegirmaBerish")}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === "discounts" ? (
        renderDiscountsTab()
      ) : activeTab === "PAYMENT_HISTORY" ? (
        <div className="w-full">
          <PaymentHistoryByStudent studentId={studentId} />
        </div>
      ) : activeTab === "HISTORY" ? (
        <div className="w-full">
          <SingleStudentHistoryTable studentId={studentId} />
        </div>
      ) : activeTab === "COIN" ? (
        <div className="w-full">
          <StudentLeftContentCoin />
        </div>
      ) : activeTab === "ACTIVE" ? (
        activeGroups.length > 0 ? (
          activeGroups.map((group: any, index: number) =>
            renderGroupCard(group, index),
          )
        ) : (
          renderEmptyState()
        )
      ) : activeTab === "FREEZ" ? (
        freezGroups.length > 0 ? (
          freezGroups.map((group: any, index: number) =>
            renderGroupCard(group, index),
          )
        ) : (
          renderEmptyState()
        )
      ) : archivedGroups.length > 0 ? (
        archivedGroups.map((group: any, index: number) =>
          renderGroupCard(group, index),
        )
      ) : (
        renderEmptyState()
      )}

      {/* Add Discount Modal */}
      {isDiscountModalOpen && (
        <DiscountModal
          onClose={() => setIsDiscountModalOpen(false)}
          studentId={studentId}
          groupId={selectedGroupForDiscount?.id}
          branchId={branchId}
          studentName={student?.fullname || data?.fullname}
          groupName={selectedGroupForDiscount?.name}
          groups={allGroups}
          refetch={() => {
            // Refetch discounts after adding new one
            refetchDiscounts();
          }}
        />
      )}

      {/* Edit Discount Modal */}
      {isEditModalOpen && editingDiscount && (
        <DiscountEditModal
          studentId={studentId}
          groups={allGroups}
          discount={editingDiscount}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingDiscount(null);
          }}
          refetch={refetchDiscounts}
          studentName={student?.fullname || data?.fullname}
        />
      )}

      {/* Delete Discount Modal */}
      {isDeleteModalOpen && deletingDiscount && (
        <DiscountDeleteModal
          discount={deletingDiscount}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setDeletingDiscount(null);
          }}
          onConfirm={handleDeleteConfirm}
          studentName={student?.fullname || data?.fullname}
        />
      )}

      {updatingPaymentEndDateGroup && (
        <UpdatePaymentEndDateModal
          open={!!updatingPaymentEndDateGroup}
          onClose={() => setUpdatingPaymentEndDateGroup(null)}
          branchId={Number(branchId)}
          studentId={Number(studentId)}
          groupId={Number(updatingPaymentEndDateGroup.id)}
          studentName={student?.fullname || data?.fullname || "O'quvchi"}
          groupName={updatingPaymentEndDateGroup.name}
          initialDate={updatingPaymentEndDateGroup.endDate}
        />
      )}
    </div>
  );
}
