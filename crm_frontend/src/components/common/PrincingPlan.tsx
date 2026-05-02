import { useAuth } from "@/contexts/AuthContext";
import { useGetBranchesQuery } from "@/features/branchs/branchApi";
import { useGetPlansByMonthQuery } from "@/features/payment/paymentApi";
import { useCreateCheckoutMutation } from "@/features/payment/paymentApi";

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface PlanFromAPI {
  id: number;
  name: string;
  price: string;
  max_student: number;
  description: string | null;
  updatedAt: string;
  status: string;
  createdAt: string;
  original_total_price: string;
  months: number;
  applied_promocode: string | null;
}

interface Features {
  users: string;
  data: string;
  basicFeatures: boolean;
  support: boolean;
  automatedWorkflows: boolean;
  integrations: boolean;
  analytics: string;
  exportReports: boolean;
  scheduledReports: boolean;
  apiAccess: boolean;
  advancedReports: boolean;
  savedReports: boolean;
  customerProperties: boolean;
  customFields: boolean;
  ssoSaml: boolean;
  advancedPermissions: boolean;
  auditLog: boolean;
  dataHistory: boolean;
}

interface Plan {
  id: number;
  name: string;
  userRange: string;
  price: number;
  period: string;
  desc: string;
  popular: boolean;
  features: Features;
  max_student?: number;
  description?: string;
  months?: number;
  original_total_price?: string;
  applied_promocode?: string | null;
}

interface FeatureItem {
  label: string;
  key: keyof Features;
  info: boolean;
}

interface FeatureGroup {
  title: string;
  features: FeatureItem[];
}

export default function PricingPlan() {
  const [billingPeriod, setBillingPeriod] = useState<
    "1 oy" | "3 oy" | "6 oy" | "9 oy" | "12 oy"
  >("1 oy");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<string>("");
  const [isSubmittingPromo, setIsSubmittingPromo] = useState<boolean>(false);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);

  // Map billing period to month ID
  const getMonthIdFromPeriod = (period: string): number => {
    switch (period) {
      case "1 oy":
        return 1;
      case "3 oy":
        return 3;
      case "6 oy":
        return 6;
      case "9 oy":
        return 9;
      case "12 oy":
        return 12;
      default:
        return 1;
    }
  };

  // Get month ID for current billing period
  const monthId = getMonthIdFromPeriod(billingPeriod);

  // Get branches for centerId
  const { data: branches } = useGetBranchesQuery("ACTIVE");
  const centerId = branches?.[0]?.centerId;

  // Prepare query parameters for fetching plans
  const getQueryParams = () => {
    const params: {
      monthId: number;
      centerId?: number;
      promocode?: string;
    } = {
      monthId,
    };

    if (centerId) {
      params.centerId = centerId;
    }

    if (appliedPromoCode) {
      params.promocode = appliedPromoCode;
    }

    return params;
  };

  // Fetch plans data from API with month ID and optional parameters
  const {
    data: plansResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPlansByMonthQuery(getQueryParams());

  // Track whether we've already handled a promo error to avoid duplicate toasts
  const [promoErrorHandled, setPromoErrorHandled] = useState(false);

  // Refetch data when billing period, centerId, or appliedPromoCode changes
  useEffect(() => {
    refetch();
  }, [billingPeriod, centerId, appliedPromoCode, refetch]);

  // If the plans query fails while a promocode is applied (e.g., 404 Not Found),
  // revert the applied promocode, show a toast, and trigger a refetch without promocode.
  useEffect(() => {
    if (appliedPromoCode) {
      const failed = isError || (plansResponse && !plansResponse.success);
      if (failed && !promoErrorHandled) {
        setPromoErrorHandled(true);

        const status = (error as any)?.status;
        if (status === 404) {
          toast.error("Promokod topilmadi. Avvalgi rejalar ko'rsatildi");
        } else {
          toast.error(
            "Promokodni tekshirishda xatolik yuz berdi. Avvalgi rejalar ko'rsatildi",
          );
        }

        // Remove promocode to fallback to plans without promo and refetch
        setAppliedPromoCode(null);
      }
    } else if (promoErrorHandled) {
      // Reset the flag after we've cleared the promo
      setPromoErrorHandled(false);
    }
  }, [
    appliedPromoCode,
    isError,
    plansResponse,
    error,
    promoErrorHandled,
    refetch,
  ]);

  // Checkout mutation hook
  const [createCheckout, { isLoading: isCheckoutLoading }] =
    useCreateCheckoutMutation();

  // Transform API data for the selected month
  const transformApiDataToPlans = (apiData: PlanFromAPI[]): Plan[] => {
    return apiData.map((plan) => {
      // Determine user range based on plan name or max_student
      let userRange = "";
      if (plan.max_student <= 50) {
        userRange = "0–50";
      } else if (plan.max_student <= 100) {
        userRange = "1–100";
      } else if (plan.max_student <= 300) {
        userRange = "100–300";
      } else if (plan.max_student <= 700) {
        userRange = "300–700";
      } else if (plan.max_student <= 1000) {
        userRange = "700–1000";
      } else {
        userRange = "1000+";
      }

      // Get period text based on months
      const getPeriodTextFromMonths = (months: number): string => {
        return `${months} oy`;
      };

      // Determine features based on plan name
      const baseFeatures: Features = {
        users: userRange,
        data:
          plan.name === "START"
            ? "20GB"
            : plan.name === "STANDART"
              ? "40GB"
              : plan.name === "PRO"
                ? "100GB"
                : plan.name === "PREMIUM"
                  ? "200GB"
                  : "Unlimited",
        basicFeatures: true,
        support: true,
        automatedWorkflows: plan.name !== "START",
        integrations: plan.name !== "START",
        analytics: plan.name === "START" ? "Basic" : "Advanced",
        exportReports: true,
        scheduledReports: true,
        apiAccess: plan.name !== "START",
        advancedReports: plan.name !== "START",
        savedReports: plan.name !== "START",
        customerProperties:
          plan.name === "PRO" ||
          plan.name === "PREMIUM" ||
          plan.name === "ENTERPRISE",
        customFields:
          plan.name === "PRO" ||
          plan.name === "PREMIUM" ||
          plan.name === "ENTERPRISE",
        ssoSaml: true,
        advancedPermissions: plan.name !== "START",
        auditLog:
          plan.name === "PRO" ||
          plan.name === "PREMIUM" ||
          plan.name === "ENTERPRISE",
        dataHistory:
          plan.name === "PRO" ||
          plan.name === "PREMIUM" ||
          plan.name === "ENTERPRISE",
      };

      return {
        id: plan.id,
        name: plan.name,
        userRange: userRange,
        price: parseInt(plan.price),
        period: getPeriodTextFromMonths(plan.months),
        desc:
          plan.description ||
          `${plan.name} reja ${plan.months} oy uchun - ${plan.max_student} tagacha o'quvchi uchun mo'ljallangan`,
        popular: plan.name === "PRO",
        features: baseFeatures,
        max_student: plan.max_student,
        months: plan.months,
        original_total_price: plan.original_total_price,
        applied_promocode: plan.applied_promocode,
      };
    });
  };

  // Function to format price in Uzbek soums
  const formatPrice = (price: number) => {
    return price.toLocaleString("uz-UZ").replaceAll(",", " ") + " so'm";
  };

  // Calculate end date based on months
  const calculateEndDate = (months: number): string => {
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + months);
    return endDate.toISOString().split("T")[0];
  };

  // Handle checkout button click
  const handleCheckout = async (plan: Plan) => {
    try {
      setIsProcessing(true);
      setSelectedPlanId(plan.id);

      // Format dates
      const startDate = new Date().toISOString().split("T")[0];
      const endDate = calculateEndDate(plan.months || 1);

      // Prepare checkout data
      const checkoutData = {
        centerId: +centerId,
        planId: plan.id,
        price: plan.price.toString(),
        startDate,
        endDate,
      };

      // Call checkout API
      const response = await createCheckout(checkoutData).unwrap();

      if (response.success && response.paymentUrl) {
        // Open payment URL in new tab
        window.open(response.paymentUrl, "_blank");

        // Show success message
        toast.success("To'lov sahifasiga yo'naltirilmoqda...");
      } else {
        toast.error("To'lov sahifasini yaratishda xatolik yuz berdi");
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast.error(
        error?.data?.message || "To'lovni amalga oshirishda xatolik yuz berdi",
      );
    } finally {
      setIsProcessing(false);
      setSelectedPlanId(null);
    }
  };

  // Handle promo code submission
  const handleSubmitPromoCode = async () => {
    if (!promoCode.trim()) {
      toast.error("Promokodni kiriting");
      return;
    }

    try {
      setIsSubmittingPromo(true);

      // Apply the promo code by setting it in state
      // This will trigger a refetch of plans with the new promocode
      setAppliedPromoCode(promoCode);

      // Close modal and reset input
      setIsPromoModalOpen(false);
      setPromoCode("");

      toast.success("Promokod muvaffaqiyatli qo'shildi!");
    } catch (error: any) {
      console.error("Promo code error:", error);
      toast.error(
        error?.data?.message || "Promokodni qo'shishda xatolik yuz berdi",
      );
    } finally {
      setIsSubmittingPromo(false);
    }
  };

  // Handle remove promo code
  const handleRemovePromoCode = () => {
    setAppliedPromoCode(null);
    toast.success("Promokod olib tashlandi");
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsPromoModalOpen(false);
    setPromoCode("");
  };

  // Transform API data
  const apiPlans = plansResponse?.success
    ? transformApiDataToPlans(plansResponse.data)
    : [];

  // Create plans array
  const plans: Plan[] = apiPlans;

  const periods: ("1 oy" | "3 oy" | "6 oy" | "9 oy" | "12 oy")[] = [
    "1 oy",
    "3 oy",
    "6 oy",
    "9 oy",
    "12 oy",
  ];

  // Loading state
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-[10px] mt-[30px]">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  // If promocode validation is failing, show a transient message while we clear the promo
  if (
    (isError || (plansResponse && !plansResponse.success)) &&
    appliedPromoCode
  ) {
    return (
      <div className="bg-white p-6 rounded-[10px] mt-[30px]">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">
            Promokodni tekshirilmoqda...
          </div>
        </div>
      </div>
    );
  }

  // Error state for other cases
  if (isError || !plansResponse?.success) {
    return (
      <div className="bg-white p-6 rounded-[10px] mt-[30px]">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-red-600">
            Ma'lumotlarni yuklashda xatolik yuz berdi
          </div>
        </div>
      </div>
    );
  }

  // Sort plans to maintain order: EduCoin, START, STANDART, PRO, PREMIUM, ENTERPRISE
  const sortedPlans = plans.sort((a, b) => {
    const order = ["EduCoin", "Start", "STANDART", "PRO", "PREMIUM", "ENTERPRISE"];
    const aIdx = order.findIndex((o) => o.toLowerCase() === a.name.toLowerCase());
    const bIdx = order.findIndex((o) => o.toLowerCase() === b.name.toLowerCase());
    const aOrder = aIdx === -1 ? 999 : aIdx;
    const bOrder = bIdx === -1 ? 999 : bIdx;
    return aOrder - bOrder;
  });

  return (
    <div className="bg-white p-6 rounded-[10px] mt-[30px]">
      {/* Promo Code Modal */}
      {isPromoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000077] bg-opacity-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Promokod kiritish
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                &times;
              </button>
            </div>

            <div className="mb-6">
              <label
                htmlFor="promoCode"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Promokod
              </label>
              <input
                id="promoCode"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promokodni kiriting"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7F56D9] focus:border-transparent"
                onKeyPress={(e) => e.key === "Enter" && handleSubmitPromoCode()}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCloseModal}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleSubmitPromoCode}
                disabled={isSubmittingPromo}
                className={`flex-1 px-4 py-3 bg-[#7F56D9] text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors ${
                  isSubmittingPromo ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {isSubmittingPromo ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin h-5 w-5 mr-2 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Yuklanmoqda...
                  </span>
                ) : (
                  "Yuborish"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-[6px] bg-[#F9FAFB] border border-[#EAECF0] rounded-[8px]">
          {periods.map((period) => (
            <button
              key={period}
              onClick={() => setBillingPeriod(period)}
              className={`h-[44px] text-[#344054] font-nunito text-[16px] font-semibold leading-[24px] px-[12px] py-[8px] flex justify-center items-center gap-2 rounded-[6px] transition-all ${
                billingPeriod === period
                  ? "bg-white shadow-sm border border-[#D0D5DD]"
                  : "hover:bg-gray-50"
              }`}
            >
              {period}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {appliedPromoCode && (
            <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1 rounded-lg">
              <span className="text-sm font-medium">
                Promokod: {appliedPromoCode}
              </span>
              <button
                onClick={handleRemovePromoCode}
                className="text-green-700 hover:text-green-900"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          )}
          <button
            onClick={() => setIsPromoModalOpen(true)}
            className="h-[44px] text-[#344054] font-nunito text-[16px] font-semibold leading-[24px] px-[12px] py-[8px] flex justify-center items-center gap-2 rounded-[6px] border border-[#D0D5DD] bg-white hover:bg-gray-50 transition-all"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-[#7F56D9]"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                clipRule="evenodd"
              />
            </svg>
            Promokod
          </button>
        </div>
      </div>

      <div className="w-full mx-auto mb-12">
        {/* First row: 3 columns */}
        <div className="grid max-[900px]:grid-cols-1 max-[1280px]:grid-cols-2 grid-cols-3 gap-6 mb-6">
          {sortedPlans?.map((plan, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-2xl p-6 border transition-all ${
                plan.popular
                  ? "border-purple-500 shadow-lg relative"
                  : "border-gray-200"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="text-xs font-semibold text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                    Popular
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
              </div>

              <div className="mb-2">
                <div className="text-sm text-gray-600 mb-1">
                  {plan.userRange} o'quvchi
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-gray-900">
                    {formatPrice(plan.price)}
                  </span>
                </div>
                <div className="text-gray-500 text-sm mt-1">{plan.period}</div>
                {plan.original_total_price &&
                  parseInt(plan.original_total_price) !== plan.price && (
                    <div className="text-gray-400 text-sm line-through">
                      {formatPrice(parseInt(plan.original_total_price))}
                    </div>
                  )}
                {plan.applied_promocode && (
                  <div className="text-green-600 text-sm font-medium mt-1">
                    Promokod: {plan.applied_promocode}
                  </div>
                )}
              </div>

              <p className="text-gray-600 text-sm mb-6 leading-relaxed min-h-[48px]">
                {plan.desc}
              </p>

              <div className="space-y-3 flex flex-col items-center">
                <button
                  onClick={() => handleCheckout(plan)}
                  disabled={isProcessing && selectedPlanId === plan.id}
                  className={`w-full bg-[#7F56D9] text-center hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition-colors ${
                    isProcessing && selectedPlanId === plan.id
                      ? "opacity-70 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {isProcessing && selectedPlanId === plan.id ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin h-5 w-5 mr-2 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Jarayonda...
                    </span>
                  ) : (
                    "Uzaytirish"
                  )}
                </button>
                <Link
                  to={"https://t.me/educoinuzb"}
                  className="w-full border-2 border-gray-200 text-center hover:border-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-colors"
                >
                  Savdo bo'yicha suhbat
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Second row: 2 columns centered */}
        {/* <div className="flex items-center justify-center gap-6">
          <div className="hidden md:block"></div>

          {sortedPlans.slice(3).map((plan, idx) => (
            <div
              key={idx + 3}
              className={`bg-white rounded-2xl p-6 border transition-all min-[1450px]:w-auto max-[1449px]:w-[325px] ${
                plan.popular
                  ? "border-purple-500 shadow-lg relative"
                  : "border-gray-200"
              }`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="text-xs font-semibold text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                    Popular
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
              </div>

              <div className="mb-2">
                <div className="text-sm text-gray-600 mb-1">
                  {plan.userRange} o'quvchi
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-gray-900">
                    {formatPrice(plan.price)}
                  </span>
                </div>
                <div className="text-gray-500 text-sm mt-1">{plan.period}</div>
                {plan.original_total_price &&
                  parseInt(plan.original_total_price) !== plan.price && (
                    <div className="text-gray-400 text-sm line-through">
                      {formatPrice(parseInt(plan.original_total_price))}
                    </div>
                  )}
                {plan.applied_promocode && (
                  <div className="text-green-600 text-sm font-medium mt-1">
                    Promokod: {plan.applied_promocode}
                  </div>
                )}
              </div>

              <p className="text-gray-600 text-sm mb-6 leading-relaxed min-h-[48px]">
                {plan.desc}
              </p>

              <div className="space-y-3 flex flex-col items-center">
                <button
                  onClick={() => handleCheckout(plan)}
                  disabled={isProcessing && selectedPlanId === plan.id}
                  className={`w-full bg-[#7F56D9] text-center hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition-colors ${
                    isProcessing && selectedPlanId === plan.id
                      ? "opacity-70 cursor-not-allowed"
                      : ""
                  }`}>
                  {isProcessing && selectedPlanId === plan.id ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin h-5 w-5 mr-2 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Jarayonda...
                    </span>
                  ) : (
                    "Uzaytirish"
                  )}
                </button>
                <Link
                  to={"https://t.me/educoinuzb"}
                  className="w-full border-2 border-gray-200 text-center hover:border-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-colors">
                  Savdo bo'yicha suhbat
                </Link>
              </div>
            </div>
          ))}
        </div> */}
      </div>
    </div>
  );
}
