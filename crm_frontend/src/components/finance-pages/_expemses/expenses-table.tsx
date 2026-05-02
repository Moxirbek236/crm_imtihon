"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, MessageCircle, Trash2, Edit2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useGetCostsQuery } from "@/features/payment/paymentApi";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import type {
  Cost,
  ExpensesTableProps,
} from "@/features/payment/payment.types";
import { useTranslation } from "react-i18next";

// Import types

export function ExpensesTable({
  TableData,
  isTableLoading,
  isTableError,
}: any) {
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return "Noto'g'ri sana";
      }
      return format(date, "dd MMM yyyy", { locale: ru });
    } catch {
      return "Noto'g'ri sana";
    }
  };
  const { t } = useTranslation();

  const formatCurrency = (amount: string) => {
    try {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount)) {
        return `${amount} so'm`;
      }
      return (
        new Intl.NumberFormat("ru-RU", {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(numAmount) + " so'm"
      );
    } catch {
      return `${amount} so'm`;
    }
  };

  const getInitials = (name: string) => {
    if (!name || name.trim().length === 0) return "??";
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (isTableLoading) {
    return (
      <div className="bg-white rounded-lg border border-border overflow-hidden">
        <div className="p-8 text-center text-gray-500">
          {t("ExpensesTableMalumotlaryuklanmoqda")}
        </div>
      </div>
    );
  }

  if (isTableError) {
    return (
      <div className="bg-white rounded-lg border border-border overflow-hidden">
        <div className="p-8 text-center text-red-500">
          {t("ExpensesTableMalumotlaryuklashdaxatolikyuzberdi")}
        </div>
      </div>
    );
  }

  const costs = TableData?.data || [];

  return (
    <div className="bg-white rounded-lg border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border bg-gray-50">
              <TableHead className="w-12 text-foreground font-medium">
                №
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableSana")}
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableXarajatnomi")}
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableTavsif")}
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableKategoriya")}
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableQabulqiluvchi")}
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableTolovusuli")}
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableSumma")}
              </TableHead>
              <TableHead className="text-foreground font-medium">
                {t("ExpensesTableHodim")}
              </TableHead>
              <TableHead className="text-right text-foreground font-medium">
                {t("ExpensesTableHarakatlar")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {costs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="text-center py-8 text-gray-500"
                >
                  {t("ExpensesTableMalumotlaryoq")}
                </TableCell>
              </TableRow>
            ) : (
              costs.map((cost: Cost, index: number) => (
                <TableRow
                  key={cost.id}
                  className="border-b border-border hover:bg-gray-50"
                >
                  <TableCell className="font-medium text-foreground">
                    {index + 1}
                  </TableCell>
                  <TableCell className="text-foreground text-sm">
                    {formatDate(cost.costDate)}
                  </TableCell>
                  <TableCell className="text-foreground text-sm">
                    {cost.title || "-"}
                  </TableCell>
                  <TableCell className="text-foreground text-sm">
                    {cost.description || "-"}
                  </TableCell>
                  <TableCell className="text-foreground text-sm">
                    {cost.paymentCost?.name || "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="text-xs bg-gray-100">
                          {getInitials(cost.recipient || "Noma'lum")}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-foreground text-sm">
                        {cost.recipient || "-"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-foreground text-sm">
                    {cost.paymentMethod?.name || "-"}
                  </TableCell>
                  <TableCell className="text-foreground font-medium text-sm">
                    {formatCurrency(cost.amount)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="text-xs bg-gray-100">
                          {getInitials(cost.user?.name || "Noma'lum")}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-foreground text-sm">
                        {cost.user?.name || "-"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="Ko'rish"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="Izoh"
                      >
                        <MessageCircle className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="O'chirish"
                      >
                        <Trash2 className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="Tahrirlash"
                      >
                        <Edit2 className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
