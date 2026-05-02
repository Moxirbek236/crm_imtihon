import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useGetPaymentsQuery } from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import PaymentSummary from "./PaymentSummary";
import PaymentsTable from "./PaymentTable";
import PaymentFilters from "./PaymnetFilter";
import { useTranslation } from "react-i18next";

export default function Payment() {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const currentPage = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("limit")) || 10;

  const [filters, setFilters] = useState({
    dateFrom: "",
    dateTo: "",
    recipient: "",
    paymentMethodId: undefined as number | undefined,
    adminId: undefined as number | undefined,
    monthId: undefined as number | undefined,
    groupId: undefined as number | undefined,
    courseId: undefined as number | undefined,
    teacherId: undefined as number | undefined,
    paymentCostId: undefined as number | undefined,
  });

  // Load filters from URL on first render and URL change
  useEffect(() => {
    const newFilters = {
      dateFrom: searchParams.get("dateFrom") || "",
      dateTo: searchParams.get("dateTo") || "",
      recipient: searchParams.get("recipient") || "",
      monthId: searchParams.get("monthId")
        ? Number(searchParams.get("monthId"))
        : undefined,
      paymentMethodId: searchParams.get("paymentMethodId")
        ? Number(searchParams.get("paymentMethodId"))
        : undefined,
      groupId: searchParams.get("groupId")
        ? Number(searchParams.get("groupId"))
        : undefined,
      courseId: searchParams.get("courseId")
        ? Number(searchParams.get("courseId"))
        : undefined,
      adminId: searchParams.get("adminId")
        ? Number(searchParams.get("adminId"))
        : undefined,
      teacherId: searchParams.get("teacherId")
        ? Number(searchParams.get("teacherId"))
        : undefined,
      paymentCostId: searchParams.get("paymentCostId")
        ? Number(searchParams.get("paymentCostId"))
        : undefined,
    };

    setFilters((prev) => {
      if (JSON.stringify(prev) !== JSON.stringify(newFilters)) {
        return newFilters;
      }
      return prev;
    });
  }, [searchParams]);

  // Update URL when filters change (reset page to 1)
  useEffect(() => {
    const params = new URLSearchParams();

    params.set("page", "1");
    params.set("limit", String(pageSize));

    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    if (filters.recipient) params.set("recipient", filters.recipient);
    if (filters.monthId) params.set("monthId", String(filters.monthId));
    if (filters.paymentMethodId)
      params.set("paymentMethodId", String(filters.paymentMethodId));
    if (filters.groupId) params.set("groupId", String(filters.groupId));
    if (filters.courseId) params.set("courseId", String(filters.courseId));
    if (filters.adminId) params.set("adminId", String(filters.adminId));
    if (filters.teacherId) params.set("teacherId", String(filters.teacherId));
    if (filters.paymentCostId)
      params.set("paymentCostId", String(filters.paymentCostId));

    navigate({ search: params.toString() }, { replace: true });
  }, [filters, pageSize, navigate]);

  // API request
  const {
    data: paymentsData,
    isLoading: paymentsLoading,
    error: paymentsError,
    refetch: paymentsRefetch,
  } = useGetPaymentsQuery(
    {
      branchId: branchId,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
      recipient: filters.recipient || undefined,
      monthId: filters.monthId,
      paymentMethodId: filters.paymentMethodId,
      groupId: filters.groupId,
      courseId: filters.courseId,
      adminId: filters.adminId,
      teacherId: filters.teacherId,
      paymentCostId: filters.paymentCostId,
      page: currentPage,
      limit: pageSize,
    },
    { skip: !branchId },
  );

  // Handlers
  const handleFilterChange = (newFilters: any) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleClearFilters = () => {
    setFilters({
      dateFrom: "",
      dateTo: "",
      recipient: "",
      paymentMethodId: undefined,
      adminId: undefined,
      monthId: undefined,
      groupId: undefined,
      courseId: undefined,
      teacherId: undefined,
      paymentCostId: undefined,
    });

    navigate("?page=1&limit=" + pageSize, { replace: true });
  };

  const handleSearch = () => {
    paymentsRefetch();
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page));
    params.set("limit", String(pageSize));
    navigate({ search: params.toString() }, { replace: true });
  };

  const handlePageSizeChange = (size: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");
    params.set("limit", String(size));
    navigate({ search: params.toString() }, { replace: true });
  };

  return (
    <div className="flex flex-col gap-3">
      <PaymentSummary
        paymentsLoading={paymentsLoading}
        payments={paymentsData}
        filters={filters}
      />

      <div className="p-6 bg-white rounded-2xl">
        <PaymentFilters
          filters={filters}
          branchId={branchId}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          onSearch={handleSearch}
          isLoading={paymentsLoading}
        />

        {paymentsError ? (
          <div className="text-center py-8 text-red-500">
            {t("PaymentsBodyXatolikYuzBerdi")}
          </div>
        ) : (
          <PaymentsTable
            payments={paymentsData?.data ?? []}
            paymentsLoading={paymentsLoading}
            currentPage={currentPage}
            totalPages={paymentsData?.totalPages ?? 1}
            totalItems={paymentsData?.total ?? 0}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>
    </div>
  );
}
