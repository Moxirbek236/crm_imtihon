import { useGetStudentPaymentMonthlyQuery } from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { Avatar_pro, eduCoin } from "@/assets";
import numberImg from "../../assets/images/Number.png";
import userImg from "../../assets/images/user.png";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import SingleStudentAddPayment from "./SingleStudentAddPayment";
import { Percent, Edit2, Settings2, CreditCard } from "lucide-react";
import { formatDateTime, formatDate } from "@/lib/helpers/ui";
import SingleStudentEditPayment from "./SingleStudentEditPayment";
import DebtAdjustModal from "./DebtAdjustModal";
import { useTranslation } from "react-i18next";

interface StudentProfileRightFinanceProps {
  groupId: number;
  studentId: number;
  studentName: string;
  groupName: string;
}

export default function StudentProfileRightFinance({
  groupId,
  studentId,
  studentName,
  groupName,
}: StudentProfileRightFinanceProps) {
  const [paymentMonthData, setPaymentMonthData] = useState<any>(null);
  const [editingPayment, setEditingPayment] = useState<any>(null);
  const [adjustMonthData, setAdjustMonthData] = useState<any>(null);
  const { branchId } = useAuth();
  const { t } = useTranslation();

  const {
    data: paymentData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetStudentPaymentMonthlyQuery({
    branchId,
    studentId,
    groupId,
  });

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("uz-UZ").format(amount) + " so'm";
  };

  if (isLoading) {
    return (
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm mb-[12px] p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
        <span className="ml-3 text-gray-600">
          {t("StudentProfileFinanceMoliyaviyma'lumotlaryuklanmoqda")}
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm mb-[12px] p-4">
        <div className="text-center text-red-600 py-8">
          <p className="font-semibold">
            {t("StudentProfileFinanceMoliyaviyma'lumotlarniyuklashda")}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {(error as any)?.data?.message ||
              t("StudentProfileFinanceIltimoskeyinrokurinibko'ring")}
          </p>
        </div>
      </div>
    );
  }

  const summary = paymentData?.data?.summary || {
    mustPayment: 0,
    totalPayments: 0,
    totalDebt: 0,
  };

  const months = paymentData?.data?.months || [];
  const discount = paymentData?.data?.discount || null;

  return (
    <>
      <div className="">
        <div className="flex items-center justify-between">
          <div className="flex items-start flex-col gap-[5px]">
            <div className="flex items-center justify-between gap-[10px]">
              <img src={numberImg} alt="Tolagan summa" />
              <h2 className="text-[14px] font-[600]">
                {t("StudentProfileFinanceTolagansumma")}
              </h2>
            </div>
            <span className="text-[#079455] text-[20px] font-[700]">
              {formatCurrency(summary.totalPayments)}
            </span>
          </div>
          <div className="w-[2px] h-[80px] bg-[#EAECF0]"></div>
          <div className="flex items-start flex-col gap-[5px]">
            <div className="flex items-center justify-between gap-[10px]">
              <img src={userImg} className="w-[24px] h-[32px]" alt="Qarz" />
              <h2 className="text-[14px] font-[600]">
                {t("StudentProfileFinanceQarz")}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#D92D20] text-[20px] font-[700]">
                {formatCurrency(summary.totalDebt)}
              </span>
            </div>
          </div>
        </div>

        {/* Global Discount Banner */}
        {discount && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <Percent size={20} className="text-purple-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-purple-800">
                    {t("StudentProfileFinanceAktivchegirma")}
                  </h3>
                  <p className="text-xs text-purple-600">
                    {formatDate(discount.startDate)} -{" "}
                    {formatDate(discount.endDate)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-purple-700">
                  {discount.type === "FIXED"
                    ? `-${formatCurrency(discount.value)}`
                    : `-${discount.value}%`}
                </div>
                <div className="text-xs text-purple-600 mt-1">
                  {discount.reason || t("StudentProfileFinanceChegirma")}
                </div>
              </div>
            </div>
          </div>
        )}

        {months?.map((month: any) => {
          const hasDiscount = month?.discountApplied;
          const discountAmount = hasDiscount
            ? month.originalPrice - month.mustPaymentMoney
            : 0;

          return (
            <div
              key={month?.monthId}
              className="bg-[#F9FAFB] p-[16px] rounded-[10px] mb-[10px]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-[700]">
                  {month?.monthName.uz} {month?.year}
                </h2>
                {hasDiscount && (
                  <div className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 rounded-md text-purple-700 text-xs font-medium">
                    <Percent size={12} />
                    {t("StudentProfileFinanceChegirmaqo'llangan")}
                  </div>
                )}
              </div>

              <div className="w-full h-[2px] bg-[#EAECF0] my-[20px]"></div>

              <div className="flex items-start gap-[10px]">
                <div className="w-full">
                  {hasDiscount && (
                    <>
                      <div className="flex items-center justify-between mb-[10px]">
                        <span className="text-[12px] font-[400] text-gray-500">
                          {t("StudentProfileFinanceAslnarx")}
                        </span>
                        <span className="text-[14px] font-[400] text-gray-500 line-through">
                          {formatCurrency(month?.originalPrice)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-[10px]">
                        <span className="text-[12px] font-[400] text-purple-600">
                          {t("StudentProfileFinanceChegirma")}
                        </span>
                        <span className="text-[14px] font-[400] text-purple-600">
                          - {formatCurrency(discountAmount)}
                        </span>
                      </div>
                      <div className="w-full h-[1px] bg-gray-200 my-2"></div>
                    </>
                  )}

                  <div className="flex items-center justify-between mb-[10px]">
                    <span className="text-[12px] font-[400]">
                      {t("StudentProfileFinanceTolashkerakbolgansumma")}
                    </span>
                    <span className="text-[14px] font-[400]">
                      {formatCurrency(month?.mustPaymentMoney)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-[10px]">
                    <span className="text-[12px] font-[400]">
                      {t("StudentProfileFinanceTolagansumma")}
                    </span>
                    <span className="text-[14px] font-[400]">
                      {formatCurrency(month?.paidMoney)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-[10px]">
                    <span className="text-[12px] font-[400]">
                      {t("StudentProfileFinanceQoldiqsumma")}
                    </span>
                    <span
                      className={`text-[14px] font-[400] ${
                        month?.debtMoney > 0
                          ? "text-[#D92D20]"
                          : "text-[#079455]"
                      }`}
                    >
                      {formatCurrency(month?.debtMoney)}
                    </span>
                  </div>
                </div>

                <div className="w-[3px] h-[150px] bg-[#EAECF0]"></div>

                <div className="w-full">
                  {month?.payments && month?.payments.length > 0 ? (
                    month?.payments.map((payment: any) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between mb-[10px]"
                      >
                        <div className="flex items-center">
                          {payment?.user?.photo ? (
                            <img
                              src={`${BASE_URL_FILE}/${payment?.user?.photo}`}
                              className="w-[42px] h-[42px] rounded-full object-cover"
                              alt={payment?.user?.name || "User"}
                              onError={(e) => {
                                e.currentTarget.src = Avatar_pro;
                              }}
                            />
                          ) : (
                            <img
                              src={Avatar_pro}
                              className="w-[42px] h-[42px] rounded-full object-cover"
                              alt={payment?.user?.name || "User"}
                            />
                          )}
                          <div className="ml-2">
                            <span className="text-[12px] font-[600] block">
                              {payment?.user?.name || "Noma'lum"}
                            </span>
                            <span className="text-[12px] font-[400]">
                              {formatDateTime(payment?.paymentDate)}
                            </span>
                            {payment?.description && (
                              <p className="text-[11px] text-gray-500 mt-1">
                                {payment?.description}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-[400] text-[#079455]">
                            + {formatCurrency(payment?.amount)}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-500 text-sm">
                        {t("StudentProfileFinanceTo'lovlarmavjudemas")}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Qarzni tahrirlash — chap, To'lovni tahrirlash + To'lov qo'shish — o'ng */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">
                    {t("StudentProfileFinanceQarz")}:
                  </span>
                  <span
                    className={`text-sm font-bold ${month?.debtMoney > 0 ? "text-red-600" : "text-green-600"}`}
                  >
                    {formatCurrency(month?.debtMoney)}
                  </span>
                  <button
                    onClick={() => setAdjustMonthData(month)}
                    className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
                    title={t("StudentProfileFinanceTahrirlash")}
                  >
                    <Settings2 size={15} />
                    <span>{t("StudentProfileFinanceTahrirlash")}</span>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {month?.payments && month.payments.length > 0 && (
                    <button
                      onClick={() =>
                        setEditingPayment(
                          month.payments[month.payments.length - 1],
                        )
                      }
                      className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
                      title={t("StudentProfileFinanceTo'lovnitahrirlash")}
                    >
                      <Edit2 size={15} />
                      <span>{t("StudentProfileFinanceTahrirlash")}</span>
                    </button>
                  )}
                  <button
                    onClick={() => setPaymentMonthData(month)}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium"
                  >
                    {t("StudentProfileFinanceTo'lovqo'shish")}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {months.length === 0 && (
          <div className="bg-[#F9FAFB] p-[16px] rounded-[10px] mb-[10px] text-center py-8">
            <p className="text-gray-500">
              {t("StudentProfileFinanceozircha moliyaviyma'lumotlarmavjudemas")}
            </p>
          </div>
        )}
      </div>

      {paymentMonthData && (
        <SingleStudentAddPayment
          refetch={refetch}
          open={!!paymentMonthData}
          onClose={() => setPaymentMonthData(null)}
          studentId={studentId}
          groupId={groupId}
          branchId={branchId}
          studentName={studentName}
          groupName={groupName}
          monthData={paymentMonthData}
        />
      )}

      {editingPayment && (
        <SingleStudentEditPayment
          refetch={refetch}
          open={!!editingPayment}
          onClose={() => setEditingPayment(null)}
          paymentData={editingPayment}
          branchId={branchId}
          studentName={studentName}
        />
      )}

      {adjustMonthData && (
        <DebtAdjustModal
          refetch={refetch}
          open={true}
          onClose={() => setAdjustMonthData(null)}
          monthData={adjustMonthData}
          branchId={branchId}
          studentId={studentId}
          groupId={groupId}
          studentName={studentName}
        />
      )}
    </>
  );
}
