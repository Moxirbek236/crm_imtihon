import { useState, useEffect, useRef, useCallback } from "react";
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
  Plus,
  X,
  User,
  DollarSign,
  Minus,
  Loader2,
  Calendar,
  Check,
  ChevronsUpDown,
  Search,
} from "lucide-react";
import { DeleteLogo } from "@/assets";
import {
  useGetMonthsQuery,
  useGetPaymentsByMonthQuery,
  useCreatePaymentMutation,
  useGetPaymentMethodsQuery,
  useGetStudentsBySearchQuery,
  useGetStudentByIdQuery,
  useGetGroupsByStudentIdQuery,
  // ADDED: New query import
} from "@/features/payment/paymentApi"; // Updated import
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { DatePicker } from "@/components/customUI/DatePicker";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useGetRolePermissionsBeforePaymentQuery } from "@/features/coin-category/coinReasonApi";
import { useGetStudentPaymentMonthlyQuery } from "@/features/student/studentApi";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface PaymentAddModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface Student {
  id: number;
  fullname: string;
  phone: string;
  photo?: string;
  discount_percent?: number;
}

interface Group {
  id: number;
  name: string;
  price?: number;
  startDate?: string;
  endDate?: string;
  planType?: string;
  status?: string;
  groups?: any;
}

interface Month {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  status: string;
}
interface Adjustments {
  id: number;
  amount: number;
  paymentDate: string;
  description: string;
  user: {
    name: string;
    photo: string;
  };
}

interface Discount {
  type: "FIXED" | "PERCENT" | string;
  value: number;
  amount: number;
}

interface PaymentData {
  discount: Discount | null;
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
  user: {
    name: string;
  };
  description: string;
}

interface CoinReason {
  id: number;
  reason_uz: string;
  reason_ru: string;
  reason_en: string;
  status: string;
}

interface SearchStudent {
  id: number;
  fullname: string;
  photo: string | null;
  groups: Array<{ id: number; name: string }>;
}

// ADDED: Interface for groups API response
interface GroupsResponse {
  success: boolean;
  data: Group[];
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function PaymentAddModal({
  open,
  onClose,
  onSuccess,
}: PaymentAddModalProps) {
  const [show, setShow] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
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
  const [studentSearchOpen, setStudentSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [selectedCoinReasonId, setSelectedCoinReasonId] = useState<
    number | null
  >(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const { branchId } = useAuth();

  const {
    data: searchResults,
    isLoading: isLoadingSearch,
    isError: isSearchError,
    isFetching: isSearchFetching,
  } = useGetStudentsBySearchQuery(
    {
      branchId: Number(branchId),
      search: debouncedSearchQuery,
    },
    {
      skip: !branchId || debouncedSearchQuery.length < 4,
    },
  );

  const {
    data: fullStudentData,
    isLoading: isLoadingFullStudent,
    isFetching: isFetchingFullStudent,
  } = useGetStudentByIdQuery(
    {
      id: selectedStudent?.id || 0,
      branchId: Number(branchId),
    },
    {
      skip: !selectedStudent?.id || !branchId,
    },
  );

  // ADDED: Fetch groups by student ID
  const {
    data: studentGroupsData,
    isLoading: isLoadingGroups,
    isError: isGroupsError,
  } = useGetGroupsByStudentIdQuery(selectedStudent?.id || 0, {
    skip: !selectedStudent?.id, // Only fetch when student is selected
  });

  const { data: allMonthsPaymentData, isLoading: isLoadingAllMonthsPayment } =
    useGetStudentPaymentMonthlyQuery(
      {
        branchId: branchId || 0,
        studentId: selectedStudent?.id || 0,
        groupId: selectedGroup?.id || 0,
      },
      {
        skip: !branchId || !selectedStudent?.id || !selectedGroup?.id || !open,
      },
    );

  const {
    data: monthsData,
    isLoading: isLoadingMonths,
    isError: isMonthsError,
  } = useGetMonthsQuery(undefined, {
    skip: !open,
  });

  const {
    data: paymentMethodsData,
    isLoading: isLoadingPaymentMethods,
    isError: isPaymentMethodsError,
  } = useGetPaymentMethodsQuery(
    {
      branchId,
    },
    {
      skip: !branchId || !open,
    },
  );

  const {
    data: coinReasonsData,
    isLoading: isLoadingCoinReasons,
    isError: isCoinReasonsError,
  } = useGetRolePermissionsBeforePaymentQuery(branchId, {
    skip: !branchId || !open,
  });

  const {
    data: paymentData,
    isLoading: isLoadingPaymentData,
    isError: isPaymentDataError,
    refetch: refetchPaymentData,
  } = useGetPaymentsByMonthQuery(
    {
      branchId,
      studentId: selectedStudent?.id || 0,
      groupId: selectedGroup?.id || 0,
      monthId: selectedMonth?.id || 0,
      year: new Date().getFullYear(),
    },
    {
      skip: !selectedStudent || !selectedGroup || !selectedMonth,
    },
  );

  const [createPayment, { isLoading: isCreatingPayment }] =
    useCreatePaymentMutation();

  const searchStudents: SearchStudent[] = searchResults?.data || [];

  const months: Month[] =
    monthsData?.data?.filter((month: Month) => month.status === "ACTIVE") || [];

  const paymentMethods =
    paymentMethodsData?.data?.filter((method) => method.status === "ACTIVE") ||
    [];

  const coinReasons: CoinReason[] =
    coinReasonsData?.data?.filter(
      (reason: CoinReason) => reason.status === "ACTIVE",
    ) || [];

  const paymentDetails: PaymentData | null = paymentData || null;

  // Process groups data from API response
  const studentGroups: Group[] = studentGroupsData?.data?.groups || [];

  useEffect(() => {
    if (fullStudentData?.success && fullStudentData.data) {
      setSelectedStudent((prev: any) => {
        if (prev?.id === fullStudentData.data.id) {
          return {
            ...prev,
            phone: fullStudentData.data.phone || prev.phone,
            discount_percent:
              fullStudentData.data.discount_percent || prev.discount_percent,
          };
        }
        return prev;
      });
    }
  }, [fullStudentData]);

  const showDetails =
    selectedStudent && selectedGroup && selectedMonth && paymentDetails;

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
    setSelectedStudent(null);
    setSelectedGroup(null);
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
    setStudentSearchOpen(false);
    setSearchQuery("");
    setSelectedCoinReasonId(null);
  };

  const handleConfirm = async () => {
    if (
      !selectedStudent ||
      !selectedGroup ||
      !selectedMonth ||
      !amount ||
      !paymentMethodId
    ) {
      toast.error("Iltimos, barcha maydonlarni to'ldiring");
      return;
    }

    const numericAmount = parseInt(amount.replace(/,/g, ""));
    if (false) {
      toast.error("Iltimos, to'g'ri summa kiriting");
      return;
    }

    setIsConfirming(true);

    try {
      const paymentData = {
        branchId,
        studentId: selectedStudent.id,
        groupId: selectedGroup.id,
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
      if (onSuccess) onSuccess();
      handleClose();
    } catch (error: any) {
      console.error("Payment creation error:", error);
      toast.error(
        error?.data?.message || "To'lov qo'shishda xatolik yuz berdi",
      );
    } finally {
      setIsConfirming(false);
    }
  };

  const handleStudentSelect = (student: SearchStudent) => {
    const tempStudent: Student = {
      id: student.id,
      fullname: student.fullname,
      phone: "",
      photo: student.photo || undefined,
      discount_percent: undefined,
    };

    setSelectedStudent(tempStudent);
    setSelectedGroup(null);
    setSelectedMonth(null);
    setAmount("");
    setUserHasChangedAmount(false);
    setIsDeduction(false);
    setSearchQuery("");
    setStudentSearchOpen(false);
    setSelectedCoinReasonId(null);
  };

  const handleGroupSelect = (groupId: string) => {
    if (!studentGroups || studentGroups.length === 0) return;
    const group = studentGroups.find((g) => g.id.toString() === groupId);
    setSelectedGroup(group || null);
    setSelectedMonth(null);
    setAmount("");
    setUserHasChangedAmount(false);
    setIsDeduction(false);
    setSelectedCoinReasonId(null);
  };

  const handleMonthSelect = (month: Month) => {
    setSelectedMonth(month);
    setUserHasChangedAmount(false);
    setIsDeduction(false);
    setSelectedCoinReasonId(null);
  };

  const handleSubtractClick = async () => {
    if (
      !selectedStudent ||
      !selectedGroup ||
      !selectedMonth ||
      !amount ||
      !paymentMethodId
    ) {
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
        studentId: selectedStudent.id,
        groupId: selectedGroup.id,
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
      if (onSuccess) onSuccess();
      handleClose();
    } catch (error: any) {
      console.error("Payment creation error:", error);
      toast.error(error?.data?.message || "To'lov ayirishda xatolik yuz berdi");
    } finally {
      setIsSubtracting(false);
    }
  };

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
        8,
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

  useEffect(() => {
    if (open) {
      setTimeout(() => setShow(true), 10);
      if (studentSearchOpen && searchInputRef.current) {
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }
    } else {
      setShow(false);
    }
  }, [open, studentSearchOpen]);

  useEffect(() => {
    if (open) {
      const now = new Date();
      setPaymentTime({
        hour: String(now.getHours()).padStart(2, "0"),
        minute: String(now.getMinutes()).padStart(2, "0"),
      });
    }
  }, [open]);

  useEffect(() => {
    if (paymentMethods.length > 0 && !paymentMethodId) {
      setPaymentMethodId(paymentMethods[0].id);
    }
  }, [paymentMethods, paymentMethodId]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        handleClose();
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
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
  }, [open]);

  const getSearchStatusMessage = () => {
    if (isLoadingSearch || isSearchFetching) {
      return "Qidirilmoqda...";
    }
    if (isSearchError) {
      return "Qidiruvda xatolik yuz berdi";
    }
    if (debouncedSearchQuery.length < 4) {
      return "Iltimos, kamida 4 ta belgi kiriting";
    }
    if (searchStudents.length === 0) {
      return "Talabalar topilmadi";
    }
    return "Talabalar topilmadi";
  };

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        onClick={handleClose}
        className={`absolute inset-0 bg-[#0C111D] transition-opacity duration-300 ${
          show ? "opacity-40" : "opacity-0"
        }`}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-white rounded-xl shadow-lg max-w-[520px] w-full max-h-[90vh] overflow-y-auto p-6 transform transition-all duration-300 ${
          show
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 -translate-y-4"
        }`}
      >
        <img
          className="absolute top-[5px] left-[5px] w-[200px] opacity-10 pointer-events-none"
          src={DeleteLogo}
          alt="Logo"
        />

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
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 mb-4 w-full">
          <Popover open={studentSearchOpen} onOpenChange={setStudentSearchOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={studentSearchOpen}
                className="w-full justify-between h-[44px] text-sm font-normal text-[#344054] border-[#D0D5DD] bg-white hover:bg-white hover:border-[#7F56D9] focus:ring-2 focus:ring-[#7F56D9] focus:border-transparent"
                disabled={!branchId}
              >
                {selectedStudent ? (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {selectedStudent.fullname}
                    </span>
                    {selectedStudent.phone && (
                      <span className="text-xs text-[#667085]">
                        ({formatPhoneNumber(selectedStudent.phone)})
                        {selectedStudent.discount_percent
                          ? ` -${selectedStudent.discount_percent}% chegirma`
                          : ""}
                      </span>
                    )}
                  </div>
                ) : (
                  "Talaba qidirish..."
                )}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0 z-[10000]" align="start">
              <Command shouldFilter={false}>
                <CommandInput
                  ref={searchInputRef}
                  placeholder="Talaba ismi yoki familiyasini kiriting..."
                  className="h-10"
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                />
                <CommandList>
                  <CommandEmpty className="py-6 text-center">
                    {getSearchStatusMessage()}
                  </CommandEmpty>
                  <CommandGroup>
                    {searchStudents.map((student) => (
                      <CommandItem
                        key={student.id}
                        value={student.fullname}
                        onSelect={() => handleStudentSelect(student)}
                        className="cursor-pointer"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedStudent?.id === student.id
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {student.fullname}
                            </span>
                            {isFetchingFullStudent &&
                              selectedStudent?.id === student.id && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                          </div>
                          {student.groups && student.groups.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {student.groups.slice(0, 2).map((group) => (
                                <span
                                  key={group.id}
                                  className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full"
                                >
                                  {group.name}
                                </span>
                              ))}
                              {student.groups.length > 2 && (
                                <span className="text-xs text-gray-500">
                                  +{student.groups.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {/* UPDATED: Group selection using API call */}
          <div className="relative">
            <select
              value={selectedGroup?.id || ""}
              onChange={(e) => handleGroupSelect(e.target.value)}
              disabled={
                !selectedStudent ||
                isLoadingGroups ||
                !studentGroups ||
                studentGroups.length === 0
              }
              className="w-full h-[44px] px-4 pr-10 py-2.5 text-sm text-[#344054] border border-[#D0D5DD] rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-[#7F56D9] focus:border-transparent cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="0">Guruhni tanlang</option>
              {!selectedStudent ? (
                <option disabled>Avval talabani tanlang</option>
              ) : isLoadingGroups ? (
                <option disabled>Guruh ma'lumotlari yuklanmoqda...</option>
              ) : isGroupsError ? (
                <option disabled>Guruh ma'lumotlarini yuklashda xatolik</option>
              ) : !studentGroups || studentGroups.length === 0 ? (
                <option disabled>Bu talabaning guruhi yo'q</option>
              ) : (
                studentGroups?.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))
              )}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Plus className="w-5 h-5 text-[#667085] rotate-45" />
            </div>
          </div>
        </div>

        {selectedStudent && selectedGroup && (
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
                    className={`min-w-[100px] flex-1 h-[44px] rounded-[10px] border-2 text-sm font-medium transition-all flex items-center justify-center p-2 ${
                      selectedMonth?.id === month.id
                        ? "border-[#7F56D9] bg-[#F9F5FF] text-[#7F56D9]"
                        : "border-[#D0D5DD] bg-white text-[#344054]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {(() => {
                        const isSelected = selectedMonth?.id === month.id;
                        const monthPaymentInfo =
                          allMonthsPaymentData?.data?.months?.find(
                            (m: any) => m.monthId === month.id,
                          );
                        const futurePaidInfo = (
                          allMonthsPaymentData?.data as any
                        )?.futurePayments?.find(
                          (m: any) => m.monthId === month.id,
                        );
                        const isPaid =
                          (monthPaymentInfo &&
                            monthPaymentInfo.debtMoney === 0 &&
                            monthPaymentInfo.paidMoney > 0) ||
                          (futurePaidInfo && futurePaidInfo.amount > 0);
                        if (isSelected) {
                          return (
                            <div className="flex items-center justify-center w-5 h-5 border-2 border-[#7F56D9] rounded-[4px] bg-[#7F56D9]">
                              {paymentDetails && paymentDetails.debt === 0 ? (
                                <Check
                                  className="w-3 h-3 text-white"
                                  strokeWidth={3}
                                />
                              ) : (
                                <Plus className="w-3 h-3 text-white -rotate-45" />
                              )}
                            </div>
                          );
                        }

                        if (isPaid) {
                          return (
                            <div className="flex items-center justify-center w-5 h-5 border-2 border-[#32D583] rounded-[4px] bg-[#32D583]">
                              <Check
                                className="w-3 h-3 text-white"
                                strokeWidth={3}
                              />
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

        {selectedGroup && !selectedMonth && (
          <div className="mb-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1" className="border-none">
                <AccordionTrigger className="w-full h-[44px] px-4 py-2.5 text-sm text-[#344054] border border-[#D0D5DD] rounded-sm bg-white hover:no-underline hover:border-[#7F56D9] transition-all">
                  Qo'shimcha ma'lumot (Qarz o'zgarishlari)
                </AccordionTrigger>
                <AccordionContent className="p-0 mt-2 space-y-2">
                  {(() => {
                    const allAdjustments =
                      allMonthsPaymentData?.data?.months?.flatMap((m: any) =>
                        (m.adjustments || []).map((adj: any) => ({
                          ...adj,
                          monthName: m.monthName.uz,
                        })),
                      ) || [];

                    if (allAdjustments.length === 0) {
                      return (
                        <div className="p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-center text-sm text-gray-500 italic">
                          Hozircha qo'shimcha ma'lumotlar mavjud emas
                        </div>
                      );
                    }

                    return allAdjustments.map((item: any) => (
                      <div
                        key={item.id}
                        className="p-3 bg-white rounded-sm border border-[#EAECF0] shadow-xs"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-[12px] font-medium text-[#667085]">
                            {item.monthName} oyi uchun
                          </span>
                          <span
                            className={cn(
                              "text-sm font-semibold",
                              item.amount > 0
                                ? "text-[#D92D20]"
                                : "text-[#039855]",
                            )}
                          >
                            {item.amount > 0 ? "+" : ""}{" "}
                            {formatCurrency(item.amount)} so'm
                          </span>
                        </div>
                        <p className="text-sm text-[#344054] mb-2">
                          {item.description}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-[#98A2B3]">
                          <span className="flex items-center gap-1">
                            <User size={12} /> {item.user.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />{" "}
                            {formatDateTime(item.paymentDate)}
                          </span>
                        </div>
                      </div>
                    ));
                  })()}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        )}

        {selectedGroup && selectedGroup.price && (
          <div className="mb-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-blue-800">
                Guruh narxi:
              </span>
              <span className="text-lg font-bold text-blue-900">
                {formatCurrency(selectedGroup.price)} so'm
              </span>
            </div>
            {selectedStudent?.discount_percent && (
              <div className="mt-2 text-sm text-blue-700">
                Talaba {selectedStudent.discount_percent}% chegirmaga ega
              </div>
            )}
          </div>
        )}

        {selectedMonth && (
          <>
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
                    <div className="grid gap-1 grid-cols-7 mb-2">
                      {/* <button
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
                      </button> */}

                      <div className="flex col-span-7  gap-0.5">
                        <input
                          type="text"
                          value={amount}
                          onChange={handleAmountChange}
                          inputMode="numeric"
                          disabled={autoDeduct}
                          className="flex-1 h-[44px] px-[14px] py-[10px] border border-[#D0D5DD] rounded-l-[8px] rounded-r-none text-[16px] text-[#475467] font-[400] leading-6 focus:outline-none focus:ring-2 focus:ring-[#7F56D9] placeholder:text-[#98A2B3] disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50"
                          placeholder={formatCurrency(paymentDetails?.debt)}
                        />
                        <div className="flex items-center px-[12px] py-[10px] h-[44px] border border-l-0 border-[#D0D5DD] rounded-r-[8px] rounded-l-none text-[12px] text-[#475467] font-[400] leading-6 bg-white ">
                          so'm
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-medium text-[#344054] mb-2">
                        To'lov sanasi va vaqti
                      </label>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <DatePicker
                            value={paymentDate}
                            onChange={(date) => date && setPaymentDate(date)}
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <Select
                            value={paymentTime.hour}
                            onValueChange={(value) =>
                              setPaymentTime((prev) => ({
                                ...prev,
                                hour: value,
                              }))
                            }
                          >
                            <SelectTrigger className="w-20 h-[44px]">
                              <SelectValue placeholder="Soat" />
                            </SelectTrigger>
                            <SelectContent className="z-[10000]">
                              {Array.from({ length: 24 }, (_, i) => (
                                <SelectItem
                                  key={i}
                                  value={String(i).padStart(2, "0")}
                                >
                                  {String(i).padStart(2, "0")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="text-gray-500">:</span>
                          <Select
                            value={paymentTime.minute}
                            onValueChange={(value) =>
                              setPaymentTime((prev) => ({
                                ...prev,
                                minute: value,
                              }))
                            }
                          >
                            <SelectTrigger className="w-20 h-[44px]">
                              <SelectValue placeholder="Daqiqa" />
                            </SelectTrigger>
                            <SelectContent className="z-[10000]">
                              {Array.from({ length: 60 }, (_, i) => (
                                <SelectItem
                                  key={i}
                                  value={String(i).padStart(2, "0")}
                                >
                                  {String(i).padStart(2, "0")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-medium text-[#344054] mb-2">
                        Coin ham qo'shmoqchi bo'lsangiz sabab ham tanlang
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
                            setSelectedCoinReasonId(
                              value ? parseInt(value) : null,
                            )
                          }
                        >
                          <SelectTrigger className="w-full h-[44px]">
                            <SelectValue placeholder="Coin sababini tanlang (ixtiyoriy)" />
                          </SelectTrigger>
                          <SelectContent className="z-[10000]">
                            <SelectItem value="0">Tanlamaslik</SelectItem>
                            {coinReasons.map((reason) => (
                              <SelectItem
                                key={reason.id}
                                value={reason.id.toString()}
                              >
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
                              className="flex items-center gap-2 cursor-pointer"
                            >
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
                  <div className="flex flex-col items-center justify-center p-2 bg-green-50 rounded-xl mb-6 border border-green-100">
                    <div className="w-12  bg-green-100 rounded-full flex items-center justify-center "></div>
                    <h3 className="text-lg font-medium text-green-800 mb-1">
                      Bu oy uchun to'lash shart emas
                    </h3>
                    <p className="text-sm text-green-600/80 text-center">
                      To'lov qilingan yoki narxi 0 so'm.
                    </p>
                  </div>
                )}

                {paymentDetails && (
                  <>
                    <div className="space-y-3 p-5 rounded-lg bg-[#F9FAFB] mb-4">
                      {/* Asl narx (toPay + chegirma miqdori) */}
                      {paymentDetails.discount &&
                        paymentDetails.discount.amount > 0 && (
                          <>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-[#667085]">
                                Asl narx
                              </span>
                              <span className="text-sm font-medium text-[#344054]">
                                {formatCurrency(
                                  paymentDetails.toPay +
                                    paymentDetails.discount.amount,
                                )}{" "}
                                so'm
                              </span>
                            </div>

                            <div className="flex justify-between items-center">
                              <span className="text-sm text-[#667085]">
                                Chegirma
                                {paymentDetails.discount.type === "PERCENT"
                                  ? ` (${paymentDetails.discount.value}%)`
                                  : ""}
                              </span>
                              <span className="text-sm font-semibold text-[#039855]">
                                -{" "}
                                {formatCurrency(paymentDetails.discount.amount)}{" "}
                                so'm
                              </span>
                            </div>

                            <div className="border-t border-[#EAECF0]" />
                          </>
                        )}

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

                    {paymentDetails.payments &&
                      paymentDetails.payments.length > 0 && (
                        <div className="space-y-2 mb-6 p-5 rounded-lg bg-[#F9FAFB]">
                          <h3 className="text-sm font-medium text-[#344054] mb-3">
                            To'lov tarixi
                          </h3>
                          {paymentDetails.payments.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex justify-between items-start text-sm"
                            >
                              <div>
                                <span className="font-medium">
                                  {payment.user?.name}
                                </span>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <span className="text-[#667085]">
                                    {formatDateTime(payment.date)}
                                  </span>
                                  <span className="text-xs text-[#98A2B3]">
                                    (
                                    {getPaymentMethodLabel(
                                      payment.method?.name || "",
                                    )}
                                    )
                                  </span>
                                </div>
                                {payment.description ? (
                                  <div className="text-xs text-[#667085] mt-0.5">
                                    {payment.description}
                                  </div>
                                ) : (
                                  <div className="text-xs text-[#98A2B3] mt-0.5 italic">
                                    Izoh yo'q
                                  </div>
                                )}
                              </div>
                              <span
                                className={`font-medium shrink-0 ml-4 ${
                                  payment.amount < 0
                                    ? "text-[#D92D20]"
                                    : "text-[#039855]"
                                }`}
                              >
                                {payment.amount < 0 ? "− " : "+ "}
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

        <div className="flex gap-3">
          <Button
            onClick={handleClose}
            variant="outline"
            className="flex-1 border border-[#D0D5DD] rounded-lg px-4 py-2.5 text-sm font-semibold text-[#344054] h-[44px] hover:bg-gray-50"
            disabled={isSubtracting || isConfirming}
          >
            Bekor qilish
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              isSubtracting ||
              isConfirming ||
              !selectedStudent ||
              !selectedGroup ||
              !selectedMonth ||
              !amount ||
              !paymentMethodId ||
              paymentDetails?.debt === 0
            }
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-lg h-[44px] bg-[#7F56D9] hover:bg-[#6941C6] disabled:opacity-50 disabled:cursor-not-allowed"
          >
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
    document.body,
  );
}
