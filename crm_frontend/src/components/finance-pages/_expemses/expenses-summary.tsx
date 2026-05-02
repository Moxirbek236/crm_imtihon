"use client";

import { t } from "i18next";
import { useTranslation } from "react-i18next";

export function ExpensesSummary({ expenceData, filters, intervalData }) {
  const formatCurrency = (amount: number | undefined) => {
    if (!amount && amount !== 0) return "0";
    const absoluteAmount = Math.abs(amount);
    return absoluteAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

    const { t } = useTranslation();
  };
  return (
    <div className="grid grid-cols-1 gap-6">
      {/* First Card - Umumiy harajat */}
      <div className="bg-white rounded-lg p-8 shadow-sm border border-border">
        <h3 className="text-foreground font-medium text-sm mb-4">
          {t("ExpensesSUmmaryUmumiyharajat")}
        </h3>
        <p className="text-foreground text-4xl font-semibold">
          {formatCurrency(expenceData?.totalCost)} so'm
        </p>
      </div>

      {/* Second Card - Vaqt bo'yicha umumiy harajat */}
      <div className="bg-white rounded-lg p-8 shadow-sm border border-border">
        <h3 className="text-foreground font-medium text-sm mb-2">
          {t("ExpensesSUmmaryFilterbo'yichaumumiyharajat")}
        </h3>
        <p className="text-muted-foreground text-xs mb-4">
          {filters.dateFrom && `${filters.dateFrom} - ${filters.dateTo}`}
        </p>
        <p className="text-foreground text-3xl font-semibold">
          {` ${formatCurrency(intervalData?.intervalCost)} so'm`}
        </p>
      </div>
    </div>
  );
}
