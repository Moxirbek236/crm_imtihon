import { money, student } from "@/assets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetThisMonthPaymentsQuery,
  useGetThisMonthStudentPaymentStatsQuery,
} from "@/features/payment/paymentApi";
import { useTranslation } from "react-i18next";

// Helper function to format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("uz-UZ").format(amount) + " so'm";
};

// Skeleton loader component
function PaymentsCardSkeleton() {
  return (
    <Card className="w-full block middle:hidden border border-gray-100">
      <CardHeader>
        <CardTitle className="text-[20px] md:text-xl font-semibold text-gray-900">
          <Skeleton className="h-6 w-48" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col xl:flex-row items-center gap-8">
          {/* Left section - Hajmi */}
          <div className="w-full xl:flex-1">
            <div className="flex items-center gap-2 mb-6">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="h-4 w-16" />
            </div>

            <div className="bg-[#F9FAFB] rounded-[10px] py-[16px] px-[20px]">
              <div className="flex items-start justify-between mb-4">
                <Skeleton className="h-4 w-32" />
                <div className="text-right">
                  <Skeleton className="h-4 w-24 ml-auto" />
                  <Skeleton className="h-3 w-20 ml-auto mt-1" />
                </div>
              </div>

              <div className="w-full bg-[#EAECF0] h-[1px] my-[16px]" />

              <div className="flex items-start justify-between mb-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>

              <div className="flex items-start justify-between mt-[8px]">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>

          {/* Middle - Circular Progress */}
          <div className="relative w-full max-w-[200px] h-[200px] xl:w-[200px] xl:h-[200px] flex items-center justify-center flex-shrink-0">
            <Skeleton className="w-full h-full rounded-full" />
          </div>

          {/* Right section - O'quvchilar */}
          <div className="w-full xl:flex-1">
            <div className="flex items-center gap-2 mb-6">
              <Skeleton className="w-5 h-5 rounded" />
              <Skeleton className="h-4 w-16" />
            </div>

            <div className="bg-[#F9FAFB] rounded-[10px] py-[16px] px-[20px]">
              <div className="flex items-start justify-between mb-4">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-16" />
              </div>

              <div className="w-full bg-[#EAECF0] h-[1px] my-[16px]" />

              <div className="flex items-start justify-between mb-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>

              <div className="flex items-start justify-between mt-[8px]">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PaymentsCard() {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  // Fetch payment statistics
  const {
    data: paymentStatsData,
    isLoading: isPaymentStatsLoading,
    isError: isPaymentStatsError,
  } = useGetThisMonthPaymentsQuery({ branchId }!, {
    skip: !branchId,
  });

  // Fetch student payment statistics
  const {
    data: studentPaymentStatsData,
    isLoading: isStudentStatsLoading,
    isError: isStudentStatsError,
  } = useGetThisMonthStudentPaymentStatsQuery({ branchId }!, {
    skip: !branchId,
  });

  // Calculate percentage for progress circle
  const calculatePercentage = () => {
    if (!paymentStatsData) return 0;
    const { totalMustPay, totalPaid } = paymentStatsData;
    if (totalMustPay === 0) return 0;
    return Math.round((totalPaid / totalMustPay) * 100);
  };

  const percentage = calculatePercentage();

  // Handle loading state
  if (isPaymentStatsLoading || isStudentStatsLoading) {
    return <PaymentsCardSkeleton />;
  }

  // Handle error state
  if (isPaymentStatsError || isStudentStatsError || !branchId) {
    return (
      <Card className="w-full block middle:hidden border border-gray-100">
        <CardHeader>
          <CardTitle className="text-[20px] md:text-xl font-semibold text-gray-900">
            {t("Joriy oy uchun to'lovlar")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-red-500">
            {t(
              "Ma'lumotlarni yuklashda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Get the data with fallbacks
  const paymentStats = paymentStatsData || {
    totalMustPay: 0,
    totalPaid: 0,
    remaining: 0,
  };

  const studentStats = studentPaymentStatsData || {
    totalStudents: 0,
    totalMustPayStudents: 0,
    totalPaidStudents: 0,
    remainingStudents: 0,
  };

  // Format the original price (5% more than totalMustPay for strikethrough)
  const calculateOriginalPrice = (mustPay: number) => {
    return Math.round(mustPay * 1.05);
  };

  const originalPrice = calculateOriginalPrice(paymentStats.totalMustPay);

  return (
    <Card className="w-full block middle:hidden border border-gray-100">
      <CardHeader>
        <CardTitle className="text-[20px] md:text-xl font-semibold text-gray-900">
          {t("Joriy oy uchun to'lovlar")}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col xl:flex-row items-center gap-8">
          {/* Left section - Hajmi */}
          <div className="w-full xl:flex-1">
            <div className="flex items-center gap-2 mb-6">
              <img src={money} alt="MONEY" width={18} />
              <span className="text-[14px] text-black font-[600]">
                {t("Hajmi")}
              </span>
            </div>

            <div className="bg-[#F9FAFB] rounded-[10px] py-[16px] px-[20px]">
              <div className="flex items-start justify-between">
                <h2 className="text-[14px] text-black font-[600]">
                  {t("To'lash kerak bo'lgan summa")}
                </h2>
                <div>
                  <span className="text-[#182230] block text-[14px] font-[400]">
                    {formatCurrency(paymentStats.totalMustPay)}
                  </span>
                  {/* <span className="text-[#98A2B3] block text-[12px] text-right font-[400] line-through">
                    {formatCurrency(originalPrice)}
                  </span> */}
                </div>
              </div>

              <div className="w-full bg-[#EAECF0] h-[1px] my-[16px]" />

              <div className="flex items-start justify-between">
                <span className="text-[#98A2B3] text-[12px] font-[400]">
                  {t("To'langan summa")}
                </span>
                <span className="text-[#079455] text-[14px] font-[500]">
                  {formatCurrency(paymentStats.totalPaid)}
                </span>
              </div>

              <div className="flex items-start justify-between mt-[8px]">
                <span className="text-[#98A2B3] text-[12px] font-[400]">
                  {t("Qolgan qarzi")}
                </span>
                <span className="text-[#D92D20] text-[14px] font-[500]">
                  {formatCurrency(paymentStats.remaining)}
                </span>
              </div>
            </div>
          </div>

          {/* Middle - Circular Progress */}
          <div className="relative w-full max-w-[200px] h-[200px] xl:w-[200px] xl:h-[200px] flex items-center justify-center flex-shrink-0">
            <svg
              className="transform -rotate-90"
              width="100%"
              height="100%"
              viewBox="0 0 120 120"
            >
              <circle
                cx="60"
                cy="60"
                r="50"
                stroke="#EF4444"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                stroke="#007C02"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${Math.PI * 100}`}
                strokeDashoffset={`${Math.PI * 100 * (1 - percentage / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute text-[24px] font-bold text-gray-900">
              {percentage}%
            </div>
          </div>

          {/* Right section - O'quvchilar */}
          <div className="w-full xl:flex-1">
            <div className="flex items-center gap-2 mb-6">
              <img src={student} alt="Student" width={18} />
              <span className="text-[14px] text-black font-[600]">Soni</span>
            </div>

            <div className="bg-[#F9FAFB] rounded-[10px] py-[16px] px-[20px]">
              <div className="flex items-start justify-between">
                <h2 className="text-[14px] text-black font-[600]">
                  {t("To'lash kerak bo'lgan o'quvchilar")}
                </h2>
                <span className="text-[#182230] text-[14px] font-[400]">
                  {studentStats.totalMustPayStudents}
                </span>
              </div>

              <div className="w-full bg-[#EAECF0] h-[1px] my-[16px]" />

              <div className="flex items-start justify-between">
                <span className="text-[#98A2B3] text-[12px] font-[400]">
                  {t("To'lagan o'quvchilar")}
                </span>
                <span className="text-[#079455] text-[14px] font-[500]">
                  {studentStats.totalPaidStudents}
                </span>
              </div>

              <div className="flex items-start justify-between mt-[8px]">
                <span className="text-[#98A2B3] text-[12px] font-[400]">
                  {t("Qolgan o'quvchilar")}
                </span>
                <span className="text-[#D92D20] text-[14px] font-[500]">
                  {studentStats.remainingStudents}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
