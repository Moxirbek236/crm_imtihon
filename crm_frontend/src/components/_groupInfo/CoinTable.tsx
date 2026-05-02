import { useState, useEffect, useMemo, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BASE_URL_FILE } from "@/lib/constants";
import { useParams } from "react-router-dom";
import MinusCoinAttendance from "../coin_modals/MinusCoinAttendance";
import PlusCoinAttendance from "../coin_modals/PlusCoinAttendance";
import { useAuth } from "@/contexts/AuthContext";
import { useGetGroupStudentCoinsQuery, useCreateBulkCoinMutation } from "@/features/coin-category/coinApi";
import {
  useGetAttendanceDaysQuery,
  useGetGroupStudentsAttendanceQuery,
} from "@/features/attendance/attendanceApi";
import { CircleMinus, CirclePlus, X } from "lucide-react";
import { toast } from "sonner";
import BulkCoinModal from "@/components/coin_modals/BulkCoinModal";

const CoinTable = ({ currentDate, groupStudents }: { currentDate?: string; groupStudents: any[] }) => {
  const month = currentDate || new Date().toISOString().slice(0, 7);
  const { groupId } = useParams();
  const { branchId, role } = useAuth();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayColRef = useRef<HTMLTableCellElement>(null);

  const [plusModalOpen, setPlusModalOpen] = useState(false);
  const [minusModalOpen, setMinusModalOpen] = useState(false);
  const [isBulkCoinActive, setIsBulkCoinActive] = useState<{ active: boolean, type: "plus" | "minus" | null }>({ active: false, type: null });
  const [selectedBulkDate, setSelectedBulkDate] = useState<string | null>(null);

  const [createBulkCoin, { isLoading: isSubmitting }] = useCreateBulkCoinMutation();

  const {
    data: coinsData,
    isLoading: coinsLoading,
    error: coinsError,
    refetch,
  } = useGetGroupStudentCoinsQuery({
    groupId: Number(groupId),
    date: month,
    onlyActive: true,
  });

  // Fetch attendance days
  const { data: attendanceDaysResponse, isLoading: daysLoading } =
    useGetAttendanceDaysQuery(
      {
        groupId: Number(groupId),
        month: month,
      },
      {
        skip: !groupId,
      }
    );

  // Fetch students attendance to check which days have attendance recorded
  const { data: studentsAttendanceResponse, isLoading: attendanceLoading } =
    useGetGroupStudentsAttendanceQuery(
      {
        groupId: Number(groupId),
        month: month,
      },
      {
        skip: !groupId,
      }
    );

  // Get attendance days (dars bo'ladigan kunlar)
  const attendanceDays = useMemo(() => {
    return attendanceDaysResponse?.days || [];
  }, [attendanceDaysResponse]);

  // Create a map of dates with attendance records
  const attendanceDatesMap = useMemo(() => {
    const map = new Map<string, boolean>();
    const students = studentsAttendanceResponse?.data || [];

    students.forEach((student: any) => {
      student.attendance?.forEach((record: any) => {
        map.set(record.date, true);
      });
    });

    return map;
  }, [studentsAttendanceResponse]);

  // Get dates from attendance days
  const dates = useMemo(() => {
    const dayNamesShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const todayStr = new Date().toISOString().split("T")[0];
    const todayNum = new Date().getTime();
    return attendanceDays.map((day: any) => {
      const date = new Date(day.date);
      return {
        day: date.getDate(),
        dayName: dayNamesShort[date.getDay()],
        fullDate: day.date,
        hasAttendance: attendanceDatesMap.has(day.date),
        isToday: day.date === todayStr,
        isFuture: date.getTime() > todayNum,
      };
    });
  }, [attendanceDays, attendanceDatesMap]);

  const getCurrentDay = () => {
    const today = new Date();
    const currentMonth = today.toISOString().slice(0, 7);
    if (month === currentMonth && dates.length > 0) {
      const todayDate = today.getDate();
      const foundDate = dates.find((d) => d.day === todayDate);
      return foundDate ? foundDate.day : dates[0].day;
    }
    return dates[0]?.day || 1;
  };

  const [selectedDate, setSelectedDate] = useState(getCurrentDay());
  const [localCoins, setLocalCoins] = useState<
    Record<number, Record<string, number>>
  >({});

  // Modal states
  const [modalState, setModalState] = useState<{
    type: "plus" | "minus" | null;
    studentId: number | null;
    date: string | null;
  }>({ type: null, studentId: null, date: null });

  const handleOpenModal = (
    type: "plus" | "minus",
    studentId: number,
    date: string
  ) => {
    setModalState({ type, studentId, date });
  };

  const handleCloseModal = () => {
    setModalState({ type: null, studentId: null, date: null });
  };

  useEffect(() => {
    setSelectedDate(getCurrentDay());
  }, [month, dates.length]);

  // Bugungi kunga avtomatik scroll
  useEffect(() => {
    if (todayColRef.current && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const todayEl = todayColRef.current;
      const containerLeft = container.getBoundingClientRect().left;
      const todayLeft = todayEl.getBoundingClientRect().left;
      const scrollOffset = todayLeft - containerLeft - container.clientWidth / 2 + todayEl.clientWidth / 2;
      container.scrollBy({ left: scrollOffset, behavior: "smooth" });
    }
  }, [dates]);

  const getSelectedFullDate = () => {
    const selected = dates.find((d) => d.day === selectedDate);
    return selected?.fullDate || "";
  };

  const isDateHasAttendance = (day: number) => {
    const date = dates.find((d) => d.day === day);
    return date?.hasAttendance || false;
  };

  const students = useMemo(() => {
    // 1. Filter groupStudents (from Sidebar source)
    const filteredGroupStudents = groupStudents.filter((s: any) => {
      const primaryStatus = s.status?.toUpperCase();
      const studentStatus = s.studentStatus?.toUpperCase();

      // DELETE va INACTIVE talabalarni jadvaldan yashiramiz
      if (
        primaryStatus === "DELETE" ||
        studentStatus === "DELETE" ||
        primaryStatus === "INACTIVE" ||
        studentStatus === "INACTIVE"
      ) {
        return false;
      }

      // Faqat ACTIVE va FREEZ o'quvchilarni ko'rsatamiz
      return (
        primaryStatus === "ACTIVE" ||
        primaryStatus === "FREEZ" ||
        studentStatus === "ACTIVE" ||
        studentStatus === "FREEZ"
      );
    });

    // 2. Merge with Coins data if available
    if (!coinsData?.data) return filteredGroupStudents;

    return filteredGroupStudents.map(student => {
      const coinStudent = coinsData.data.find((s: any) => s.id === student.id);
      return {
        ...student,
        coins: coinStudent?.coins || [], // Merge coins array
        status: student.status, // Preserve status from groupStudents
        studentStatus: student.studentStatus // Preserve studentStatus from groupStudents
      };
    });

  }, [groupStudents, coinsData]);

  const todayFormatted = new Date().toISOString().slice(0, 10);

  const studentsWithAttendance = useMemo(() => {
    const attendanceStudents = studentsAttendanceResponse?.data || [];
    const checkDate = selectedBulkDate || todayFormatted;
    return students.map((student: any) => {
      const attendanceStudent = attendanceStudents.find(
        (s: any) => s.id === student.id
      );
      const todayAttendance = attendanceStudent?.attendance?.find(
        (a: any) => a.date === checkDate
      );
      return {
        ...student,
        studentId: student.id,
        isPresent: todayAttendance?.isPresent ?? false,
      };
    });
  }, [students, studentsAttendanceResponse, todayFormatted, selectedBulkDate]);

  const handleBulkCoinSubmit = async (
    data: { studentId: number; reasonId: number; count: number }[],
    type: "plus" | "minus"
  ) => {
    if (data.length === 0) {
      toast.error("Kamida bitta o'quvchi tanlang");
      return;
    }

    try {
      const givenDate = selectedBulkDate ? new Date(selectedBulkDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);

      const payload = {
        coinCategoryId: data[0].reasonId,
        receivedStudents: data.map((item) => ({
          id: item.studentId,
          count: Math.abs(item.count),
        })),
        groupId: Number(groupId),
        givenDate: givenDate,
        branchId: Number(branchId),
      };

      await createBulkCoin(payload).unwrap();

      toast.success(
        type === "plus"
          ? "Coinlar muvaffaqiyatli qo'shildi!"
          : "Coinlar muvaffaqiyatli ayirildi!"
      );
      refetch();
      setPlusModalOpen(false);
      setMinusModalOpen(false);
    } catch (error: any) {
      console.error("❌ API ERROR:", error);
      const message = error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
    }
  };

  const isStudentPresent = (studentId: number, date: string): boolean => {
    const attendanceStudents = studentsAttendanceResponse?.data || [];
    const attendanceStudent = attendanceStudents.find((s: any) => s.id === studentId);
    const record = attendanceStudent?.attendance?.find((a: any) => a.date === date);
    return record?.isPresent ?? false;
  };

  const getCoinValue = (studentId: number, day: number) => {
    const localValue = localCoins[studentId]?.[day.toString()];
    if (localValue !== undefined) return localValue;

    const student = students.find((s: any) => s.id === studentId);

    if (student?.coins && Array.isArray(student.coins)) {
      const dateObj = dates.find((d) => d.day === day);
      if (dateObj) {
        const dayData = student.coins.find((c: any) => {
          return c.date === dateObj.fullDate;
        });
        return dayData?.total || 0;
      }
    }

    return 0;
  };

  const isLoading = coinsLoading || daysLoading || attendanceLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Yuklanmoqda...</div>
      </div>
    );
  }

  if (coinsError) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-600">Xatolik yuz berdi</div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Talabalar topilmadi</div>
      </div>
    );
  }

  if (dates.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Bu oyda dars kunlari topilmadi</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full">
      {(role === "ADMIN" || role === "CREATOR") && (
        <div className="flex justify-end gap-3 mb-4">
          <Button
            onClick={() => {
              if (isBulkCoinActive.active && isBulkCoinActive.type === "minus") {
                setIsBulkCoinActive({ active: false, type: null });
              } else {
                setIsBulkCoinActive({ active: true, type: "minus" });
              }
            }}
            variant="outline"
            className={`gap-2 ${isBulkCoinActive.active && isBulkCoinActive.type === "minus" ? "bg-red-500 hover:bg-red-600 text-white border-red-500" : "border-red-300 text-red-600 hover:bg-red-50"}`}
          >
            {isBulkCoinActive.active && isBulkCoinActive.type === "minus" ? <X className="w-4 h-4" /> : <CircleMinus className="w-4 h-4" />}
            {isBulkCoinActive.active && isBulkCoinActive.type === "minus" ? "Bekor qilish" : "Tezkor coin ayirish"}
          </Button>
          <Button
            onClick={() => {
              if (isBulkCoinActive.active && isBulkCoinActive.type === "plus") {
                setIsBulkCoinActive({ active: false, type: null });
              } else {
                setIsBulkCoinActive({ active: true, type: "plus" });
              }
            }}
            className={`gap-2 ${isBulkCoinActive.active && isBulkCoinActive.type === "plus" ? "bg-red-500 hover:bg-red-600 border-red-500" : "bg-green-600 hover:bg-green-700"} text-white`}
          >
            {isBulkCoinActive.active && isBulkCoinActive.type === "plus" ? <X className="w-4 h-4" /> : <CirclePlus className="w-4 h-4" />}
            {isBulkCoinActive.active && isBulkCoinActive.type === "plus" ? "Bekor qilish" : "Tezkor coin qo'shish"}
          </Button>
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="overflow-x-auto w-full pb-4 custom-scrollbar" ref={scrollContainerRef}>
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-30">
              {isBulkCoinActive.active && (
                <tr className="bg-white border-b">
                  <th className="sticky left-0 bg-white z-40 border-r py-2" />
                  {dates.map((dateInfo) => {
                    const isFuture = dateInfo.isFuture;
                    return (
                      <th key={`bulk-${dateInfo.fullDate}`} className="px-2 py-2 text-center bg-white border-r border-gray-50 align-middle">
                        {!isFuture && dateInfo.hasAttendance && (
                          <div className="flex justify-center">
                            <Button
                              variant="ghost"
                              size="icon"
                              className={`h-9 w-9 rounded-full shadow-sm border ${isBulkCoinActive.type === "plus" ? "text-green-600 hover:text-green-700 hover:bg-green-50 border-green-100" : "text-red-500 hover:text-red-600 hover:bg-red-50 border-red-100"}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedBulkDate(dateInfo.fullDate);
                                if (isBulkCoinActive.type === "plus") {
                                  setPlusModalOpen(true);
                                } else {
                                  setMinusModalOpen(true);
                                }
                              }}
                              title={isBulkCoinActive.type === "plus" ? "Shu kun uchun coin qo'shish" : "Shu kun uchun coin ayirish"}
                            >
                              {isBulkCoinActive.type === "plus" ? <CirclePlus className="w-5 h-5" /> : <CircleMinus className="w-5 h-5" />}
                            </Button>
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              )}
              <tr className="bg-[#F9FAFB] border-b border-gray-100">
                <th className="font-semibold text-[#667085] w-48 max-w-[200px] border-r border-gray-100 sticky left-0 bg-[#F9FAFB] z-40 px-6 py-4 text-left text-xs uppercase tracking-wider">
                  Nomi
                </th>
                {dates.map((dateInfo) => (
                  <th
                    key={dateInfo.fullDate}
                    ref={dateInfo.isToday ? todayColRef : undefined}
                    className={`text-center transition-all cursor-pointer relative min-w-[70px] px-1 py-4 border-r border-gray-50/50 ${dateInfo.day === selectedDate ? "bg-white" : dateInfo.isToday ? "bg-[#F2FBF7]" : "bg-[#F9FAFB]"
                      }`}
                    onClick={() => setSelectedDate(dateInfo.day)}>
                    <div className="flex flex-col items-center gap-1.5 align-middle">
                      <span className={`text-[11px] font-medium tracking-wide ${dateInfo.day === selectedDate ? "text-[#2E90FA]" : "text-[#667085]"}`}>
                        {dateInfo.dayName}
                      </span>
                      <span className={`text-[16px] font-medium ${dateInfo.day === selectedDate ? "text-[#101828]" : "text-[#475467]"}`}>
                        {dateInfo.day}
                      </span>
                    </div>
                    {dateInfo.day === selectedDate && (
                      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#2E90FA] rounded-t-full" />
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((student: any) => {
                const isFrozen =
                  student.status?.toUpperCase() === "FREEZ" ||
                  student.studentStatus?.toUpperCase() === "FREEZ";

                return (
                  <tr
                    key={student.id}
                    className="border-b hover:bg-gray-50 transition-colors">
                    <td className="font-medium border-r sticky left-0 bg-white z-20 px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="flex-shrink-0">
                          {student.photo ? (
                            <AvatarImage
                              src={`${BASE_URL_FILE}/${student.photo}`}
                              alt={student.fullname}
                            />
                          ) : (
                            <AvatarFallback>
                              {student.fullname.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[#101828] font-medium truncate text-sm">
                            {student.fullname}
                          </span>
                          <span className="text-[11px] text-[#667085] capitalize">
                            {student.status.toLowerCase()}
                          </span>
                        </div>
                      </div>
                    </td>
                    {dates.map((dateInfo) => {
                      const coinValue = getCoinValue(student.id, dateInfo.day);
                      const hasAttendance = dateInfo.hasAttendance;
                      const isSelected = dateInfo.day === selectedDate;

                      return (
                        <td
                          key={dateInfo.fullDate}
                          className={`text-center px-1 py-1 h-full min-h-[64px] min-w-[70px] border-r border-gray-50 transition-colors ${dateInfo.isToday ? "bg-[#F2FBF7]" : ""
                            }`}>
                          <div className="flex items-center justify-center h-full w-full">
                            {isSelected && hasAttendance && !isFrozen && student.status?.toUpperCase() === "ACTIVE" && !dateInfo.isFuture ? (
                              <div className="flex items-center justify-center gap-2.5 animate-in fade-in duration-200">
                                <button
                                  onClick={() => handleOpenModal("minus", student.id, getSelectedFullDate())}
                                  className="text-[#F04438] hover:text-[#D92D20] transition-all active:scale-95 p-0.5"
                                  title="Kamaytirish">
                                  <CircleMinus className="w-[18px] h-[18px]" strokeWidth={1.5} />
                                </button>
                                <span className="text-sm font-bold min-w-[14px] text-[#101828]">
                                  {coinValue}
                                </span>
                                <button
                                  onClick={() => isStudentPresent(student.id, dateInfo.fullDate) && handleOpenModal("plus", student.id, getSelectedFullDate())}
                                  className={`transition-all active:scale-95 p-0.5 ${isStudentPresent(student.id, dateInfo.fullDate) ? "text-[#12B76A] hover:text-[#039855]" : "invisible"}`}
                                  title="Ko'paytirish">
                                  <CirclePlus className="w-[18px] h-[18px]" strokeWidth={1.5} />
                                </button>
                              </div>
                            ) : (
                              <span
                                className={`text-sm ${!hasAttendance
                                  ? "text-gray-100"
                                  : coinValue > 0
                                    ? "text-[#2E90FA] font-bold"
                                    : coinValue < 0
                                      ? "text-[#F04438] font-bold"
                                      : "text-[#D0D5DD]"
                                  }`}>
                                {hasAttendance ? coinValue : "-"}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalState.type === "plus" && modalState.studentId && (
        <PlusCoinAttendance
          id={modalState.studentId}
          type="student"
          groupId={groupId}
          onSuccess={refetch}
          date={modalState.date || ""}
          isOpen={true} // This prop needs to be supported by PlusCoinAttendance
          onClose={handleCloseModal} // This prop needs to be supported by PlusCoinAttendance
        />
      )}
      {modalState.type === "minus" && modalState.studentId && (
        <MinusCoinAttendance
          id={modalState.studentId}
          type="student"
          groupId={groupId}
          onSuccess={refetch}
          date={modalState.date || ""}
          isOpen={true} // This prop needs to be supported by MinusCoinAttendance
          onClose={handleCloseModal} // This prop needs to be supported by MinusCoinAttendance
        />
      )}

      {/* Bulk Coin Modals */}
      <BulkCoinModal
        open={plusModalOpen}
        onOpenChange={setPlusModalOpen}
        students={studentsWithAttendance}
        type="plus"
        onSubmit={(data) => handleBulkCoinSubmit(data, "plus")}
        isLoading={isSubmitting}
      />

      <BulkCoinModal
        open={minusModalOpen}
        onOpenChange={setMinusModalOpen}
        students={studentsWithAttendance}
        type="minus"
        onSubmit={(data) => handleBulkCoinSubmit(data, "minus")}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default CoinTable;
