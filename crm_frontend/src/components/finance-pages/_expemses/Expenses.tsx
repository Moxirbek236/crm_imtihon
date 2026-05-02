import React, { useState } from "react";
import PaymentInfo from "../_payments/PaymentSummary";
import WorkersFilterTable from "../_payments/PaymentTable";
import { ExpensesSummary } from "./expenses-summary";
import { ExpensesChart } from "./expenses-chart";
import { ExpensesFilters } from "./expenses-filters";
import { ExpensesTable } from "./expenses-table";
import { AddExpenseModal } from "./add-expense-modal";
import { AddCategoryModal } from "./add-category-modal";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGetCostsQuery,
  useGetTotalCostByBranchQuery,
} from "@/features/payment/paymentApi";

export default function Expenses() {
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    dateFrom: undefined,
    dateTo: undefined,
    recipient: undefined,
    adminId: undefined,
    paymentMethodId: undefined,
    paymentCostId: undefined,
  });

  // Replace with your actual branchId logic
  const { branchId } = useAuth(); // Get branchId from your context
  const {
    dateFrom,
    dateTo,
    recipient,
    adminId,
    paymentMethodId,
    paymentCostId,
  } = filters;

  const {
    data: TableData,
    isLoading,
    error,
  } = useGetCostsQuery({
    branchId,
    dateFrom,
    dateTo,
    recipient,
    adminId,
    paymentMethodId,
    paymentCostId,
  });
  const { data: expenceData } = useGetTotalCostByBranchQuery({ branchId });
  const handleAddExpense = () => {
    // Your logic for adding expense
    setIsExpenseModalOpen(true);
  };

  const handleAddCategory = () => {
    // Your logic for adding category
    setIsCategoryModalOpen(true);
  };

  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
  };

  return (
    <div className=" flex flex-col gap-3">
      <main className="min-h-screen bg-background p-8">
        <div className="flex gap-8 mb-8">
          <ExpensesSummary
            filters={filters}
            expenceData={expenceData}
            intervalData={TableData}
          />
          <ExpensesChart />
        </div>

        {/* Filters Section */}
        <ExpensesFilters
          onAddExpense={handleAddExpense}
          onAddCategory={handleAddCategory}
          branchId={branchId}
          onFilterChange={handleFilterChange}
        />

        {/* Table Section */}
        <ExpensesTable
          TableData={TableData}
          isTableLoadin={isLoading}
          isTableError={error}
        />

        <AddExpenseModal
          open={isExpenseModalOpen}
          onOpenChange={setIsExpenseModalOpen}
        />
        <AddCategoryModal
          open={isCategoryModalOpen}
          onOpenChange={setIsCategoryModalOpen}
        />
      </main>
    </div>
  );
}
