import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  X,
  DollarSign,
  Minus,
  Loader2,
  Calendar,
  User,
  Users,
  Check,
} from "lucide-react";
import { DeleteLogo } from "@/assets";
import {
  useGetMonthsQuery,
  useGetPaymentsByMonthQuery,
  useCreatePaymentMutation,
  useGetPaymentMethodsQuery,
  useGetStudentByIdQuery,
} from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { DatePicker } from "@/components/customUI/DatePicker";
import { cn } from "@/lib/utils";
import { useGetRolePermissionsBeforePaymentQuery } from "@/features/coin-category/coinReasonApi";
import { useGetStudentPaymentMonthlyQuery } from "@/features/student/studentApi";

interface PaymentAddModalProps {
  open: {
    open: boolean;
    student: {
      id: number;
      fullname: string;
      phone: string;
      photo: string;
    } | null;
  };
  onClose: () => void;
  onSuccess?: () => void;
  group: {
    id: number;
    name: string;
    price?: number;
    courseName?: string;
  };
}

interface Student {
  id: number;
  fullname: string;
  phone: string;
  photo?: string;
  discount_percent?: number;
  groups?: Group[];
}

interface Group {
  id: number;
  name: string;
  price?: number;
}

interface Month {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  status: string;
}

interface PaymentData {
  discount: number | null;
  toPay: number;
  paid: number;
  debt: number;
  payments: PaymentHistory[];
}

interface PaymentHistory {
  id: number;
  amount: number;
  date: string;
  method: {
    id: number;
    name: string;
  };
}

interface CoinReason {
  id: number;
  reason_uz: string;
  reason_ru: string;
  reason_en: string;
  status: string;
}

export default function PaymentAddModal({
  open,
  onClose,
  onSuccess,
  group,
}: PaymentAddModalProps) {
  const [show, setShow] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<Month | null>(null);
  const [paymentMethodId, setPaymentMethodId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [autoDeduct, setAutoDeduct] = useState(false);
  const [userHasChangedAmount, setUserHasChangedAmount] = useState(false);
  const [isDeduction, setIsDeduction] = useState(false);
  const [comment, setComment] = useState("");
  const [paymentDate, setPaymentDate] = useState<Date>(new Date());
  const [paymentTime, setPaymentTime] = useState({ hour: "00", minute: "00" });
  const [isSubtracting, setIsSubtracting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [selectedCoinReasonId, setSelectedCoinReasonId] = useState<
    number | null
  >(null);

  const { branchId } = useAuth();

  // Get full student details
  const {
    data: fullStudentData,
    isLoading: isLoadingFullStudent,
    isFetching: isFetchingFullStudent,
  } = useGetStudentByIdQuery(
    {
      id: open.student?.id || 0,
      branchId: Number(branchId),
    },
    {
      skip: !open.student?.id || !open.open,
    });

  const {
    data: allMonthsPaymentData,
    isLoading: isLoadingAllMonthsPayment,
  } = useGetStudentPaymentMonthlyQuery(
    {
      branchId: branchId || 0,
      studentId: open.student?.id || 0,
      groupId: group.id || 0,
    },
    {
      skip: !branchId || !open.student?.id || !group.id || !open.open,
    }
  );

  // Fetch months data
  const {
    data: monthsData,
    isLoading: isLoadingMonths,
    isError: isMonthsError,
  } = useGetMonthsQuery();

  // Fetch payment methods data
  const {
    data: paymentMethodsData,
    isLoading: isLoadingPaymentMethods,
    isError: isPaymentMethodsError,
  } = useGetPaymentMethodsQuery(
    {
      branchId,
    },
    {
      skip: !branchId,
    }
  );

  // Fetch coin reasons for before payment
  const {
    data: coinReasonsData,
    isLoading: isLoadingCoinReasons,
    isError: isCoinReasonsError,
  } = useGetRolePermissionsBeforePaymentQuery(branchId, {
    skip: !branchId,
  });

  // Fetch payment data when month is selected
  const {
    data: paymentData,
    isLoading: isLoadingPaymentData,
    isError: isPaymentDataError,
    refetch: refetchPaymentData,
  } = useGetPaymentsByMonthQuery(
    {
      branchId,
      studentId: open.student?.id || 0,
      groupId: group?.id || 0,
      monthId: selectedMonth?.id || 0,
      year: new Date().getFullYear(),
    },
    {
      skip: !open.student || !group || !selectedMonth,
    }
  );

  // Create payment mutation
  const [createPayment, { isLoading: isCreatingPayment }] =
    useCreatePaymentMutation();

  // Process months data - filter only ACTIVE months
  const months: Month[] =
    monthsData?.data?.filter((month: Month) => month.status === "ACTIVE") || [];

  // Process payment methods - filter only ACTIVE methods
  const paymentMethods =
    paymentMethodsData?.data?.filter((method) => method.status === "ACTIVE") ||
    [];

  // Process coin reasons - filter only ACTIVE reasons
  const coinReasons: CoinReason[] =
    coinReasonsData?.data?.filter(
      (reason: CoinReason) => reason.status === "ACTIVE"
    ) || [];

  // Process payment data
  const paymentDetails: PaymentData | null = paymentData || null;

  const student: any | null = fullStudentData?.data
    ? {
      id: fullStudentData.data.id,
      fullname: fullStudentData.data.fullname,
      phone: fullStudentData.data.phone || open.student?.phone || "",
      photo: fullStudentData.data.photo,
      discount_percent: fullStudentData.data.discount_percent,
      groups: fullStudentData.data.groups,
    }
    : open.student
      ? {
        id: open.student.id,
        fullname: open.student.fullname,
        phone: open.student.phone,
        photo: open.student.photo,
        discount_percent: undefined,
        groups: [],
      }
      : null;

  const showDetails = student && group && selectedMonth && paymentDetails;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.startsWith("0")) value = value.replace(/^0+/, "");
    const formatted = value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    setAmount(formatted);
    setUserHasChangedAmount(true);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      onClose();
      resetForm();
    }, 300);
  };

  const resetForm = () => {
    setSelectedMonth(null);
    setAmount("");
    setPaymentMethodId(null);
    setAutoDeduct(false);
    setUserHasChangedAmount(false);
    setIsDeduction(false);
    setComment("");
    setPaymentDate(new Date());
    setPaymentTime({ hour: "00", minute: "00" });
    setIsSubtracting(false);
    setIsConfirming(false);
    setSelectedCoinReasonId(null);
  };

  const handleConfirm = async () => {
    if (!student || !group || !selectedMonth || !amount || !paymentMethodId) {
      toast.error("Iltimos, barcha maydonlarni to'ldiring");
      return;
    }

    const numericAmount = parseInt(amount.replace(/,/g, ""));
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error("Iltimos, to'g'ri summa kiriting");
      return;
    }

    setIsConfirming(true);

    try {
      const paymentData = {
        branchId,
        studentId: student.id,
        groupId: group.id,
        monthId: selectedMonth.id,
        amount: isDeduction ? Math.abs(numericAmount) : Math.abs(numericAmount),
        paymentDate: (() => {
          const date = new Date(paymentDate);
          date.setHours(parseInt(paymentTime.hour));
          date.setMinutes(parseInt(paymentTime.minute));
          date.setSeconds(0);
          date.setMilliseconds(0);
          return date.toISOString();
        })(),
        paymentTypeId: paymentMethodId,
        description: autoDeduct
          ? `To'lovdan ozod qilish-${comment ? `. ${comment}` : ""}`
          : comment || "",
        ...(selectedCoinReasonId && { reasonId: selectedCoinReasonId }),
      };

      await createPayment(paymentData).unwrap();

      toast.success("To'lov muvaffaqiyatli qo'shildi");
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1500);
      }
      handleClose();
    } catch (error: any) {
      console.error("Payment creation error:", error);
      toast.error(
        error?.data?.message || "To'lov qo'shishda xatolik yuz berdi"
      );
    } finally {
      setIsConfirming(false);
    }
  };

  const handleMonthSelect = (month: Month) => {
    setSelectedMonth(month);
    setUserHasChangedAmount(false);
    setIsDeduction(false);
    setSelectedCoinReasonId(null);
  };

  const handleSubtractClick = async () => {
    if (!student || !group || !selectedMonth || !amount || !paymentMethodId) {
      toast.error("Iltimos, barcha maydonlarni to'ldiring");
      return;
    }

    const numericAmount = parseInt(amount.replace(/,/g, ""));
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error("Iltimos, to'g'ri summa kiriting");
      return;
    }

    setIsSubtracting(true);

    try {
      const paymentData = {
        branchId,
        studentId: student.id,
        groupId: group.id,
        monthId: selectedMonth.id,
        amount: -Math.abs(numericAmount),
        paymentDate: (() => {
          const date = new Date(paymentDate);
          date.setHours(parseInt(paymentTime.hour));
          date.setMinutes(parseInt(paymentTime.minute));
          date.setSeconds(0);
          date.setMilliseconds(0);
          return date.toISOString();
        })(),
        paymentTypeId: paymentMethodId,
        description: autoDeduct
          ? `To'lovdan ozod qilish${comment ? `. ${comment}` : ""}`
          : comment || "",
        ...(selectedCoinReasonId && { reasonId: selectedCoinReasonId }),
      };

      await createPayment(paymentData).unwrap();

      toast.success("To'lov muvaffaqiyatli ayrildi");
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1500);
      }
      handleClose();
    } catch (error: any) {
      console.error("Payment creation error:", error);
      toast.error(error?.data?.message || "To'lov ayirishda xatolik yuz berdi");
    } finally {
      setIsSubtracting(false);
    }
  };

  // When payment data is loaded, auto-fill the amount with the debt
  useEffect(() => {
    if (
      paymentDetails &&
      selectedMonth &&
      !userHasChangedAmount &&
      !isDeduction
    ) {
      const formattedDebt = paymentDetails.debt
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      setAmount(formattedDebt);
    }
  }, [paymentDetails, selectedMonth, userHasChangedAmount, isDeduction]);

  const formatCurrency = (amount: number | undefined) => {
    if (!amount && amount !== 0) return "0";
    const absoluteAmount = Math.abs(amount);
    return absoluteAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  const formatDateTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      return `${day}.${month}.${year}, ${hours}:${minutes}`;
    } catch (error) {
      return dateString;
    }
  };

  const formatPhoneNumber = (phone: string) => {
    if (!phone) return "";
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 12 && cleaned.startsWith("998")) {
      return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(
        5,
        8
      )} ${cleaned.slice(8, 10)} ${cleaned.slice(10, 12)}`;
    }
    return phone;
  };

  const getPaymentMethodLabel = (method: string) => {
    const methodMap: Record<string, string> = {
      CASH: "Naxt",
      PAYME: "Payme",
      UZUM: "Uzum",
      CARD: "Card",
      CLICK: "Click",
      BANK: "Bank",
      TRANSFER: "O'tkazma",
    };
    return methodMap[method] || method;
  };

  // Animation effect
  useEffect(() => {
    if (open.open) {
      setTimeout(() => setShow(true), 10);
    } else {
      setShow(false);
    }
  }, [open.open]);

  // Sync time with current date when modal opens
  useEffect(() => {
    if (open.open) {
      const now = new Date();
      setPaymentTime({
        hour: String(now.getHours()).padStart(2, "0"),
        minute: String(now.getMinutes()).padStart(2, "0"),
      });
    }
  }, [open.open]);

  // Set default payment method when methods are loaded
  useEffect(() => {
    if (paymentMethods.length > 0 && !paymentMethodId) {
      setPaymentMethodId(paymentMethods[0].id);
    }
  }, [paymentMethods, paymentMethodId]);

  // Escape key handler
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open.open) {
        handleClose();
      }
    };

    if (open.open) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open.open]);

  // Body scroll lock
  useEffect(() => {
    if (open.open) {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [open.open]);

  if (!open.open || !open.student) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className={`absolute inset-0 bg-[#0C111D] transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
          }`}
      />

      {/* Modal Content */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-white rounded-xl shadow-lg max-w-[520px] w-full max-h-[90vh] overflow-y-auto p-6 transform transition-all duration-300 ${show
          ? "opacity-100 scale-100 translate-y-0"
          : "opacity-0 scale-95 -translate-y-4"
          }`}>
        {/* Logo */}
        <img
          className="absolute top-[5px] left-[5px] w-[200px] opacity-10 pointer-events-none"
          src={DeleteLogo}
          alt="Logo"
        />

        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 p-3 rounded-full border border-[#EAECF0] shadow-sm">
              <DollarSign className="w-6 h-6 text-[#344054]" />
            </div>
            <h2 className="text-lg text-[#101828] font-semibold">
              To'lov qo'shish
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Student and Group Information Cards */}
        <div className="space-y-4 mb-6">
          {/* Student Card */}
          <div className="p-4 rounded-lg border border-[#EAECF0] bg-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-100">
                <User className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#344054]">Talaba</h3>
                <p className="text-xs text-[#667085]">
                  To'lov amalga oshiriladi
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#667085]">Ism</span>
                <span className="text-sm font-medium text-[#344054]">
                  {student.fullname}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#667085]">Telefon</span>
                <span className="text-sm font-medium text-[#344054]">
                  {formatPhoneNumber(student.phone)}
                </span>
              </div>
              {student.discount_percent && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#667085]">Chegirma</span>
                  <span className="text-sm font-medium text-green-600">
                    {student.discount_percent}%
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Group Card */}
          <div className="p-4 rounded-lg border border-[#EAECF0] bg-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-[#344054]">Guruh</h3>
                <p className="text-xs text-[#667085]">To'lov guruh uchun</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#667085]">Guruh nomi</span>
                <span className="text-sm font-medium text-[#344054]">
                  {group.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#667085]">Kurs</span>
                <span className="text-sm font-medium text-[#344054]">
                  {group.courseName || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#667085]">Narx</span>
                <span className="text-sm font-medium text-[#344054]">
                  {group.price ? `${formatCurrency(group.price)} so'm` : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Month Selection */}
        {student && group && (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              {isLoadingMonths ? (
                <div className="w-full text-center py-2">
                  <Loader2 className="w-5 h-5 text-[#667085] animate-spin inline mr-2" />
                  Oylar yuklanmoqda...
                </div>
              ) : isMonthsError ? (
                <div className="w-full text-center py-2 text-red-500">
                  Oylarni yuklashda xatolik
                </div>
              ) : months.length === 0 ? (
                <div className="w-full text-center py-2 text-gray-500">
                  Oylar topilmadi
                </div>
              ) : (
                months.map((month) => (
                  <button
                    key={month.id}
                    onClick={() => handleMonthSelect(month)}
                    className={`min-w-[100px] flex-1 h-[44px] rounded-[10px] border-2 text-sm font-medium transition-all flex items-center justify-center p-2 ${selectedMonth?.id === month.id
                      ? "border-[#7F56D9] bg-[#F9F5FF] text-[#7F56D9]"
                      : "border-[#D0D5DD] bg-white text-[#344054]"
                      }`}>
                    <div className="flex items-center gap-2">
                      {(() => {
                        const isSelected = selectedMonth?.id === month.id;
                        const monthPaymentInfo = allMonthsPaymentData?.data?.months?.find(
                          (m: any) => m.monthId === month.id
                        );
                        const isPaid = monthPaymentInfo && (monthPaymentInfo.debtMoney === 0 || monthPaymentInfo.qoldiqSumma === 0);

                        if (isSelected) {
                          return (
                            <div className="flex items-center justify-center w-5 h-5 border-2 border-[#7F56D9] rounded-[4px] bg-[#7F56D9]">
                              {paymentDetails && paymentDetails.debt === 0 ? (
                                <Check className="w-3 h-3 text-white" strokeWidth={3} />
                              ) : (
                                <X className="w-3 h-3 text-white" />
                              )}
                            </div>
                          );
                        }

                        if (isPaid) {
                          return (
                            <div className="flex items-center justify-center w-5 h-5 border-2 border-[#32D583] rounded-[4px] bg-[#32D583]">
                              <Check className="w-3 h-3 text-white" strokeWidth={3} />
                            </div>
                          );
                        }

                        return (
                          <div className="w-5 h-5 border-2 border-[#D0D5DD] rounded-[4px] bg-white"></div>
                        );
                      })()}
                      <span>{month.name_uz}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </>
        )}

        {/* Payment Details - Show when month is selected */}
        {selectedMonth && (
          <>
            {/* Loading state for payment data */}
            {isLoadingPaymentData ? (
              <div className="text-center py-4">
                <Loader2 className="w-6 h-6 text-[#667085] animate-spin inline mr-2" />
                To'lov ma'lumotlari yuklanmoqda...
              </div>
            ) : isPaymentDataError ? (
              <div className="text-center py-4 text-red-500">
                To'lov ma'lumotlarini yuklashda xatolik
              </div>
            ) : (
              <>
                {paymentDetails?.debt !== 0 ? (
                  <>
                    {/* Amount Input with Subtract Button */}
                    <div className="grid gap-2 grid-cols-7 mb-2">
                      <button
                        onClick={handleSubtractClick}
                        disabled={
                          isSubtracting || isConfirming || !amount || autoDeduct
                        }
                        className="flex col-span-2 items-center justify-center gap-[6px] px-4 py-[10px] rounded-[10px] border border-[#FDA29B] bg-white text-[#D92D20] font-semibold shadow-sm hover:bg-[#FFF5F5] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                        {isSubtracting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Minus className="w-5 h-5" />
                        )}
                        Ayrish
                      </button>

                      <div className="flex col-span-5">
                        <input
                          type="text"
                          value={amount}
                          onChange={handleAmountChange}
                          inputMode="numeric"
                          disabled={autoDeduct}
                          className="flex-1 h-[44px] px-[14px] py-[10px] border border-[#D0D5DD] rounded-l-[8px] rounded-r-none text-[16px] text-[#475467] font-[400] leading-6 focus:outline-none focus:ring-2 focus:ring-[#7F56D9] placeholder:text-[#98A2B3] disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
                          placeholder={formatCurrency(paymentDetails?.debt)}
                        />
                        <div className="flex items-center px-[12px] py-[10px] h-[44px] border border-l-0 border-[#D0D5DD] rounded-r-[8px] rounded-l-none text-[12px] text-[#475467] font-[400] leading-6 bg-white">
                          so'm
                        </div>
                      </div>
                    </div>

                    {/* Payment Date and Time Picker */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-[#344054] mb-2">
                        To'lov sanasi va vaqti
                      </label>
                      <div className="flex items-center gap-3">
                        {/* Date Picker */}
                        <div className="flex-1">
                          <DatePicker
                            value={paymentDate}
                            onChange={(date) => date && setPaymentDate(date)}
                          />
                        </div>

                        {/* Time Picker */}
                        <div className="flex items-center gap-2">
                          <Select
                            value={paymentTime.hour}
                            onValueChange={(value) =>
                              setPaymentTime((prev) => ({ ...prev, hour: value }))
                            }>
                            <SelectTrigger className="w-20 h-[44px]">
                              <SelectValue placeholder="Soat" />
                            </SelectTrigger>
                            <SelectContent className="z-[10000]">
                              {Array.from({ length: 24 }, (_, i) => (
                                <SelectItem
                                  key={i}
                                  value={String(i).padStart(2, "0")}>
                                  {String(i).padStart(2, "0")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="text-gray-500">:</span>
                          <Select
                            value={paymentTime.minute}
                            onValueChange={(value) =>
                              setPaymentTime((prev) => ({ ...prev, minute: value }))
                            }>
                            <SelectTrigger className="w-20 h-[44px]">
                              <SelectValue placeholder="Daqiqa" />
                            </SelectTrigger>
                            <SelectContent className="z-[10000]">
                              {Array.from({ length: 60 }, (_, i) => (
                                <SelectItem
                                  key={i}
                                  value={String(i).padStart(2, "0")}>
                                  {String(i).padStart(2, "0")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Coin Reason Selection for Future Payments */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-[#344054] mb-2">
                         Coin ham qo'shmoqchi bo'lsangiz sababini ham tanlang
                      </label>
                      {isLoadingCoinReasons ? (
                        <div className="flex items-center justify-center py-2">
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Yuklanmoqda...
                        </div>
                      ) : isCoinReasonsError ? (
                        <div className="text-center text-red-500 text-sm py-2">
                          Coin sabablarini yuklashda xatolik
                        </div>
                      ) : coinReasons.length === 0 ? (
                        <div className="text-center text-gray-500 text-sm py-2">
                          Coin sabablari topilmadi
                        </div>
                      ) : (
                        <Select
                          value={selectedCoinReasonId?.toString() || ""}
                          onValueChange={(value) =>
                            setSelectedCoinReasonId(value ? parseInt(value) : null)
                          }>
                          <SelectTrigger className="w-full h-[44px]">
                            <SelectValue placeholder="Coin sababini tanlang (ixtiyoriy)" />
                          </SelectTrigger>
                          <SelectContent className="z-[10000]">
                            <SelectItem value="0">Tanlamaslik</SelectItem>
                            {coinReasons.map((reason) => (
                              <SelectItem
                                key={reason.id}
                                value={reason.id.toString()}>
                                {reason.reason_uz ||
                                  reason.reason_ru ||
                                  reason.reason_en ||
                                  "-"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    {/* Checkbox */}
                    <label className="flex items-center gap-2 mb-6 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoDeduct}
                        onChange={(e) => {
                          const isChecked = e.target.checked;
                          setAutoDeduct(isChecked);
                          if (isChecked && paymentDetails?.debt) {
                            const formattedDebt = paymentDetails.debt
                              .toString()
                              .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
                            setAmount(formattedDebt);
                          } else if (!isChecked) {
                            setAmount("");
                          }
                        }}
                        className="w-4 h-4 rounded border-[#D0D5DD] text-[#7F56D9] focus:ring-2 focus:ring-[#7F56D9]"
                      />
                      <span className="text-sm text-[#344054]">
                        To'lovdan ozod qilish
                      </span>
                    </label>

                    {/* Payment Method */}
                    <div className="mb-4 p-4 px-6 rounded-lg bg-[#F9FAFB]">
                      <h3 className="text-sm font-medium text-[#344054] mb-3">
                        To'lov usuli
                      </h3>
                      {isLoadingPaymentMethods ? (
                        <div className="text-center py-2">
                          <Loader2 className="w-5 h-5 text-[#667085] animate-spin inline mr-2" />
                          Yuklanmoqda...
                        </div>
                      ) : isPaymentMethodsError ? (
                        <div className="text-center py-2 text-red-500">
                          To'lov usullarini yuklashda xatolik
                        </div>
                      ) : paymentMethods.length === 0 ? (
                        <div className="text-center py-2 text-gray-500">
                          To'lov usullari topilmadi
                        </div>
                      ) : (
                        <div className="grid grid-cols-4 gap-3">
                          {paymentMethods.map((method) => (
                            <label
                              key={method.id}
                              className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="paymentMethod"
                                value={method.id}
                                checked={paymentMethodId === +method.id}
                                onChange={(e) =>
                                  setPaymentMethodId(parseInt(e.target.value))
                                }
                                className="appearance-none w-4 h-4 rounded-full border border-[#D0D5DD] checked:bg-[#7F56D9] checked:border-[#7F56D9] cursor-pointer"
                              />
                              <span className="text-sm text-[#344054]">
                                {getPaymentMethodLabel(method.name)}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Comment Textarea */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-[#344054] mb-2">
                        Izoh (ixtiyoriy)
                      </label>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Izoh qoldiring..."
                        rows={3}
                        className="w-full px-[14px] py-[10px] border border-[#D0D5DD] rounded-lg text-[14px] text-[#475467] leading-5 focus:outline-none focus:ring-2 focus:ring-[#7F56D9] placeholder:text-[#98A2B3] resize-none"
                      />
                    </div>

                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 bg-green-50 rounded-xl mb-6 border border-green-100">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                      <Check className="w-6 h-6 text-green-600" strokeWidth={3} />
                    </div>
                    <h3 className="text-lg font-medium text-green-800 mb-1">Bu oy uchun to'lash shart emas</h3>
                    <p className="text-sm text-green-600/80 text-center">
                      To'lov qilingan yoki narxi 0 so'm.
                    </p>
                  </div>
                )}

                {/* Payment Summary - Show if payment details exist */}
                {paymentDetails && (
                  <>
                    <div className="space-y-3 p-5 rounded-lg bg-[#F9FAFB] mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#667085]">
                          To'lash kerak bo'lgan summa
                        </span>
                        <span className="text-lg font-semibold text-[#101828]">
                          {formatCurrency(paymentDetails.toPay)} so'm
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#667085]">
                          To'langan summa
                        </span>
                        <span className="text-lg font-semibold text-[#039855]">
                          {formatCurrency(paymentDetails.paid)} so'm
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#667085]">
                          Qolgan qarzi
                        </span>
                        <span className="text-lg font-semibold text-[#D92D20]">
                          {formatCurrency(paymentDetails.debt)} so'm
                        </span>
                      </div>
                    </div>

                    {/* Payment History */}
                    {paymentDetails.payments &&
                      paymentDetails.payments.length > 0 && (
                        <div className="space-y-2 mb-6 p-5 rounded-lg bg-[#F9FAFB]">
                          <h3 className="text-sm font-medium text-[#344054] mb-3">
                            To'lov tarixi
                          </h3>
                          {paymentDetails.payments.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex justify-between items-center text-sm">
                              <div>
                                <span className="text-[#667085]">
                                  {formatDateTime(payment.date)}
                                </span>
                                <span className="ml-2 text-xs text-[#98A2B3]">
                                  (
                                  {getPaymentMethodLabel(
                                    payment.method?.name || ""
                                  )}
                                  )
                                </span>
                              </div>
                              <span
                                className={`font-medium ${payment.amount < 0
                                  ? "text-[#D92D20]"
                                  : "text-[#039855]"
                                  }`}>
                                {payment.amount < 0 ? "- " : "+ "}
                                {formatCurrency(Math.abs(payment.amount))} so'm
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                  </>
                )}
              </>
            )}
          </>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleClose}
            variant="outline"
            className="flex-1 border border-[#D0D5DD] rounded-lg px-4 py-2.5 text-sm font-semibold text-[#344054] h-[44px] hover:bg-gray-50"
            disabled={isSubtracting || isConfirming}>
            Bekor qilish
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              isSubtracting ||
              isConfirming ||
              !student ||
              !group ||
              !selectedMonth ||
              !amount ||
              !paymentMethodId ||
              paymentDetails?.debt === 0
            }
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-lg h-[44px] bg-[#7F56D9] hover:bg-[#6941C6] disabled:opacity-50 disabled:cursor-not-allowed">
            {isConfirming ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Yuklanmoqda...
              </>
            ) : (
              "Tasdiqlash"
            )}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
