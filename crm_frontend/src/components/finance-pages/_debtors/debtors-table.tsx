"use client";

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Eye,
  MessageSquare,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { BiMoney } from "react-icons/bi";
import { useAuth } from "@/contexts/AuthContext";
import type { Debtor } from "@/features/payment/payment.types";
import DebtorPaymentAddModal from "./PaymentAddModalDebtor";
import CommitModal from "./CommitModal";
import DebtorViewModal from "./DebtorViewModal";
import { useTranslation } from "react-i18next";

interface DebtorsTableProps {
  debtorsData: any;
  isDebtorsError: any;
  isDebtorsLoading: any;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function DebtorsTable({
  debtorsData,
  isDebtorsError,
  isDebtorsLoading,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: DebtorsTableProps) {
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCommitModal, setShowCommitModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDebtor, setSelectedDebtor] = useState<Debtor | null>(null);
  const { t } = useTranslation();

  // Extract data from API response
  const debtors = debtorsData?.data || [];
  const totalItems = debtorsData?.total ?? debtorsData?.totalItems ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Ensure current page is valid
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const formatCurrency = (amount: number | null | undefined): string => {
    if (amount === null || amount === undefined) return "-";
    const formatted = Math.abs(amount).toLocaleString("uz-UZ");
    const sign = amount < 0 ? "-" : "";
    return `${sign}${formatted} so'm`;
  };

  const handleSelectAll = () => {
    if (!debtors || debtors.length === 0) return;
    if (selectedRows.length === debtors.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(debtors.map((_, i) => i));
    }
  };

  const handleSelectRow = (index: number) => {
    setSelectedRows((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const handlePaymentClick = (debtor: Debtor) => {
    setSelectedDebtor(debtor);
    setShowPaymentModal(true);
  };

  const handleCommitClick = (debtor: Debtor) => {
    setSelectedDebtor(debtor);
    setShowCommitModal(true);
  };

  const handleViewClick = (debtor: Debtor) => {
    setSelectedDebtor(debtor);
    setShowViewModal(true);
  };

  const generatePageNumbers = (currentPage: number, totalPages: number) => {
    const pages: Array<number | "..."> = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const pageNumbers = generatePageNumbers(safeCurrentPage, totalPages);

  // Loading skeleton
  if (isDebtorsLoading) {
    return (
      <Card className="bg-white border border-border">
        <CardContent className="p-8">
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            <span className="text-gray-600">{t("DebtorTableLoading")}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (isDebtorsError) {
    return (
      <Card className="bg-white border border-border">
        <CardContent className="p-8">
          <div className="text-center text-red-600">
            {t("DebtorTableError")}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (!debtors || debtors.length === 0) {
    return (
      <Card className="bg-white border border-border">
        <CardContent className="p-8">
          <div className="text-center text-gray-500">
            {t("DebtorTableEmpty")}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-white border border-border mb-4">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-foreground w-[50px]">
                    №
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    {t("DebtorTableDate")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    {t("DebtorTableStudent")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-red-600">
                    {t("DebtorTableBalance")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    {t("DebtorTableGroup")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    {t("DebtorTableEmployee")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    {t("DebtorTableComment")}
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">
                    {t("DebtorTableActions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {debtors
                  .slice(0, pageSize)
                  .map((debtor: Debtor, index: number) => (
                    <tr
                      key={`${debtor.id}-${debtor.monthId || ""}-${index}`}
                      className="border-b border-border hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 text-xs text-muted-foreground w-[50px]">
                        {(safeCurrentPage - 1) * pageSize + index + 1}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {debtor.createdAt
                          ? new Date(debtor.createdAt).toLocaleDateString(
                              "uz-UZ",
                              {
                                year: "numeric",
                                month: "2-digit",
                                day: "2-digit",
                              },
                            )
                          : "System"}
                      </td>
                      <td className="px-4 py-3">
                        {debtor.id ? (
                          <Link
                            to={`/students/${debtor.id}`}
                            className="text-foreground font-medium hover:text-blue-600 transition-colors"
                          >
                            {debtor.fullname}
                          </Link>
                        ) : (
                          <div className="text-foreground font-medium">
                            {debtor.fullname}
                          </div>
                        )}
                        <div className="text-muted-foreground text-xs">
                          {debtor.phone}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-red-600 font-medium">
                        {formatCurrency(debtor.monthDebt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          {debtor.group?.id ? (
                            <Link
                              to={`/groups/${debtor.group.id}`}
                              className="inline-block bg-gray-100 text-foreground px-2 py-1 rounded text-xs font-medium border border-gray-200 hover:text-blue-600 hover:bg-gray-200 transition-colors"
                            >
                              {debtor.group.name || "-"}
                            </Link>
                          ) : (
                            <span className="inline-block bg-gray-100 text-foreground px-2 py-1 rounded text-xs font-medium border border-gray-200">
                              {debtor.group?.name || "-"}
                            </span>
                          )}
                          <span className="text-[11px] text-muted-foreground ml-1">
                            {debtor.course?.name || "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block bg-gray-100 text-foreground px-2 py-1 rounded text-xs font-medium">
                          {debtor?.user?.name || "System"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {debtor.description || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            className="p-2 hover:bg-gray-100 rounded"
                            title="Ko'rish"
                            onClick={() => handleViewClick(debtor)}
                          >
                            <Eye className="w-4 h-4 text-muted-foreground" />
                          </button>
                          <button
                            className="p-2 hover:bg-orange-600 cursor-pointer bg-orange-500 rounded text-white transition-colors"
                            title="Commit (Va'da qilish)"
                            onClick={() => handleCommitClick(debtor)}
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                          {/* <button
                          className="p-2 hover:bg-gray-100 rounded"
                          title="Xabar yuborish">
                          <MessageSquare className="w-4 h-4 text-muted-foreground" />
                        </button> */}
                          <button
                            className="p-2 hover:bg-green-300 cursor-pointer bg-green-500 rounded"
                            title="To'lov qo'shish"
                            onClick={() => handlePaymentClick(debtor)}
                          >
                            <BiMoney color="white" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>

        <div className="flex items-center justify-between px-5 py-3">
          {/* Page Size Selector */}
          <div className="flex items-center gap-2">
            <Select
              value={String(pageSize)}
              onValueChange={(value) => onPageSizeChange(parseInt(value))}
            >
              <SelectTrigger className="h-9 w-20 border-gray-200">
                <SelectValue placeholder="10" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Page Navigation */}
          <div className="flex items-center w-full justify-between pl-2 gap-2">
            <Button
              onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
              disabled={safeCurrentPage === 1}
              variant="outline"
              size="sm"
              className="rounded-lg px-3 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="flex items-center gap-1">
              {pageNumbers.map((pageNum, index) => (
                <Button
                  key={`${pageNum}-${index}`}
                  onClick={() => {
                    if (typeof pageNum === "number") onPageChange(pageNum);
                  }}
                  size="sm"
                  variant={safeCurrentPage === pageNum ? "secondary" : "ghost"}
                  className={`h-9 px-3 rounded-md text-sm ${
                    safeCurrentPage === pageNum
                      ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                      : pageNum === "..."
                        ? "text-gray-400 hover:bg-transparent cursor-default"
                        : "text-gray-700 hover:bg-gray-100"
                  }`}
                  disabled={pageNum === "..."}
                >
                  {pageNum}
                </Button>
              ))}
            </div>

            <Button
              onClick={() =>
                onPageChange(Math.min(totalPages, safeCurrentPage + 1))
              }
              disabled={safeCurrentPage === totalPages}
              variant="outline"
              size="sm"
              className="rounded-lg px-3 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Payment Modal */}
      <DebtorPaymentAddModal
        open={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedDebtor(null);
        }}
        debtor={selectedDebtor}
        onSuccess={() => {
          setShowPaymentModal(false);
          setSelectedDebtor(null);
        }}
      />

      {/* Commit Modal */}
      <CommitModal
        open={showCommitModal}
        onClose={() => {
          setShowCommitModal(false);
          setSelectedDebtor(null);
        }}
        debtor={selectedDebtor}
        onSuccess={() => {
          setShowCommitModal(false);
          setSelectedDebtor(null);
        }}
      />

      {/* View Modal */}
      <DebtorViewModal
        open={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedDebtor(null);
        }}
        debtor={selectedDebtor}
      />
    </>
  );
}
