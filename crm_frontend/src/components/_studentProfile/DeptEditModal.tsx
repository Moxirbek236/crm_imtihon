import { useState } from "react";
import { X, Percent, DollarSign, ChevronDown } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { format } from "date-fns";
import { useCreateDiscountMutation } from "@/features/student/studentApi";
import { DatePicker } from "../customUI/DatePicker";
import { toast } from "sonner";

interface DiscountModalProps {
  onClose: () => void;
  studentId: number;
  groupId?: number; // Optional if groups are provided
  branchId: number;
  studentName: string;
  groupName?: string;
  groups?: Array<{
    id: number;
    name: string;
    course: {
      name: string;
    };
    status: string;
  }>; // Added groups prop for selection
  monthData?: {
    monthId: number;
    monthName: { uz: string; ru: string; en: string };
    year: number;
    mustPaymentMoney: number;
    originalPrice: number;
  };
  refetch: () => void;
}

type DiscountType = "FIXED" | "PERCENT";

export default function DiscountModal({
  onClose,
  studentId,
  groupId: initialGroupId,
  branchId,
  studentName,
  groupName: initialGroupName,
  groups = [],
  monthData,
  refetch,
}: DiscountModalProps) {
  const [show, setShow] = useState(true);
  const [type, setType] = useState<DiscountType>("FIXED");
  const [value, setValue] = useState<string>("");
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(() => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return date;
  });
  const [reason, setReason] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(
    initialGroupId || null
  );
  const [isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);

  const [createDiscount, { isLoading }] = useCreateDiscountMutation();

  const handleClose = () => {
    setShow(false);
    setTimeout(() => onClose(), 300);
  };

  const formatDateForAPI = (date: Date): string => {
    return format(date, "yyyy-MM-dd");
  };

  const selectedGroup = groups.find((g) => g.id === selectedGroupId);
  const displayGroupName = selectedGroup
    ? `${selectedGroup.name} (${selectedGroup.course.name})`
    : initialGroupName || "Guruhni tanlang";

  const handleSubmit = async () => {
    // Validate inputs
    if (!selectedGroupId) {
      toast.error("Guruhni tanlang");
      return;
    }

    if (!value.trim()) {
      toast.error("Qiymatni kiriting");
      return;
    }

    if (!reason.trim()) {
      toast.error("Sababni kiriting");
      return;
    }

    if (startDate > endDate) {
      toast.error("Boshlanish sanasi tugash sanasidan oldin bo'lishi kerak");
      return;
    }

    const numericValue = parseFloat(value);
    if (isNaN(numericValue)) {
      toast.error("Noto'g'ri qiymat formati");
      return;
    }

    if (type === "PERCENT" && (numericValue < 0 || numericValue > 100)) {
      toast.error("Foiz 0 dan 100 gacha bo'lishi kerak");
      return;
    }

    setIsSubmitting(true);

    try {
      const requestBody = {
        studentId: +studentId,
        groupId: selectedGroupId,
        type,
        value: numericValue,
        startDate: formatDateForAPI(startDate),
        endDate: formatDateForAPI(endDate),
        reason,
      };

      await createDiscount({
        branchId,
        body: requestBody,
      }).unwrap();

      toast.success("Chegirma muvaffaqiyatli qo'shildi");
      refetch();
      handleClose();
    } catch (error: any) {
      console.error("Chegirma qo'shishda xatolik:", error);
      toast.error(
        error?.data?.message || "Chegirma qo'shishda xatolik yuz berdi"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate maximum value for FIXED type based on original price
  const maxFixedValue = monthData?.originalPrice || 0;
  const currentMonthInfo = monthData
    ? `${monthData.monthName.uz}, ${monthData.year}`
    : "";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        onClick={handleClose}
        className={`absolute inset-0 bg-[#0C111D] transition-opacity duration-300 ${
          show ? "opacity-40" : "opacity-0"
        }`}
      />

      <div
        className={`relative bg-white rounded-xl shadow-lg max-w-[500px] w-full max-h-[90vh] overflow-y-auto p-6 transform transition-all duration-300 ${
          show
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 -translate-y-4"
        }`}>
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 p-3 rounded-full border border-[#EAECF0] shadow-sm">
              <Percent size={24} color="#344054" />
            </div>
            <div>
              <h2 className="text-lg text-[#101828] font-semibold">
                Chegirma qo'shish
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {studentName}
                {selectedGroup && ` - ${selectedGroup.name}`}
                {currentMonthInfo && ` (${currentMonthInfo})`}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Group Selection Dropdown */}
        {groups.length > 0 && !initialGroupId && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Guruh
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsGroupDropdownOpen(!isGroupDropdownOpen)}
                className="w-full flex items-center justify-between px-4 py-3 border border-[#D0D5DD] rounded-lg bg-white text-left hover:bg-gray-50 transition-colors">
                <span
                  className={
                    selectedGroupId ? "text-gray-800" : "text-gray-500"
                  }>
                  {displayGroupName}
                </span>
                <ChevronDown
                  size={20}
                  className={`text-gray-400 transition-transform ${
                    isGroupDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isGroupDropdownOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {groups.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        setIsGroupDropdownOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                        selectedGroupId === group.id
                          ? "bg-purple-50 text-purple-700"
                          : ""
                      }`}>
                      <div className="font-medium">{group.name}</div>
                      <div className="text-sm text-gray-500">
                        {group.course.name} • {group.status}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Discount Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chegirma turi
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType("FIXED")}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-colors ${
                type === "FIXED"
                  ? "border-purple-600 bg-purple-50 text-purple-700"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}>
              <DollarSign size={16} />
              So'm bilan
            </button>
            <button
              type="button"
              onClick={() => setType("PERCENT")}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-colors ${
                type === "PERCENT"
                  ? "border-purple-600 bg-purple-50 text-purple-700"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}>
              <Percent size={16} />
              Foiz bilan
            </button>
          </div>
        </div>

        {/* Value Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {type === "FIXED" ? "Chegirma summasi" : "Chegirma foizi"}
          </label>
          <div className="flex items-center border border-[#D0D5DD] rounded-lg overflow-hidden">
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="flex-1 px-4 py-3 outline-none text-gray-800"
              placeholder={
                type === "FIXED" ? "Summani kiriting" : "0-100 oralig'ida"
              }
              min={0}
              max={type === "PERCENT" ? 100 : undefined}
              step={type === "PERCENT" ? 1 : 1000}
            />
            <span className="px-4 text-gray-500 border-l border-gray-200 text-sm font-medium">
              {type === "FIXED" ? "so'm" : "%"}
            </span>
          </div>
          {type === "FIXED" && maxFixedValue > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              Maksimum chegirma: {maxFixedValue.toLocaleString()} so'm
            </p>
          )}
        </div>

        {/* Date Range Picker */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Boshlanish sanasi
            </label>
            <DatePicker
              value={startDate}
              onChange={(date?: Date) => date && setStartDate(date)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tugash sanasi
            </label>
            <DatePicker
              value={endDate}
              onChange={(date?: Date) => date && setEndDate(date)}
            />
          </div>
        </div>

        {/* Reason Textarea */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sabab
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-4 py-3 border border-[#D0D5DD] rounded-lg outline-none resize-none"
            rows={4}
            placeholder="Chegirma berish sababini kiriting..."
            maxLength={500}
          />
          <p className="text-xs text-gray-500 mt-2">
            {reason.length}/500 belgi
          </p>
        </div>

        {/* Summary Info */}
        {value && !isNaN(parseFloat(value)) && monthData && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Chegirma hisobi:
            </h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Asl narx:</span>
                <span className="font-medium">
                  {monthData.originalPrice.toLocaleString()} so'm
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">
                  Chegirma ({type === "FIXED" ? "so'm" : `${value}%`}):
                </span>
                <span className="font-medium text-green-600">
                  {type === "FIXED"
                    ? `${parseFloat(value).toLocaleString()} so'm`
                    : `${(
                        (monthData.originalPrice * parseFloat(value)) /
                        100
                      ).toLocaleString()} so'm`}
                </span>
              </div>
              <div className="flex justify-between border-t pt-1 mt-1">
                <span className="text-gray-800 font-medium">Yakuniy narx:</span>
                <span className="font-bold text-gray-900">
                  {type === "FIXED"
                    ? `${(
                        monthData.originalPrice - parseFloat(value)
                      ).toLocaleString()} so'm`
                    : `${(
                        monthData.originalPrice *
                        (1 - parseFloat(value) / 100)
                      ).toLocaleString()} so'm`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex-1 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed">
            Bekor qilish
          </button>
          <button
            onClick={handleSubmit}
            disabled={
              isSubmitting ||
              !value.trim() ||
              !reason.trim() ||
              !selectedGroupId
            }
            className="flex-1 py-3 rounded-lg bg-[#7F56D9] text-white font-medium hover:bg-[#6E46C9] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center">
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Saqlanmoqda...
              </>
            ) : (
              "Saqlash"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
