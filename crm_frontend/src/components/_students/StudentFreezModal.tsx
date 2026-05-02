import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Calendar } from "lucide-react";
import { TbFreezeRow } from "react-icons/tb";
import { useFreezStudentMutation, useFreezSchoolStudentMutation } from "@/features/student/studentApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { uz } from "date-fns/locale";
import { useGetFreezReasonsByBranchQuery } from "@/features/reasons/reasonApi";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "react-router-dom";

export default function StudentFreezModal({
  studentId,
  studentName,
  open,
  setOpen,
  onSuccess,
  classId,
  groupId,
}: any) {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [startDate, setStartDate] = useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { branchId, user } = useAuth();
  const isSchoolMode = user?.status === "PRIVATE" && classId;

  const [freezStudent, { isLoading: isLoadingCenter }] = useFreezStudentMutation();
  const [freezSchoolStudent, { isLoading: isLoadingSchool }] = useFreezSchoolStudentMutation();

  const isLoading = isLoadingCenter || isLoadingSchool;

  const { data, isLoading: isFreezLoading } = useGetFreezReasonsByBranchQuery(
    branchId,
    {
      skip: !branchId,
    }
  );

  const freezData = data?.data || [];

  const handleClose = () => {
    setSelectedReason("");
    setStartDate(new Date());
    setEndDate(undefined);
    setErrorMessage(null);
    setOpen(false);
  };

  const handleFreez = async () => {
    if (!selectedReason || isNaN(Number(selectedReason))) {
      toast.error("Muzlatish sababi tanlanmagan!");
      return;
    }

    if (!startDate) {
      toast.error("Boshlanish sanasi tanlanmagan!");
      return;
    }

    if (!endDate) {
      toast.error("Tugash sanasi tanlanmagan!");
      return;
    }

    if (endDate < startDate) {
      toast.error("Tugash sanasi boshlanish sanasidan katta bo'lishi kerak!");
      return;
    }

    const payload = isSchoolMode
      ? {
        id: studentId,
        classId: Math.floor(Number(classId)),
        startDate: format(startDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
        endDate: format(endDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
        reasonId: Math.floor(Number(selectedReason)),
      }
      : {
        id: studentId,
        groupId: Math.floor(Number(groupId)),
        branchId: Math.floor(Number(branchId)),
        startDate: format(startDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
        endDate: format(endDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
        reasonId: Math.floor(Number(selectedReason)),
      };

    try {
      setErrorMessage(null);

      if (isSchoolMode) {
        await freezSchoolStudent(payload).unwrap();
      } else {
        await freezStudent(payload).unwrap();
      }

      onSuccess();
      toast.success("Talaba muvaffaqiyatli muzlatildi");
      handleClose();
    } catch (error) {
      console.error("Xato:", error);

      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";

      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed  inset-0 z-50 flex items-center justify-center">
          <div
            onClick={handleClose}
            className="absolute inset-0 bg-black opacity-40"
          />

          <div className="relative bg-white rounded-xl shadow-lg max-w-[480px] w-full p-6 z-50">
            {/* HEADER */}
            <div className="flex justify-between items-start mb-4">
              <div className="gap-3">
                <div className="w-12 h-12 mb-[20px] rounded-full bg-orange-100 flex items-center justify-center">
                  <TbFreezeRow size={24} className="text-orange-600" />
                </div>
                <div>
                  <h2 className="text-lg mb-[5px] font-semibold text-black">
                    Talabani muzlatish
                  </h2>
                  <p className="text-sm text-gray-500">
                    {studentName
                      ? `"${studentName}" ismli talabani muzlatmoqchimisiz?`
                      : "Bu talabani muzlatmoqchimisiz?"}
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="text-orange-400 hover:text-orange-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* SABAB */}
            <div className="mt-4">
              <label className="text-sm font-medium text-gray-600">
                Muzlatish sababi:
              </label>

              <Select
                onValueChange={(val) => setSelectedReason(val)}
                value={selectedReason}>
                <SelectTrigger className="w-full mt-1 border-orange-300 focus:ring-orange-500">
                  <SelectValue placeholder="Sababni tanlang" />
                </SelectTrigger>

                <SelectContent>
                  {freezData?.map((reason: any) => (
                    <SelectItem
                      key={reason.id}
                      value={String(reason.id)}
                      className="text-orange-600">
                      {reason.name_uz || reason.reason || reason.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* BOSHLANISH SANASI */}
            <div className="mt-4">
              <label className="text-sm font-medium text-gray-600">
                Boshlanish sanasi:
              </label>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full mt-1 justify-start text-left font-normal border-orange-300 hover:bg-orange-50">
                    <Calendar className="mr-2 h-4 w-4 text-orange-600" />
                    {startDate ? (
                      format(startDate, "dd.MM.yyyy", { locale: uz })
                    ) : (
                      <span className="text-gray-400">Sanani tanlang</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                    locale={uz}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* TUGASH SANASI */}
            <div className="mt-4">
              <label className="text-sm font-medium text-gray-600">
                Tugash sanasi:
              </label>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full mt-1 justify-start text-left font-normal border-orange-300 hover:bg-orange-50">
                    <Calendar className="mr-2 h-4 w-4 text-orange-600" />
                    {endDate ? (
                      format(endDate, "dd.MM.yyyy", { locale: uz })
                    ) : (
                      <span className="text-gray-400">Sanani tanlang</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    disabled={(date) => (startDate ? date < startDate : false)}
                    initialFocus
                    locale={uz}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{errorMessage}</p>
              </div>
            )}

            {/* BUTTONS */}
            <div className="flex justify-end gap-3 mt-6">
              <Button
                onClick={handleClose}
                variant="outline"
                disabled={isLoading}
                className="border-orange-400 text-orange-600 hover:bg-orange-50 w-auto min-w-[120px] px-6 h-[44px] rounded-[10px] font-semibold">
                Bekor qilish
              </Button>

              <Button
                onClick={handleFreez}
                disabled={
                  isLoading || !selectedReason || !startDate || !endDate
                }
                className="bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 w-auto min-w-[120px] px-6 h-[44px] rounded-[10px] font-semibold">
                {isLoading ? "Yuborilmoqda..." : "Muzlatish"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
