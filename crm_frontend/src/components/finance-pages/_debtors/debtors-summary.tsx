import { useAuth } from "@/contexts/AuthContext";
import {
  useGetDebtorsQuery,
  useGetTotalDebtsByBranchQuery,
} from "@/features/payment/paymentApi";
import { useTranslation } from "react-i18next";

export function DebtorsSummary({ filters, debtorsData }) {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const formatCurrency = (amount: number | undefined) => {
    if (!amount && amount !== 0) return "0";
    const absoluteAmount = Math.abs(amount);
    return absoluteAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };
  const { data } = useGetTotalDebtsByBranchQuery({ branchId });

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* First Card - Jami qarz */}
      <div className="bg-white rounded-lg p-8 shadow-sm border border-border">
        <h3 className="text-foreground font-medium text-sm mb-4">
          {t("DebtorsSummaryTotalDebt")}
        </h3>
        <p className="text-red-600 text-4xl font-semibold">
          {formatCurrency(data?.totalDebt)} {t("DebtorsSummarySum")}
        </p>
      </div>

      {/* Second Card - Davr bo'yicha jami */}
      <div className="bg-white rounded-lg p-8 shadow-sm border border-border">
        <h3 className="text-foreground font-medium text-sm mb-2">
          {t("DebtorsSummaryFilterDebt")}
        </h3>
        <p className="text-muted-foreground text-xs mb-4">
          {filters.dateFrom}
          {"-"}
          {filters.dateTo}
        </p>
        <p className="text-red-600 text-3xl font-semibold">
          {formatCurrency(debtorsData?.intervalDebt)} so'm
        </p>
      </div>
    </div>
  );
}
