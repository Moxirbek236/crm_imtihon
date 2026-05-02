import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/customUI/DatePicker";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Search,
  X,
  Calendar,
  Users,
  GraduationCap,
  UserCircle,
  CreditCard,
} from "lucide-react";

import { useGetAllGroupsQuery } from "@/features/group/groupApi";
import { useGetAllTeachersQuery } from "@/features/teacher/teacherApi";
import { useGetAllCoursesQuery } from "@/features/courses/courseApi";
import { useGetAllEmployeesQuery } from "@/features/employees/employeesApi";
import { useGetPaymentMethodsQuery } from "@/features/payment/paymentApi";
import { useTranslation } from "react-i18next";

interface PaymentFiltersProps {
  filters: {
    dateFrom: string;
    dateTo: string;
    recipient: string;
    paymentMethodId?: number;
    monthId?: number;
    groupId?: number;
    courseId?: number;
    adminId?: number;
    teacherId?: number; // ADDED: Separate teacherId
    paymentCostId?: number | string;
  };
  branchId: number;
  onFilterChange: (filters: any) => void;
  onClearFilters: () => void;
  onSearch: () => void;
  isLoading?: boolean;
}

export default function PaymentFilters({
  filters,
  branchId,
  onFilterChange,
  onClearFilters,
  onSearch,
  isLoading,
}: PaymentFiltersProps) {
  // Local UI states for inputs
  const [recipientValue, setRecipientValue] = useState(filters.recipient || "");
  const [paymentCostValue, setPaymentCostValue] = useState<string>(
    filters.paymentCostId ? String(filters.paymentCostId) : "",
  );

  const { t } = useTranslation();
  // Fetch payment methods
  const { data: paymentMethodsData, isLoading: paymentMethodsLoading } =
    useGetPaymentMethodsQuery({ branchId }, { skip: !branchId });

  // Fetch groups
  const { data: groupsData, isLoading: groupsLoading } = useGetAllGroupsQuery(
    { branchId, status: "ACTIVE", limit: 1000 },
    { skip: !branchId },
  );

  // Fetch courses
  const { data: coursesData, isLoading: coursesLoading } =
    useGetAllCoursesQuery(branchId, { skip: !branchId });

  // Fetch teachers
  const { data: teachersData, isLoading: teachersLoading } =
    useGetAllTeachersQuery({ branchId, limit: 1000 }, { skip: !branchId });

  // Fetch employees/staff
  const { data: employeesData, isLoading: employeesLoading } =
    useGetAllEmployeesQuery({ branchId }, { skip: !branchId });

  // Debounce recipient and payment cost updates
  useEffect(() => {
    const timer = setTimeout(() => {
      if (recipientValue !== filters.recipient) {
        onFilterChange({ ...filters, recipient: recipientValue });
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [recipientValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const parsed =
        paymentCostValue === "" ? undefined : Number(paymentCostValue);
      if (parsed !== filters.paymentCostId) {
        onFilterChange({ ...filters, paymentCost: parsed });
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [paymentCostValue]);

  const hasActiveFilters =
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    Boolean(filters.recipient) ||
    filters.paymentMethodId !== undefined ||
    filters.monthId !== undefined ||
    filters.groupId !== undefined ||
    filters.courseId !== undefined ||
    filters.adminId !== undefined ||
    filters.teacherId !== undefined ||
    filters.paymentCostId !== undefined;

  const formatDateForAPI = (date: Date | undefined) => {
    if (!date) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleDateFromChange = (date: Date | undefined) => {
    onFilterChange({ ...filters, dateFrom: formatDateForAPI(date) });
  };

  const handleDateToChange = (date: Date | undefined) => {
    onFilterChange({ ...filters, dateTo: formatDateForAPI(date) });
  };

  const handleClearAllFilters = () => {
    setRecipientValue("");
    // setIdValue("");
    onClearFilters();
  };

  return (
    <Card className="mb-6 bg-gray-100">
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            {t("PaymentFIlterTo'lovlarFiltrlari")}
          </h3>
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAllFilters}
              className="gap-2"
            >
              <X className="w-4 h-4" />
              {t("PaymentFIlterFiltrlarniTozalash")}
            </Button>
          )}
        </div>

        {/* First row of filters */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Date from */}
          <div className="space-y-2">
            <Label htmlFor="dateFrom" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {t("PaymentFIlterSanadanboshlab")}
            </Label>
            <DatePicker
              value={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
              onChange={handleDateFromChange}
            />
          </div>

          {/* Date to */}
          <div className="space-y-2">
            <Label htmlFor="dateTo" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {t("PaymentFIlterSanagacha")}
            </Label>
            <DatePicker
              value={filters.dateTo ? new Date(filters.dateTo) : undefined}
              onChange={handleDateToChange}
            />
          </div>

          {/* Recipient search */}
          <div className="space-y-2">
            <Label htmlFor="recipient" className="flex items-center gap-2">
              <UserCircle className="w-4 h-4" />
              {t("PaymentFIlterTo'liqism")}
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="recipient"
                className="bg-white pl-9"
                placeholder={t(
                  "PaymentFIlterIsmYokitelefonraqambo'yichaqidirish",
                )}
                value={recipientValue}
                onChange={(e) => setRecipientValue(e.target.value)}
              />
            </div>
          </div>

          {/* Month select */}
          <div className="space-y-2">
            <Label htmlFor="monthId" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {t("PaymentFIlterTo'lovoyi")}
            </Label>
            <Select
              value={filters.monthId ? String(filters.monthId) : "0"}
              onValueChange={(value) =>
                onFilterChange({
                  ...filters,
                  monthId: value && value !== "0" ? Number(value) : undefined,
                })
              }
            >
              <SelectTrigger id="monthId" className="w-full bg-white">
                <SelectValue placeholder="Oyni tanlang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">
                  {t("PaymentFIlterBarchaoylar")}
                </SelectItem>
                <SelectItem value="1">{t("PaymentFIlterYanvar")}</SelectItem>
                <SelectItem value="2">{t("PaymentFIlterFevral")}</SelectItem>
                <SelectItem value="3">{t("PaymentFIlterMart")}</SelectItem>
                <SelectItem value="4">{t("PaymentFIlterAprel")}</SelectItem>
                <SelectItem value="5">{t("PaymentFIlterMay")}</SelectItem>
                <SelectItem value="6">{t("PaymentFIlterIyun")}</SelectItem>
                <SelectItem value="7">{t("PaymentFIlterIyul")}</SelectItem>
                <SelectItem value="8">{t("PaymentFIlterAvgust")}</SelectItem>
                <SelectItem value="9">{t("PaymentFIlterSentabr")}</SelectItem>
                <SelectItem value="10">{t("PaymentFIlterOktabr")}</SelectItem>
                <SelectItem value="11">{t("PaymentFIlterNoyabr")}</SelectItem>
                <SelectItem value="12">{t("PaymentFIlterDekabr")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Second row of filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-4">
          {/* Group */}
          <div className="space-y-2">
            <Label htmlFor="groupId" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {t("PaymentFIlterGuruh")}
            </Label>
            <Select
              value={filters.groupId ? String(filters.groupId) : "0"}
              onValueChange={(value) =>
                onFilterChange({
                  ...filters,
                  groupId: value && value !== "0" ? Number(value) : undefined,
                })
              }
            >
              <SelectTrigger id="groupId" className="w-full bg-white">
                <SelectValue placeholder="Guruhni tanlang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">
                  {t("paymentFilterBarchaguruhlar")}
                </SelectItem>
                {groupsLoading ? (
                  <SelectItem value="loading" disabled>
                    {t("paymentFilterYuklanmoqda")}
                  </SelectItem>
                ) : groupsData?.data?.length ? (
                  groupsData.data.map((group: any) => (
                    <SelectItem key={group.id} value={String(group.id)}>
                      {group.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-data" disabled>
                    {t("paymentFilterGuruhtopilmadi")}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Course */}
          <div className="space-y-2">
            <Label htmlFor="courseId" className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              {t("PaymentFIlterKurs")}
            </Label>
            <Select
              value={filters.courseId ? String(filters.courseId) : "0"}
              onValueChange={(value) =>
                onFilterChange({
                  ...filters,
                  courseId: value && value !== "0" ? Number(value) : undefined,
                })
              }
            >
              <SelectTrigger id="courseId" className="w-full bg-white">
                <SelectValue placeholder="Kursni tanlang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">
                  {t("PaymentFIlterBarchaKurslar")}
                </SelectItem>
                {coursesLoading ? (
                  <SelectItem value="loading" disabled>
                    {t("paymentFilterYuklanmoqda")}
                  </SelectItem>
                ) : coursesData?.data?.length ? (
                  coursesData.data.map((course: any) => (
                    <SelectItem key={course.id} value={String(course.id)}>
                      {course.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-data" disabled>
                    {t("paymentFilterKursTopilmadi")}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Teacher - SEPARATE FILTER */}
          <div className="space-y-2">
            <Label htmlFor="teacherId" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {t("PaymentFIlterO'qituvchi")}
            </Label>
            <Select
              value={filters.teacherId ? String(filters.teacherId) : "0"}
              onValueChange={(value) =>
                onFilterChange({
                  ...filters,
                  teacherId: value && value !== "0" ? Number(value) : undefined,
                })
              }
            >
              <SelectTrigger id="teacherId" className="w-full bg-white">
                <SelectValue placeholder="O'qituvchini tanlang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">
                  {t("PaymentFIlterBarchaO'qituvchilar")}
                </SelectItem>
                {teachersLoading ? (
                  <SelectItem value="loading" disabled>
                    {t("paymentFilterYuklanmoqda")}
                  </SelectItem>
                ) : teachersData?.data?.length ? (
                  teachersData.data.map((teacher: any) => (
                    <SelectItem key={teacher.id} value={String(teacher.id)}>
                      {teacher.fullname || teacher.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-data" disabled>
                    {t("paymentFilterO'qituvchiTopilmadi")}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Employee (Admin) */}
          <div className="space-y-2">
            <Label htmlFor="adminId" className="flex items-center gap-2">
              <UserCircle className="w-4 h-4" />
              {t("PaymentFIlterXodim")}
            </Label>
            <Select
              value={filters.adminId ? String(filters.adminId) : "0"}
              onValueChange={(value) =>
                onFilterChange({
                  ...filters,
                  adminId: value && value !== "0" ? Number(value) : undefined,
                })
              }
            >
              <SelectTrigger id="adminId" className="w-full bg-white">
                <SelectValue placeholder={t("PaymentFIlterXodimniTanlang")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">
                  {t("PaymentFIlterBarchaXodimlar")}
                </SelectItem>
                {employeesLoading ? (
                  <SelectItem value="loading" disabled>
                    {t("paymentFilterYuklanmoqda")}
                  </SelectItem>
                ) : employeesData?.data?.length ? (
                  employeesData.data.map((employee: any) => (
                    <SelectItem key={employee.id} value={String(employee.id)}>
                      {employee.name || employee.fullname}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-data" disabled>
                    {t("paymentFilterXodimTopilmadi")}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label
              htmlFor="paymentMethodId"
              className="flex items-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              {t("PaymentFIlterTo'lovTuri")}
            </Label>
            <Select
              value={
                filters.paymentMethodId ? String(filters.paymentMethodId) : "0"
              }
              onValueChange={(value) =>
                onFilterChange({
                  ...filters,
                  paymentMethodId:
                    value && value !== "0" ? Number(value) : undefined,
                })
              }
            >
              <SelectTrigger id="paymentMethodId" className="w-full bg-white">
                <SelectValue placeholder={t("PaymentFIlterTo'lovTuri")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">
                  {t("PaymentFIlterBarchaTo'lovTurlari")}
                </SelectItem>
                {paymentMethodsLoading ? (
                  <SelectItem value="loading" disabled>
                    {t("paymentFilterYuklanmoqda")}
                  </SelectItem>
                ) : paymentMethodsData?.data?.length ? (
                  paymentMethodsData.data.map((paymentMethod: any) => (
                    <SelectItem
                      key={paymentMethod.id}
                      value={String(paymentMethod.id)}
                    >
                      {paymentMethod.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-data" disabled>
                    {t("paymentFilterTo'lovTuriTopilmadi")}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Payment Cost */}
          {/* <div className="space-y-2">
            <Label htmlFor="paymentCost" className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              To'lov summasi
            </Label>
            <div className="relative">
              <Input
                id="paymentCost"
                type="number"
                className="bg-white pl-3 pr-3"
                placeholder="To'lov summasi"
                value={paymentCostValue}
                onChange={(e) => setPaymentCostValue(e.target.value)}
              />
            </div>
          </div> */}
        </div>

        {/* Search button */}
        {/* <div className="flex justify-end mt-6">
          <Button
            onClick={onSearch}
            disabled={isLoading}
            className="bg-purple-600 hover:bg-purple-700 gap-2 px-6">
            <Search className="w-4 h-4" />
            {isLoading ? "Qidirilmoqda..." : "Qidirish"}
          </Button>
        </div> */}
      </CardContent>
    </Card>
  );
}
