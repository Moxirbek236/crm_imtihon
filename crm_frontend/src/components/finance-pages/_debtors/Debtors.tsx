"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { DebtorsChart } from "./debtors-chart";
import { DebtorsSummary } from "./debtors-summary";
import { DebtorsTable } from "./debtors-table";
import DebtorsFilters from "./debtors-filters";
import { useAuth } from "@/contexts/AuthContext";
import { useGetDebtorsQuery } from "@/features/payment/paymentApi";

export interface DebtorFilters {
  searchType: "name" | "group" | "id";
  search: string;
  groupId?: number;
  debtFrom?: number;
  debtTo?: number;
  dateFrom?: string;
  dateTo?: string;
  studentStatus?: string;
}

export default function Debtors() {
  const { branchId } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Read pagination and status from URL
  const pageFromUrl = Number(searchParams.get("page")) || 1;
  const limitFromUrl = Number(searchParams.get("limit")) || 10;
  const statusFromUrl = searchParams.get("studentStatus") || "ACTIVE";

  // Local state for filters
  const [filters, setFilters] = useState<DebtorFilters>({
    searchType: "name",
    search: searchParams.get("search") || "",
    groupId: searchParams.get("groupId") ? Number(searchParams.get("groupId")) : undefined,
    debtFrom: searchParams.get("debtFrom") ? Number(searchParams.get("debtFrom")) : undefined,
    debtTo: searchParams.get("debtTo") ? Number(searchParams.get("debtTo")) : undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    studentStatus: statusFromUrl,
  });

  // Sync state with URL changes (handle back button / navigation)
  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      studentStatus: statusFromUrl,
    }));
  }, [statusFromUrl]);

  // API call with parameters from URL and local filters
  const {
    data: debtorsData,
    isLoading: isDebtorsLoading,
    error: isDebtorsError,
  } = useGetDebtorsQuery({
    branchId,
    groupId: filters.groupId,
    search: filters.search || undefined,
    debtFrom: filters.debtFrom,
    debtTo: filters.debtTo,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    page: pageFromUrl,
    limit: limitFromUrl,
    studentStatus: statusFromUrl, // Use URL status
  });

  const handleFilterChange = (newFilters: Partial<DebtorFilters>) => {
    setFilters((prev) => {
      const updated = { ...prev, ...newFilters };

      // Update URL
      const params = new URLSearchParams(window.location.search);
      Object.entries(updated).forEach(([key, value]) => {
        if (value === undefined || value === "" || value === "all") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      params.set("page", "1"); // Reset to page 1 on filter change
      if (!params.get("limit")) params.set("limit", String(limitFromUrl));

      navigate({ search: params.toString() }, { replace: true });

      return updated;
    });
  };

  // Update URL state when page changes
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", String(page));
    navigate({ search: params.toString() }, { replace: true });
  };

  // Update URL state when page size changes
  const handlePageSizeChange = (size: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("limit", String(size));
    params.set("page", "1");
    navigate({ search: params.toString() }, { replace: true });
  };

  return (
    <main className="bg-transparent">
      <div className="flex gap-8 rounded-2xl p-4 bg-background">
        <DebtorsSummary filters={filters} debtorsData={debtorsData} />
        <DebtorsChart />
      </div>

      <div className="rounded-2xl p-4 bg-white">
        <DebtorsFilters filters={filters} onFilterChange={handleFilterChange} />

        <DebtorsTable
          debtorsData={debtorsData}
          isDebtorsLoading={isDebtorsLoading}
          isDebtorsError={isDebtorsError}
          currentPage={pageFromUrl}
          pageSize={limitFromUrl}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </main>
  );
}
