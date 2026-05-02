import { useGetStudentPaymentMonthlyQuery } from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { Avatar_pro } from "@/assets";
import numberImg from "../../assets/images/Number.png";
import userImg from "../../assets/images/user.png";
import { useState } from "react";

import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../ui/button";
import { ArrowLeft } from "lucide-react";
import { formatDateTime } from "@/lib/helpers/ui";
import { useTranslation } from "react-i18next";

export default function PaymentStudent() {
  const { t, i18n } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  // Get branchId from context or props - assuming you have a way to get it
  // This is a placeholder - you need to get branchId from your auth context or redux
  const { branchId } = useAuth(); // Replace with actual branchId from your context
  const { studentId, groupId } = useParams();
  const navigate = useNavigate();
  // Fetch payment data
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

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("uz-UZ").format(amount) + ` ${t("so'm")}`;
  };



  // Handle loading state
  if (isLoading) {
    return (
      <div className="border mx-10 mt-10 rounded-lg overflow-hidden bg-white shadow-sm mb-[12px] p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
        <span className="ml-3 text-gray-600">
          {t("Moliyaviy ma'lumotlar yuklanmoqda...")}
        </span>
      </div>
    );
  }

  // Handle error state
  if (isError) {
    return (
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm mb-[12px] p-4">
        <div className="text-center text-red-600 py-8">
          <p className="font-semibold">
            {t("Moliyaviy ma'lumotlarni yuklashda xatolik")}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {(error as any)?.data?.message || t("Iltimos keyinroq urinib ko'ring")}
          </p>
        </div>
      </div>
    );
  }

  // Extract data
  const summary = paymentData?.data?.summary || {
    mustPayment: 0,
    totalPayments: 0,
    totalDebt: 0,
  };

  const months = paymentData?.data?.months || [];

  return (
    <>
      <Button className="ml-10" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> {t("Orqaga")}
      </Button>
      <div className="mx-10 mt-10 max-[700px]:mx-5 max-[700px]:mt-5">
        <div className="flex flex-row items-stretch justify-between px-2 sm:px-[5px] border-b border-[#EAECF0] pb-6 mb-4">
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <img src={numberImg} alt="Tolagan summa" className="w-[24px] h-[24px] sm:w-auto sm:h-auto" />
              <h2 className="text-[14px] font-[600] text-[#344054] whitespace-nowrap">{t("To'lagan summa")}</h2>
            </div>
            <span className="text-[#079455] text-[18px] sm:text-[24px] font-[700] whitespace-nowrap leading-none">
              {formatCurrency(summary.totalPayments)}
            </span>
          </div>

          <div className="w-[1px] sm:w-[2px] bg-[#EAECF0] mx-4 sm:mx-8"></div>

          <div className="flex-1 flex flex-col gap-2 items-end text-right">
            <div className="flex items-center gap-2">
              <img src={userImg} className="w-[20px] h-[28px] sm:w-[24px] sm:h-[32px]" alt="Qarz" />
              <h2 className="text-[14px] font-[600] text-[#344054] whitespace-nowrap">{t("Qarz")}</h2>
            </div>
            <span className="text-[#D92D20] text-[18px] sm:text-[24px] font-[700] whitespace-nowrap leading-none">
              {formatCurrency(summary.totalDebt)}
            </span>
          </div>
        </div>

        {/* Monthly Payment Sections */}
        {months?.map((month) => (
          <div
            key={month?.monthId}
            className="bg-[#F9FAFB] p-[16px] rounded-[10px] mb-[10px]"
          >
            <h2 className="text-[14px] font-[700]">
              {month?.monthName?.[i18n.language] || month?.monthName?.uz || ""}
            </h2>
            <div className="w-full h-[2px] bg-[#EAECF0] my-[20px]"></div>

            <div className="flex flex-col md:flex-row items-start gap-6 md:gap-[10px]">
              {/* Left Column: Payment Summary */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-[10px]">
                  <span className="text-[12px] font-[400] text-gray-500">
                    {t("To'lash kerak bo'lgan summa")}
                  </span>
                  <span className="text-[14px] font-[600] text-gray-900">
                    {formatCurrency(month?.mustPaymentMoney)}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-[10px]">
                  <span className="text-[12px] font-[400] text-gray-500">
                    {t("To'langan summa")}
                  </span>
                  <span className="text-[14px] font-[600] text-gray-900">
                    {formatCurrency(month?.paidMoney)}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-[10px]">
                  <span className="text-[12px] font-[400] text-gray-500">{t("Qoldiq summa")}</span>
                  <span
                    className={`text-[14px] font-[600] ${month?.debtMoney > 0 ? "text-[#D92D20]" : "text-[#079455]"
                      }`}
                  >
                    {formatCurrency(month?.debtMoney)}
                  </span>
                </div>
              </div>

              {/* Vertical Divider (Desktop only) */}
              <div className="hidden md:block w-[3px] self-stretch bg-[#EAECF0]"></div>
              {/* Horizontal Divider (Mobile only) */}
              <div className="md:hidden w-full h-[1px] bg-[#EAECF0]"></div>

              {/* Right Column: Payment Details */}
              <div className="w-full">
                {month?.payments && month?.payments.length > 0 ? (
                  month?.payments.map((payment) => (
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
                            {formatDateTime(payment?.paymentDate || payment?.createdAt)}
                          </span>

                          {payment?.description && (
                            <p className="text-[11px] text-gray-500 mt-1">
                              {payment?.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-[14px] font-[400] text-[#079455]">
                        + {formatCurrency(payment?.amount)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm">
                      {t("To'lovlar mavjud emas")}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between mt-4">
              {/* <button
                onClick={() => setIsModalOpen(true)}
                disabled={month?.qarzSumma == 0}
                className="flex items-center gap-[10px] px-[10px] py-[10px] text-[14px] hover:bg-gray-100 rounded-[10px] transition-colors">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="19"
                  height="19"
                  viewBox="0 0 19 19"
                  fill="none">
                  <path
                    d="M1.39662 15.0973C1.43491 14.7527 1.45405 14.5804 1.50618 14.4194C1.55243 14.2765 1.61778 14.1405 1.70045 14.0152C1.79363 13.8739 1.91621 13.7513 2.16136 13.5061L13.1666 2.5009C14.0871 1.58043 15.5795 1.58043 16.4999 2.5009C17.4204 3.42138 17.4204 4.91376 16.4999 5.83424L5.49469 16.8395C5.24954 17.0846 5.12696 17.2072 4.98566 17.3004C4.86029 17.383 4.72433 17.4484 4.58146 17.4946C4.42042 17.5468 4.24813 17.5659 3.90356 17.6042L1.08325 17.9176L1.39662 15.0973Z"
                    stroke="#344054"
                    strokeWidth="1.66667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Qarzni o'zgartirish
              </button> */}
              {/* Replace with actual StudentPayment component if available */}
              {/* <StudentPayment /> */}
              {/* <button
                onClick={() => setIsPaymentModalOpen(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                To'lov qo'shish
              </button> */}
              {/* {isModalOpen && (
                <DeptEditModal
                  onClose={() => setIsModalOpen(false)}
                  studentId={studentId}
                  groupId={groupId}
                  branchId={branchId}
                  studentName={studentName}
                  groupName={groupName}
                  monthData={month}
                  refetch={refetch}
                />
              )}

              <SingleStudentAddPayment
                refetch={refetch}
                open={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                studentId={studentId}
                groupId={groupId}
                branchId={branchId}
                studentName={studentName}
                groupName={groupName}
                monthData={month}
              /> */}
            </div>
          </div>
        ))}

        {/* Empty State */}
        {months.length === 0 && (
          <div className="bg-[#F9FAFB] p-[16px] rounded-[10px] mb-[10px] text-center py-8">
            <p className="text-gray-500">
              {t("Hozircha moliyaviy ma'lumotlar mavjud emas")}
            </p>
          </div>
        )}

        {/* Department Edit Modal */}
      </div>
    </>
  );
}
