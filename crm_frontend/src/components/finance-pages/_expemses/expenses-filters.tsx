"use client";

import { DatePicker } from "@/components/customUI/DatePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useGetAllEmployeesQuery } from "@/features/employees/employeesApi";
import {
  useGetCostsQuery,
  useGetPaymentCostCategoriesQuery,
  useGetPaymentMethodsQuery,
} from "@/features/payment/paymentApi";
import { Plus, RefreshCcw } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

interface ExpensesFiltersProps {
  onAddExpense: () => void;
  onAddCategory: () => void;
  branchId: number;
  onFilterChange: (filters: {
    dateFrom?: string;
    dateTo?: string;
    recipient?: string;
    adminId?: number;
    paymentMethodId?: number;
    paymentCostId?: number;
  }) => void;
}

export function ExpensesFilters({
  onAddExpense,
  onAddCategory,
  onFilterChange,
}: ExpensesFiltersProps) {
  const [filters, setFilters] = useState({
    dateFrom: "",
    dateTo: "",
    recipient: "",
    adminId: "0",
    paymentMethodId: "0",
    paymentCostId: "0",
  });

  const { t } = useTranslation();
  const { branchId } = useAuth();

  // Fetch employees/staff
  const {
    data: employeesData,
    isLoading: employeesLoading,
    error: employeesError,
  } = useGetAllEmployeesQuery(
    { branchId, status: "ACTIVE" },
    {
      skip: !branchId,
    },
  );

  // Fetch payment methods
  const {
    data: paymentMethodsData,
    isLoading: paymentMethodsLoading,
    error: paymentMethodsError,
  } = useGetPaymentMethodsQuery(
    {
      branchId,
    },
    {
      skip: !branchId,
    },
  );

  // Fetch payment cost categories
  const {
    data: paymentCostsData,
    isLoading: paymentCostsLoading,
    error: paymentCostsError,
  } = useGetPaymentCostCategoriesQuery(
    {
      branchId,
    },
    {
      skip: !branchId,
    },
  );

  // Handle filter changes
  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Convert to API format
    const apiFilters = {
      dateFrom: newFilters.dateFrom || undefined,
      dateTo: newFilters.dateTo || undefined,
      recipient: newFilters.recipient || undefined,
      adminId: newFilters.adminId ? parseInt(newFilters.adminId) : undefined,
      paymentMethodId: newFilters.paymentMethodId
        ? parseInt(newFilters.paymentMethodId)
        : undefined,
      paymentCostId: newFilters.paymentCostId
        ? parseInt(newFilters.paymentCostId)
        : undefined,
    };

    onFilterChange(apiFilters);
  };

  // Handle date picker changes
  const handleDateFromChange = (date: Date | undefined) => {
    const dateString = date ? formatDateForAPI(date) : "0";
    handleFilterChange("dateFrom", dateString);
  };

  const handleDateToChange = (date: Date | undefined) => {
    const dateString = date ? formatDateForAPI(date) : "0";
    handleFilterChange("dateTo", dateString);
  };

  const formatDateForAPI = (date: Date) => {
    // Return date in YYYY-MM-DD format
    return date.toISOString().split("T")[0];
  };

  // Get employees list with safe access
  const employees = employeesData?.data || [];

  // Get payment methods with safe access
  const paymentMethods = paymentMethodsData?.data || [];

  // Get payment costs with safe access
  const paymentCosts = paymentCostsData?.data || [];

  return (
    <div className="bg-white rounded-lg p-6 mb-8 border border-border">
      <div className="flex items-start justify-between gap-4">
        <div className="w-[80%] bg-gray-100 p-4 rounded-lg">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="w-full flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2 block">
                {t("ExpensesFilterSanadan")}
              </label>
              <DatePicker
                value={
                  filters.dateFrom ? new Date(filters.dateFrom) : undefined
                }
                onChange={handleDateFromChange}
              />
            </div>
            <div className="w-full flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2 block">
                {t("ExpensesFilterSanagacha")}
              </label>
              <DatePicker
                value={filters.dateTo ? new Date(filters.dateTo) : undefined}
                onChange={handleDateToChange}
              />
            </div>
            <div className="w-full">
              <label className="text-sm font-medium text-foreground mb-2 block">
                {t("ExpensesFilterXarajatlartoifasi")}
              </label>
              <Select
                value={filters.paymentCostId}
                onValueChange={(value) =>
                  handleFilterChange("paymentCostId", value)
                }
                disabled={paymentCostsLoading}
              >
                <SelectTrigger className="h-10 w-full bg-white">
                  <SelectValue
                    placeholder={
                      paymentCostsLoading
                        ? t("Loading")
                        : t("ExpensesFilterBarchatoifalar")
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">
                    {t("ExpensesFilterBarchasi")}
                  </SelectItem>
                  {paymentCostsLoading ? (
                    <SelectItem value="loading" disabled>
                      {t("Loading")}
                    </SelectItem>
                  ) : paymentCostsError ? (
                    <SelectItem value="error" disabled>
                      {t("Error")}
                    </SelectItem>
                  ) : paymentCosts.length > 0 ? (
                    paymentCosts.map((cost: any) => (
                      <SelectItem key={cost.id} value={cost.id.toString()}>
                        {cost.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-data" disabled>
                      {t("NoData")}
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="w-full">
              <label className="text-sm font-medium text-foreground mb-2 block">
                {t("ExpensesFilterHodim")}
              </label>
              <Select
                value={filters.adminId}
                onValueChange={(value) => handleFilterChange("adminId", value)}
                disabled={employeesLoading}
              >
                <SelectTrigger className="h-10 w-full bg-white">
                  <SelectValue
                    placeholder={
                      employeesLoading ? "Yuklanmoqda..." : "Barcha hodimlar"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">
                    {t("ExpensesFilterBarchasi")}
                  </SelectItem>
                  {employeesLoading ? (
                    <SelectItem value="loading" disabled>
                      {t("Loading")}
                    </SelectItem>
                  ) : employeesError ? (
                    <SelectItem value="error" disabled>
                      {t("Error")}
                    </SelectItem>
                  ) : employees.length > 0 ? (
                    employees.map((user: any) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.name || user.fullname || `Hodim ${user.id}`}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-data" disabled>
                      {t("ExpensesFilterHodimlarTopiladi")}
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full">
              <label className="text-sm font-medium text-foreground mb-2 block">
                {t("ExpensesFilterTo'lovusuli")}
              </label>
              <Select
                value={filters.paymentMethodId}
                onValueChange={(value) =>
                  handleFilterChange("paymentMethodId", value)
                }
                disabled={paymentMethodsLoading}
              >
                <SelectTrigger className="h-10 w-full bg-white">
                  <SelectValue
                    placeholder={
                      paymentMethodsLoading
                        ? "Yuklanmoqda..."
                        : "Barcha usullar"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">
                    {t("ExpensesFilterBarchasi")}
                  </SelectItem>
                  {paymentMethodsLoading ? (
                    <SelectItem value="loading" disabled>
                      {t("Loading")}
                    </SelectItem>
                  ) : paymentMethodsError ? (
                    <SelectItem value="error" disabled>
                      {t("Error")}
                    </SelectItem>
                  ) : paymentMethods.length > 0 ? (
                    paymentMethods.map((method: any) => (
                      <SelectItem key={method.id} value={method.id.toString()}>
                        {method.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-data" disabled>
                      {t("ExpensesFilterTo'lovusullaritopilmadi")}
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full">
              <label className="text-sm font-medium text-foreground mb-2 block">
                {t("ExpensesFilterQabulqiluvchi")}
              </label>
              <Input
                className="bg-white"
                placeholder={t("ExpensesFilterQidirish")}
                value={filters.recipient}
                onChange={(e) =>
                  handleFilterChange("recipient", e.target.value)
                }
              />
            </div>
          </div>
        </div>
        <div className="w-[20%] flex flex-col gap-4 justify-start">
          <Button
            onClick={onAddExpense}
            className="bg-purple-600 hover:bg-purple-700 text-white gap-2"
          >
            <Plus className="w-4 h-4" />
            {t("ExpensesFilterXarajatqo'shish")}
          </Button>
          <Button
            onClick={onAddCategory}
            variant="outline"
            className="gap-2 bg-transparent border-border hover:bg-gray-50"
          >
            <Plus className="w-4 h-4" />
            {t("ExpensesFilterToifa")}
          </Button>{" "}
          <Button
            onClick={() => {
              setFilters({
                dateFrom: "",
                dateTo: "",
                recipient: "",
                adminId: "0",
                paymentMethodId: "0",
                paymentCostId: "0",
              });
              onFilterChange({});
            }}
            variant="outline"
            className="gap-2 bg-transparent border-border hover:bg-gray-50"
          >
            <RefreshCcw className="w-4 h-4" />
            {t("ExpensesFilterFiltrlarniyangilash")}
          </Button>
        </div>
      </div>
    </div>
  );
}
