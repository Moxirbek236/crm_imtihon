import { useState, useMemo, memo, useCallback, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useGetAttendanceDaysQuery, useGetGroupStudentsAttendanceQuery } from "@/features/attendance/attendanceApi";
import { useCreateBulkCoinMutation, useGetGroupStudentCoinsQuery } from "@/features/coin-category/coinApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { useParams } from "react-router-dom";
import MinusCoinAttendance from "@/components/coin_modals/MinusCoinAttendance";
import PlusCoinAttendance from "@/components/coin_modals/PlusCoinAttendance";
import { useAuth } from "@/contexts/AuthContext";
import { CirclePlus, CircleMinus, RefreshCw, Flame, Snowflake, Pause } from "lucide-react";

// Status render (coin table uchun)
const renderStatus = (status?: string, t?: any) => {
  const s = status?.toUpperCase();
  switch (s) {
    case "ACTIVE":
      return (
        <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border border-green-400 text-green-600 bg-white text-[10px] font-medium w-fit">
          <Flame size={9} className="fill-green-600" /> {t?.("CenterTeacher_Dashboard_Faol") || "Faol"}
        </span>
      );
    case "FROZEN":
    case "FREEZ":
      return (
        <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border border-blue-400 text-blue-600 bg-white text-[10px] font-medium w-fit">
          <Snowflake size={9} className="fill-blue-600" /> {t?.("CenterTeacher_Dashboard_Muzlatilgan") || "Muzlatilgan"}
        </span>
      );
    case "INACTIVE":
      return (
        <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border border-yellow-400 text-yellow-600 bg-white text-[10px] font-medium w-fit">
          <Pause size={9} className="fill-yellow-600" /> {t?.("CenterTeacher_Dashboard_Nofaol") || "Nofaol"}
        </span>
      );
    default:
      return null;
  }
};
import { toast } from "sonner";
import BulkCoinModal from "@/components/coin_modals/BulkCoinModal";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

// Skeleton loader komponenti
const CoinTableSkeleton = memo(() => (
  <div className="bg-white rounded-lg shadow-sm border p-4">
    <div className="flex justify-end gap-3 mb-4">
      <Skeleton className="h-9 w-28" />
      <Skeleton className="h-9 w-28" />
    </div>
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-4 w-32" />
          <div className="flex-1 flex gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((j) => (
              <Skeleton key={j} className="h-8 w-12" />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
));


const TeacherCoinTable = memo(({ currentDate, groupStudents }: { currentDate?: string; groupStudents: any[] }) => {
  const { t, i18n } = useTranslation();
  const month = currentDate;
  const { groupId } = useParams();
  const { branchId } = useAuth();
  const initialLoad = useRef(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal states
  const [plusModalOpen, setPlusModalOpen] = useState(false);
  const [minusModalOpen, setMinusModalOpen] = useState(false);

  // Bulk coin mutation
  const [createBulkCoin, { isLoading: isSubmitting }] = useCreateBulkCoinMutation();

  // Get attendance days (only days when group has classes)
  const {
    data: attendanceDaysResponse,
    isLoading: daysLoading,
    isError: daysError,
    refetch: refetchDays,
  } = useGetAttendanceDaysQuery(
    {
      groupId: Number(groupId),
      month: currentDate,
    },
    {
      skip: !groupId || !currentDate,
    }
  );

  const {
    data: coinsData,
    isLoading: coinsLoading,
    error: coinsError,
    refetch: refetchCoins,
  } = useGetGroupStudentCoinsQuery(
    {
      groupId: Number(groupId),
      date: month || "",
    },
    {
      skip: !groupId || !month,
    }
  );

  // Davomat ma'lumotlarini olish (Plus coin uchun faqat kelganlarga berish)
  const { data: attendanceData, refetch: refetchAttendance } = useGetGroupStudentsAttendanceQuery(
    { groupId: Number(groupId), month: currentDate },
    { skip: !groupId || !currentDate }
  );

  // Use attendance days instead of all days in month
  const attendanceDays = attendanceDaysResponse?.days || [];

  // Get today's date for comparison
  const today = new Date();
  const todayFormatted = today.toISOString().slice(0, 10); // YYYY-MM-DD
  const todayMonth = today.toISOString().slice(0, 7);
  const isCurrentMonth = month === todayMonth;

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Initialize with today's date if available in attendanceDays
  const initialSelectedDate =
    attendanceDays.find((day) => day.date === todayFormatted)?.date ||
    (attendanceDays.length > 0 ? attendanceDays[0].date : null);

  // If selectedDate is null and we have initial date, set it
  if (selectedDate === null && initialSelectedDate) {
    setSelectedDate(initialSelectedDate);
  }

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

  // Talabalarni davomat ma'lumotlari bilan birlashtirish
  const studentsWithAttendance = useMemo(() => {
    const attendanceStudents = attendanceData?.data || [];
    return students.map((student: any) => {
      const attendanceStudent = attendanceStudents.find(
        (s: any) => s.id === student.id
      );
      // Bugungi sana uchun davomat tekshirish
      const todayAttendance = attendanceStudent?.attendance?.find(
        (a: any) => a.date === todayFormatted
      );
      return {
        ...student,
        studentId: student.id, // Keep studentId for existing logic if needed
        isPresent: todayAttendance?.isPresent ?? false,
      };
    });
  }, [students, attendanceData, todayFormatted]);

  // Per-student, per-date isPresent map
  const attendancePresentMap = useMemo(() => {
    const map = new Map<string, boolean>(); // key: `${studentId}-${date}`, value: isPresent
    const attendanceStudents = attendanceData?.data || [];
    attendanceStudents.forEach((student: any) => {
      student.attendance?.forEach((record: any) => {
        const key = `${student.id}-${record.date}`;
        map.set(key, record.isPresent === true);
      });
    });
    return map;
  }, [attendanceData]);

  const getCoinValue = (studentId: number, dateString: string) => {
    const student = students.find((s: any) => s.id === studentId);

    // If student has coins array, find the day with matching date
    if (student?.coins && Array.isArray(student.coins)) {
      const dayData = student.coins.find((d: any) => {
        return d.date === dateString;
      });
      return dayData?.total || 0;
    }

    return 0;
  };

  // Coin qo'shish/ayirish mumkinligini tekshirish
  const canEditCoins = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();

    // Normalize dates to compare only year, month, day
    const normalizeDate = (d: Date) => {
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    };

    const normalizedDate = normalizeDate(date);
    const normalizedToday = normalizeDate(today);

    // Can edit only if it's today's date
    return normalizedDate.getTime() === normalizedToday.getTime();
  };

  // Format date for display (just day number)
  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    return date.getDate();
  };

  // Format day name for display
  const formatDayName = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language === "uz" ? "uz-UZ" : i18n.language === "ru" ? "ru-RU" : "en-US", { weekday: "short" });
  };

  // Refetch funksiyasi
  const refetch = useCallback(() => {
    refetchCoins();
    refetchAttendance();
  }, [refetchCoins, refetchAttendance]);

  if (daysLoading || coinsLoading) {
    return <CoinTableSkeleton />;
  }

  if (daysError || coinsError) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-600">{t("CenterTeacher_Dashboard_Ma'lumotlarni yuklashda xatolik!")}</div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">{t("CenterTeacher_Dashboard_Talabalar topilmadi")}</div>
      </div>
    );
  }

  if (attendanceDays.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">{t("CenterTeacher_Dashboard_Bu oyda dars kunlari mavjud emas")}</div>
      </div>
    );
  }

  // Bulk coin submit handler
  const handleBulkCoinSubmit = async (
    data: { studentId: number; reasonId: number; count: number }[],
    type: "plus" | "minus"
  ) => {
    if (data.length === 0) {
      toast.error(t("CenterTeacher_Dashboard_Kamida bitta o'quvchi tanlang"));
      return;
    }

    try {
      // Bugungi sanani YYYY-MM-DD formatda olish
      const today = new Date().toISOString().slice(0, 10);

      // API payload - /coins/many formatida
      const payload = {
        coinCategoryId: data[0].reasonId, // Barcha talabalar uchun bir xil sabab
        receivedStudents: data.map((item) => ({
          id: item.studentId,
          count: Math.abs(item.count), // API handles plus/minus based on category
        })),
        groupId: Number(groupId),
        givenDate: today,
        branchId: Number(branchId),
      };

      await createBulkCoin(payload).unwrap();

      toast.success(
        type === "plus"
          ? t("CenterTeacher_Dashboard_Coinlar muvaffaqiyatli qo'shildi!")
          : t("CenterTeacher_Dashboard_Coinlar muvaffaqiyatli ayirildi!")
      );
      refetch();
      setPlusModalOpen(false);
      setMinusModalOpen(false);
    } catch (error: any) {
      console.error("❌ API ERROR:", error);
      const message = error?.data?.message || error?.message || t("CenterTeacher_Dashboard_Xatolik yuz berdi");
      toast.error(message);
    }
  };

  return (
    <div className="w-full max-w-full">
      {/* Coin qo'shish/ayirish tugmalari */}
      <div className="flex justify-end gap-3 mb-4">
        <Button
          onClick={() => setMinusModalOpen(true)}
          variant="outline"
          className="border-red-300 text-red-600 hover:bg-red-50 gap-2"
        >
          <CircleMinus className="w-4 h-4" />
          {t("CenterTeacher_Dashboard_Coin ayirish")}
        </Button>
        <Button
          onClick={() => setPlusModalOpen(true)}
          className="bg-green-600 hover:bg-green-700 text-white gap-2"
        >
          <CirclePlus className="w-4 h-4" />
          {t("CenterTeacher_Dashboard_Coin qo'shish")}
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="overflow-x-auto w-full pb-4 custom-scrollbar">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#F9FAFB] border-b border-gray-100">
                <th className="font-semibold text-[#667085] w-48 max-w-[200px] border-r border-gray-100 sticky left-0 bg-[#F9FAFB] z-20 px-3 py-3 text-left text-xs uppercase tracking-wider">
                  {t("CenterTeacher_Dashboard_Nomi")}
                </th>
                {attendanceDays.map((day) => {
                  const dateString = day.date;
                  const isToday = dateString === todayFormatted;
                  const isSelected = dateString === selectedDate;

                  return (
                    <th
                      key={dateString}
                      className={`text-center transition-all cursor-pointer relative min-w-[70px] px-1 py-4 border-r border-gray-50/50 ${isSelected ? "bg-white" : isToday ? "bg-[#F2FBF7]" : "bg-[#F9FAFB]"
                        }`}
                      onClick={() => setSelectedDate(dateString)}
                      title={`${formatDayName(dateString)}, ${dateString}`}>
                      <div className="flex flex-col items-center gap-1.5">
                        <span className={`text-[11px] font-medium tracking-wide ${isSelected ? "text-[#2E90FA]" : "text-[#667085]"}`}>
                          {formatDayName(dateString)}
                        </span>
                        <span className={`text-[16px] font-medium ${isSelected ? "text-[#101828]" : "text-[#475467]"}`}>
                          {formatDateDisplay(dateString)}
                        </span>
                      </div>
                      {isSelected && (
                        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#2E90FA] rounded-t-full" />
                      )}
                    </th>
                  );
                })}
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
                    className={`border-b hover:bg-gray-50 transition-colors ${isFrozen ? "bg-gray-100/30 font-light opacity-80" : ""
                      }`}>
                    <td className="font-medium border-r sticky left-0 bg-white z-10 px-3 py-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          {student.photo ? (
                            <AvatarImage
                              src={`${BASE_URL_FILE}/${student.photo}`}
                              alt={student.fullname}
                            />
                          ) : (
                            <AvatarFallback className="text-[11px]">
                              {student.fullname.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[#344054] font-medium text-[13px] truncate max-w-[130px]">
                            {student.fullname}
                          </span>
                        </div>
                      </div>
                    </td>
                    {attendanceDays.map((day) => {
                      const dateString = day.date;
                      const coinValue = getCoinValue(student.id, dateString);
                      const canEdit = canEditCoins(dateString);
                      const isToday = dateString === todayFormatted;
                      const isSelected = dateString === selectedDate;
                      // Per-student isPresent for this date
                      const presentKey = `${student.id}-${dateString}`;
                      const studentIsPresent = attendancePresentMap.get(presentKey);
                      const studentHasAttendance = attendancePresentMap.has(presentKey);

                      return (
                        <td
                          key={dateString}
                          className={`text-center px-1 py-1 h-full min-h-[64px] min-w-[70px] border-r border-gray-50 transition-colors ${isToday ? "bg-[#F2FBF7]" : ""
                            }`}>
                          <div className="flex items-center justify-center h-full w-full">
                            {isSelected && canEdit && !isFrozen && studentHasAttendance ? (
                              <div className="flex items-center justify-center gap-2.5 animate-in fade-in duration-200">
                                <div className="transition-all active:scale-95 text-[#F04438] hover:text-[#D92D20] cursor-pointer p-0.5">
                                  <MinusCoinAttendance
                                    groupId={groupId}
                                    id={student.id}
                                    type="student"
                                    onSuccess={refetch}
                                    date={dateString}
                                    icon={<CircleMinus className="w-[18px] h-[18px]" strokeWidth={1.5} />}
                                  />
                                </div>
                                <span className="text-sm font-bold min-w-[14px] text-[#101828]">
                                  {coinValue}
                                </span>
                                <div className={`transition-all active:scale-95 p-0.5 ${studentIsPresent
                                  ? "text-[#12B76A] hover:text-[#039855] cursor-pointer"
                                  : "invisible pointer-events-none text-[#12B76A]"
                                  }`}>
                                  <PlusCoinAttendance
                                    groupId={groupId}
                                    id={student.id}
                                    type="student"
                                    onSuccess={refetch}
                                    date={dateString}
                                    icon={<CirclePlus className="w-[18px] h-[18px]" strokeWidth={1.5} />}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span
                                className={`text-sm font-bold ${coinValue > 0
                                  ? "text-[#2E90FA]"
                                  : coinValue < 0
                                    ? "text-[#F04438]"
                                    : "text-[#D0D5DD]"
                                  }`}>
                                {coinValue}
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
});

TeacherCoinTable.displayName = "TeacherCoinTable";

export default TeacherCoinTable;
