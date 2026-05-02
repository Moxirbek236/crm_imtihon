"use client";

import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/customUI/DatePicker";
import { Calendar, Search } from "lucide-react";
import { useGetAllGroupsQuery } from "@/features/group/groupApi";
import { useAuth } from "@/contexts/AuthContext";
import type { DebtorFilters } from "./Debtors";
import { useTranslation } from "react-i18next";

export const defaultDebtorFilters: DebtorFilters = {
  searchType: "name",
  search: "",
  groupId: undefined,
  debtFrom: undefined,
  debtTo: undefined,
  dateFrom: undefined,
  dateTo: undefined,
  studentStatus: "ACTIVE",
};

interface DebtorsFiltersProps {
  filters: DebtorFilters;
  onFilterChange: (filters: Partial<DebtorFilters>) => void;
}

export default function DebtorsFilters({
  filters,
  onFilterChange,
}: DebtorsFiltersProps) {
  const { branchId } = useAuth();
  const [searchInput, setSearchInput] = useState(filters.search || "");

  // Fetch groups for dropdown
  const { data: groupsData } = useGetAllGroupsQuery(
    { branchId, status: "ACTIVE", limit: 1000 },
    { skip: !branchId },
  );

  const { t } = useTranslation();
  const groups = groupsData?.data || [];

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange({ search: searchInput });
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleDebtFromChange = (value: string) => {
    const numValue = value.replace(/\D/g, "");
    onFilterChange({
      debtFrom: numValue ? parseInt(numValue) : undefined,
    });
  };

  const handleDebtToChange = (value: string) => {
    const numValue = value.replace(/\D/g, "");
    onFilterChange({
      debtTo: numValue ? parseInt(numValue) : undefined,
    });
  };

  // Helper function to parse date string to Date object
  const parseDateString = (
    dateString: string | undefined,
  ): Date | undefined => {
    if (!dateString) return undefined;

    // Check if the string is an ISO string (contains 'T')
    if (dateString.includes("T")) {
      // It's an ISO string, parse it normally
      const date = new Date(dateString);
      // Adjust for timezone offset to get the correct local date
      const adjustedDate = new Date(
        date.getTime() + date.getTimezoneOffset() * 60000,
      );
      return isNaN(adjustedDate.getTime()) ? undefined : adjustedDate;
    }

    // It's a YYYY-MM-DD string, add local time to parse correctly
    const date = new Date(dateString + "T00:00:00");
    return isNaN(date.getTime()) ? undefined : date;
  };

  // Format date as YYYY-MM-DD for storage (without timezone conversion)
  const formatDateForStorage = (date: Date | undefined): string | undefined => {
    if (!date) return undefined;

    // Get local date components (not UTC)
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleDateFromChange = (date: Date | undefined) => {
    onFilterChange({
      dateFrom: formatDateForStorage(date),
    });
  };

  const handleDateToChange = (date: Date | undefined) => {
    onFilterChange({
      dateTo: formatDateForStorage(date),
    });
  };

  // Clear date filters
  const handleClearDate = (field: "dateFrom" | "dateTo") => {
    onFilterChange({ [field]: undefined });
  };

  return (
    <div className="rounded-lg bg-gray-100 mb-4 border border-gray-200 p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <Label className="text-sm text-gray-600 mb-2">
            {t("DebtorsFIlterQidiruv")}
          </Label>
          <div className="flex items-center gap-2">
            {/* <Select
              value={filters.searchType}
              onValueChange={(value: "name" | "group" | "id") =>
                onFilterChange({ searchType: value })
              }>
              <SelectTrigger className="h-10 min-w-[190px] rounded-md border border-gray-200 bg-white">
                <SelectValue placeholder="Ism yoki telefon" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Ism yoki telefon</SelectItem>
                <SelectItem value="group">Guruh</SelectItem>
                <SelectItem value="id">ID</SelectItem>
              </SelectContent>
            </Select> */}

            <div className="flex-1 min-w-0">
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Search size={16} className="text-gray-400" />
                </span>
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t("DebtorsFIlterQidiruv")}
                  className="h-10 pl-10 pr-3 rounded-md border border-gray-200 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
        {/* Status select */}
        <div className="w-40">
          <Label className="text-sm text-gray-600 mb-2">
            {t("DebtorsFIlterStatus")}
          </Label>
          <Select
            value={filters.studentStatus || "ACTIVE"}
            onValueChange={(value) =>
              onFilterChange({
                studentStatus: value,
              })
            }
          >
            <SelectTrigger className="h-10 rounded-md border border-gray-200 bg-white w-full">
              <SelectValue placeholder="Active" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">{t("DebtorsFIlterActive")}</SelectItem>
              <SelectItem value="INACTIVE">
                {t("DebtorsFIlterInactive")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Group select */}
        <div className="w-40">
          <Label className="text-sm text-gray-600 mb-2">
            {t("DebtorsFIlterGroup")}
          </Label>
          <Select
            value={filters.groupId?.toString() || "all"}
            onValueChange={(value) =>
              onFilterChange({
                groupId: value === "all" ? undefined : parseInt(value),
              })
            }
          >
            <SelectTrigger className="h-10 rounded-md border border-gray-200 bg-white w-full">
              <SelectValue placeholder={t("DebtorsFIlterAll")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("DebtorsFIlterAll")}</SelectItem>
              {groups.map((group: any) => (
                <SelectItem key={group.id} value={group.id.toString()}>
                  {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Debt from */}
        <div className="w-36">
          <Label className="text-sm text-gray-600 mb-2">
            {t("DebtorsFIlterDebtFrom")}
          </Label>
          <Input
            type="text"
            inputMode="numeric"
            value={filters.debtFrom?.toString() || ""}
            onChange={(e) => handleDebtFromChange(e.target.value)}
            placeholder={t("DebtorsFIlterMin")}
            className="h-10 rounded-md border border-gray-200 bg-white"
          />
        </div>

        {/* Debt to */}
        <div className="w-36">
          <Label className="text-sm text-gray-600 mb-2">
            {t("DebtorsFIlterDebtTo")}
          </Label>
          <Input
            type="text"
            inputMode="numeric"
            value={filters.debtTo?.toString() || ""}
            onChange={(e) => handleDebtToChange(e.target.value)}
            placeholder={t("DebtorsFIlterMax")}
            className="h-10 rounded-md border border-gray-200 bg-white"
          />
        </div>

        {/* Start date */}
        <div className="w-48">
          <div className="flex items-center justify-between ">
            <Label className="text-sm text-gray-600">
              {t("DebtorsFIlterDateFrom")}
            </Label>
          </div>
          <div className="relative">
            <DatePicker
              value={parseDateString(filters.dateFrom)}
              onChange={handleDateFromChange}
            />
          </div>
        </div>

        {/* End date */}
        <div className="w-48">
          <div className="flex items-center justify-between ">
            <Label className="text-sm text-gray-600">
              {t("DebtorsFIlterDateTo")}
            </Label>
          </div>
          <div className="relative">
            <DatePicker
              value={parseDateString(filters.dateTo)}
              onChange={handleDateToChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
