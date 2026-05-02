import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  X,
  DollarSign,
  Loader2,
  Calendar,
  CreditCard,
  Wallet,
  Smartphone,
  Building,
  ArrowRightLeft,
  CheckCircle,
} from "lucide-react";
import { DatePicker } from "@/components/customUI/DatePicker";
import { toast } from "sonner";
import {
  useGetMonthsQuery,
  useGetPaymentsByMonthQuery,
  useCreatePaymentMutation,
  useGetPaymentMethodsQuery,
} from "@/features/payment/paymentApi";

// const {
//   useGetMonthsQuery,
//   useGetPaymentsByMonthQuery,
//   useCreatePaymentMutation,
//   useGetPaymentMethodsQuery,
// };

interface SingleStudentAddPaymentProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  refetch: () => void;
  studentId: number;
  groupId: number;
  branchId: number;
  studentName?: string;
  groupName?: string;
  monthData: {
    monthId: number;
    monthName: {
      uz: string;
      ru: string;
      en: string;
    };
    mustPaymentMoney: number;
    paidMoney: number;
    debtMoney: number;
    status: string;
    payments: Array<{
      id: number;
      amount: number;
      paymentDate: string;
      createdAt: string;
      description: string;
      user: {
        name: string;
        photo: string;
      };
    }>;
  };
}

interface Month {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  status: string;
  tulashKerakBolganSumma?: number;
  tolanganSumma?: number;
  qoldiqSumma?: number;
  qarzSumma?: number;
  status_type?: string;
}

interface PaymentMethod {
  id: number;
  name: string;
  status: string;
}

export default function SingleStudentAddPayment({
  open,
  onClose,
  studentId,
  groupId,
  branchId,
  monthData,
  studentName,
  groupName,
  refetch,
}: SingleStudentAddPaymentProps) {
  const [amount, setAmount] = useState<string>("");
  const [paymentMethodId, setPaymentMethodId] = useState<number | null>(null);
  const [paymentDate, setPaymentDate] = useState<Date>(new Date());
  const [paymentTime, setPaymentTime] = useState({ hour: "12", minute: "00" });
  const [description, setDescription] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Fetch student months
  //   const {
  //     data: monthsData,
  //     isLoading: isLoadingMonths,
  //     isError: isMonthsError,
  //     refetch: refetchMonths,
  //   } = useGetMonthsQuery();

  // Fetch payment methods
  const {
    data: paymentMethodsData,
    isLoading: isLoadingPaymentMethods,
    isError: isPaymentMethodsError,
  } = useGetPaymentMethodsQuery({ branchId });

  // Add payment mutation
  const [addPayment, { isLoading: isAddingPayment }] =
    useCreatePaymentMutation();

  // Format currency
  const formatCurrency = (value: number | string): string => {
    const num =
      typeof value === "string"
        ? parseInt(value.replace(/\D/g, "")) || 0
        : value;
    return new Intl.NumberFormat("uz-UZ").format(num) + " so'm";
  };

  // Handle amount input change
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.startsWith("0")) value = value.replace(/^0+/, "");
    const formatted = value.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    setAmount(formatted);
  };
  //   // Handle month selection
  //   const handleMonthSelect = (monthId: string) => {
  //     const month = (monthData?.data || []).find(
  //       (m: Month) => m.id.toString() === monthId
  //     );

  //     // Auto-fill amount with remaining debt if available
  //     if (month?.qarzSumma && month?.qarzSumma > 0) {
  //       setAmount(
  //         month?.qarzSumma.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")
  //       );
  //     } else if (month?.qoldiqSumma && month?.qoldiqSumma > 0) {
  //       setAmount(
  //         month?.qoldiqSumma.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")
  //       );
  //     }
  //   };

  // Handle time change
  const handleTimeChange = (type: "hour" | "minute", value: string) => {
    setPaymentTime((prev) => ({ ...prev, [type]: value }));
  };

  // Get payment method icon
  const getPaymentMethodIcon = (methodName: string) => {
    const lowerName = methodName.toLowerCase();

    if (lowerName.includes("naxt") || lowerName.includes("cash")) {
      return <Wallet className="h-4 w-4" />;
    } else if (
      lowerName.includes("karta") ||
      lowerName.includes("card") ||
      lowerName.includes("visa")
    ) {
      return <CreditCard className="h-4 w-4" />;
    } else if (
      lowerName.includes("payme") ||
      lowerName.includes("click") ||
      lowerName.includes("uzum")
    ) {
      return <Smartphone className="h-4 w-4" />;
    } else if (lowerName.includes("bank") || lowerName.includes("transfer")) {
      return <Building className="h-4 w-4" />;
    } else {
      return <DollarSign className="h-4 w-4" />;
    }
  };

  // Get payment method label
  const getPaymentMethodLabel = (methodName: string): string => {
    const methodMap: Record<string, string> = {
      CASH: "Naxt",
      NAXT: "Naxt",
      PAYME: "Payme",
      UZUM: "Uzum",
      CLICK: "Click",
      CARD: "Karta",
      BANK: "Bank",
      TRANSFER: "O'tkazma",
      HUMO: "Humo",
      UZCARD: "Uzcard",
    };

    const upperName = methodName.toUpperCase();
    return methodMap[upperName] || methodName;
  };

  // Format date and time for API
  const formatDateTimeForAPI = (
    date: Date,
    time: { hour: string; minute: string }
  ): string => {
    const newDate = new Date(date);
    newDate.setHours(parseInt(time.hour));
    newDate.setMinutes(parseInt(time.minute));
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);
    return newDate.toISOString();
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Validation
    if (!amount || parseInt(amount.replace(/\s/g, "")) <= 0) {
      toast.error("Iltimos, to'g'ri summa kiriting");
      return;
    }

    if (!paymentMethodId) {
      toast.error("Iltimos, to'lov usulini tanlang");
      return;
    }

    setIsSubmitting(true);

    try {
      const numericAmount = parseInt(amount.replace(/\s/g, ""));

      const paymentData = {
        studentId: +studentId,
        groupId,
        branchId,
        amount: numericAmount,
        paymentDate: formatDateTimeForAPI(paymentDate, paymentTime),
        paymentTypeId: paymentMethodId,
        description: description.trim() || undefined,
        monthId: monthData.monthId,
      };

      await addPayment(paymentData).unwrap();

      toast.success("To'lov muvaffaqiyatli qo'shildi!", {
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
        position: "top-right",
      });
      refetch();
      // Reset form
      setAmount("");
      setDescription("");

      // Call success callback
      //   if (onSuccess) {
      //     onSuccess();
      //   }

      // Close modal
      onClose();
    } catch (error: any) {
      console.error("Payment creation error:", error);
      toast.error(
        error?.data?.message || "To'lov qo'shishda xatolik yuz berdi",
        {
          position: "top-right",
        }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset form when modal opens/closes
  useEffect(() => {
    if (open) {
      // Reset form state
      setAmount("");
      setDescription("");

      setPaymentDate(new Date());

      // Set current time
      const now = new Date();
      setPaymentTime({
        hour: String(now.getHours()).padStart(2, "0"),
        minute: String(now.getMinutes()).padStart(2, "0"),
      });

      // Refetch months data
      // refetchMonths();
    }
  }, [open]);

  // Set default payment method when methods are loaded
  useEffect(() => {
    if (paymentMethodsData?.data?.length && !paymentMethodId) {
      // Try to find CASH method first, otherwise use first available
      const cashMethod = paymentMethodsData.data.find(
        (method: PaymentMethod) =>
          method?.name.toUpperCase().includes("CASH") ||
          method?.name.toUpperCase().includes("NAXT")
      );

      if (true) {
        setPaymentMethodId(cashMethod?.id);
      } else if (paymentMethodsData.data[0]) {
        setPaymentMethodId(paymentMethodsData.data[0].id);
      }
    }
  }, [paymentMethodsData, paymentMethodId]);

  // // Process months data - filter only active months or months with debt
  // const months: Month[] = (monthData?.data || []).filter((month: Month) => {
  //   // Show all months, or filter by status if needed
  //   return (
  //     month?.status === "ACTIVE" || month?.qarzSumma > 0 || month?.qoldiqSumma > 0
  //   );
  // });

  // Process payment methods - filter only active methods
  const paymentMethods: PaymentMethod[] = (
    paymentMethodsData?.data || []
  ).filter((method: PaymentMethod) => method?.status === "ACTIVE");

  // Get month status badge
  const getMonthStatusBadge = (month: Month) => {
    if (month?.status_type === "paid") {
      return (
        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
          To'langan
        </span>
      );
    } else if (month?.status_type === "partial") {
      return (
        <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">
          Qisman
        </span>
      );
    } else {
      return (
        <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800">
          Qarzdor
        </span>
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold">
                  To'lov qo'shish
                </DialogTitle>
                <DialogDescription className="text-sm text-gray-500">
                  {studentName} - {groupName}
                </DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Student and Group Info */}
          <div className="p-3 rounded-lg bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {studentName}
                </p>
                <p className="text-xs text-gray-500">ID: {studentId}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{groupName}</p>
                <p className="text-xs text-gray-500">Guruh ID: {groupId}</p>
              </div>
            </div>
          </div>

          {/* Month Selection */}
          {/* <div className="space-y-2">
            <Label htmlFor="month">Oyni tanlang</Label>
            {isLoadingMonths ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
                <span className="ml-2 text-sm text-gray-500">
                  Oylar yuklanmoqda...
                </span>
              </div>
            ) : isMonthsError ? (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                Oylarni yuklashda xatolik yuz berdi
              </div>
            ) : months.length === 0 ? (
              <div className="p-3 rounded-lg bg-yellow-50 text-yellow-700 text-sm">
                To'lov qilinadigan oylar topilmadi
              </div>
            ) : (
              <Select
                value={selectedMonth?.id?.toString() || ""}
                onValueChange={handleMonthSelect}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Oyni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem
                      key={month?.id}
                      value={month?.id.toString()}
                      className="flex items-center justify-between">
                      <div className="flex items-center justify-between w-full">
                        <span>{month?.name_uz}</span>
                        <div className="flex items-center gap-2">
                          {month?.qarzSumma > 0 && (
                            <span className="text-xs text-red-600 font-medium">
                              {formatCurrency(month?.qarzSumma)}
                            </span>
                          )}
                          {getMonthStatusBadge(month)}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div> */}

          {/* Selected Month Info */}
          {monthData && (
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700">To'lash kerak:</span>
                  <span className="text-sm font-medium text-blue-900">
                    {formatCurrency(monthData.mustPaymentMoney || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700">To'langan:</span>
                  <span className="text-sm font-medium text-green-600">
                    {formatCurrency(monthData.paidMoney || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700">Qoldiq:</span>
                  <span className="text-sm font-medium text-red-600">
                    {formatCurrency(monthData.debtMoney || 0)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount">Summa</Label>
            <div className="relative">
              <Input
                id="amount"
                type="text"
                value={amount}
                onChange={handleAmountChange}
                placeholder="Masalan: 1 000 000"
                className="pl-12 text-lg"
                disabled={isSubmitting}
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <DollarSign className="h-5 w-5 text-gray-400" />
              </div>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                so'm
              </div>
            </div>
            {/* {monthData?.debtMoney > 0 && (
              <button
                type="button"
                onClick={() =>
                  setAmount(
                    monthData?.debtMoney
                      .toString()
                      .replace(/\B(?=(\d{3})+(?!\d))/g, " ")
                  )
                }
                className="text-xs text-blue-600 hover:text-blue-800 hover:underline">
                Qarz summasini ({formatCurrency(monthData?.debtMoney)})
                to'ldirish
              </button>
            )} */}
          </div>

          {/* Payment Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Sana</Label>
              <DatePicker
                value={paymentDate}
                onChange={(date) => date && setPaymentDate(date)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Vaqt</Label>
              <div className="flex gap-2">
                <Select
                  value={paymentTime.hour}
                  onValueChange={(value) => handleTimeChange("hour", value)}
                  disabled={isSubmitting}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, i) => (
                      <SelectItem key={i} value={String(i).padStart(2, "0")}>
                        {String(i).padStart(2, "0")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <span className="flex items-center text-gray-500">:</span>

                <Select
                  value={paymentTime.minute}
                  onValueChange={(value) => handleTimeChange("minute", value)}
                  disabled={isSubmitting}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 60 }, (_, i) => (
                      <SelectItem key={i} value={String(i).padStart(2, "0")}>
                        {String(i).padStart(2, "0")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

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
                    key={method?.id}
                    className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method?.id}
                      checked={paymentMethodId === method?.id}
                      onChange={(e) =>
                        setPaymentMethodId(parseInt(e.target.value))
                      }
                      className="appearance-none w-4 h-4 rounded-full border border-[#D0D5DD] checked:bg-[#7F56D9] checked:border-[#7F56D9] cursor-pointer"
                    />
                    <span className="text-sm text-[#344054]">
                      {getPaymentMethodLabel(method?.name)}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Izoh (ixtiyoriy)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="To'lov haqida qo'shimcha ma'lumot..."
              rows={3}
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
            disabled={isSubmitting}>
            Bekor qilish
          </Button>
          <Button
            onClick={handleSubmit}
            className="flex-1 bg-purple-600 hover:bg-purple-700"
            disabled={
              isSubmitting ||
              !amount ||
              !monthData ||
              !paymentMethodId ||
              parseInt(amount.replace(/\s/g, "")) <= 0
            }>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Jo'natilmoqda...
              </>
            ) : (
              "To'lov qo'shish"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
