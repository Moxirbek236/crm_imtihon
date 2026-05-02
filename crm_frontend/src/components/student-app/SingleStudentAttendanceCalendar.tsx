import React, { memo, useMemo, useState, useEffect } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

const WEEK_DAYS = ["D", "S", "Ch", "P", "Ju", "Sh", "Y"];
const MONTHS_UZ = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
];

interface AttendanceRecord {
  date: string;
  status: "PRESENT" | "ABSENT" | "RECORDED_ADMIN" | "RECORDED_LATE";
  isPresent: boolean;
}

interface Group {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  days: number[];
  course: {
    id: number;
    name: string;
    durationMinut: number;
    price: string;
  };
}

interface AttendanceCalendarProps {
  groups: any;
  useGetStudentAttendanceQuery: any; // RTK Query hook
}

const SingleStudentAttendanceCalendar = memo(
  ({ groups = [], useGetStudentAttendanceQuery }: AttendanceCalendarProps) => {
    const { t } = useTranslation();
    const [selectedGroupId, setSelectedGroupId] = useState<string>("");

    // Hozirgi oy va yil state
    const [currentDate, setCurrentDate] = useState(new Date());
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Month string formatni yaratish (2025-12 formatida)
    const monthString = useMemo(() => {
      const m = month + 1;
      return `${year}-${m < 10 ? `0${m}` : m}`;
    }, [year, month]);

    useEffect(() => {
      if (groups.length > 0 && !selectedGroupId) {
        setSelectedGroupId(String(groups[0].id));
      }
    }, [groups, selectedGroupId]);

    // API dan ma'lumot olish - faqat groupId va month
    const {
      data: attendanceData,
      isLoading,
      error,
    } = useGetStudentAttendanceQuery(
      {
        groupId: Number(selectedGroupId),
        month: monthString,
      },
      {
        skip: !selectedGroupId, // GroupId bo'lmasa API chaqirmaydi
      }
    );

    // Tanlangan guruhni topish
    const selectedGroup = useMemo(() => {
      return groups.find((g) => g.id === Number(selectedGroupId));
    }, [groups, selectedGroupId]);

    // Oydagi kunlar soni va birinchi kun
    const daysInMonth = useMemo(
      () => new Date(year, month + 1, 0).getDate(),
      [year, month]
    );
    const firstDayIndex = useMemo(() => {
      const jsDayIndex = new Date(year, month, 1).getDay();
      // JS'da Yakshanba = 0. Bizda (Dushanba-Yakshanba) Yakshanba oxirgi indeks = 6.
      return jsDayIndex === 0 ? 6 : jsDayIndex - 1;
    }, [year, month]);

    const isPastDay = (day: number) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const date = new Date(year, month, day);
      date.setHours(0, 0, 0, 0);

      return date < today;
    };

    // Guruhning dars kunlari
    const classDays = useMemo(() => {
      if (!selectedGroup?.days) return new Set<number>();
      return new Set(selectedGroup.days);
    }, [selectedGroup]);

    // Yo'qlama ma'lumotlarini map qilish
    const attendanceMap = useMemo(() => {
      const attendance = attendanceData?.data?.attendance || [];

      const map = new Map<number, AttendanceRecord>();
      attendance.forEach((record: AttendanceRecord) => {
        const date = new Date(record.date);

        // Faqat joriy oy uchun
        if (date.getMonth() === month && date.getFullYear() === year) {
          const day = date.getDate();
          map.set(day, record);
        }
      });

      return map;
    }, [attendanceData, month, year]);

    // Oy o'zgartirish funksiyalari
    const goToPreviousMonth = () => {
      setCurrentDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
      );
    };

    const goToNextMonth = () => {
      setCurrentDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
      );
    };

    const goToCurrentMonth = () => {
      setCurrentDate(new Date());
    };

    // Berilgan kun dars kuni yoki yo'qligini tekshirish
    const isClassDay = (day: number) => {
      const date = new Date(year, month, day);
      const jsDayOfWeek = date.getDay(); // 0(Sun) - 6(Sat)
      // Yakshanba bazada bazan 0, bazan 7 bo'lib kelishi mumkin
      return classDays.has(jsDayOfWeek) || (jsDayOfWeek === 0 && classDays.has(7));
    };

    // Rang konfiguratsiyasi
    const getStatusColor = (day: number) => {
      // Dars kuni bo'lmasa
      if (!isClassDay(day)) {
        return "bg-gray-100 text-gray-400";
      }

      const record = attendanceMap.get(day);

      // Attendance BOR
      if (record) {
        if (record.isPresent) {
          return "bg-green-500 text-white hover:bg-green-600";
        } else {
          return "bg-red-500 text-white hover:bg-red-600";
        }
      }

      // Attendance YO'Q bo‘lsa
      // agar o‘tgan dars kuni bo‘lsa → Yo'qlama qilinmagan
      if (isPastDay(day)) {
        return "bg-yellow-500 text-white hover:bg-yellow-600";
      }

      // kelajakdagi dars kuni
      return "bg-gray-200 text-gray-500 border border-gray-300";
    };

    const getStatusText = (day: number) => {
      if (!isClassDay(day)) return t("Dars yo'q");

      const record = attendanceMap.get(day);

      if (record) {
        if (record.isPresent) return t("Keldi");
        return t("Kelmadi");
      }

      if (isPastDay(day)) return t("Yo'qlama qilinmagan");

      return t("Kutilmoqda");
    };

    if (groups.length === 0) {
      return (
        <div className="max-w-md bg-white rounded-xl shadow-md p-4">
          <div className="text-center text-gray-500">{t("Guruhlar topilmadi")}</div>
        </div>
      );
    }

    const isCurrentMonth =
      year === new Date().getFullYear() && month === new Date().getMonth();

    return (
      <TooltipProvider>
        <div className="max-w-md bg-white rounded-xl shadow-md p-4">
          {/* Guruh tanlash */}
          {groups.length > 1 && (
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                {t("Guruhni tanlang")}
              </label>
              <Select
                value={selectedGroupId}
                onValueChange={setSelectedGroupId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("Guruhni tanlang")} />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={String(group.id)}>
                      {group.name} - {group.course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={goToPreviousMonth}
              className="text-gray-600 hover:text-gray-800 transition-colors p-1 hover:bg-gray-100 rounded">
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <h2 className="font-medium text-gray-700 capitalize">
                {t(MONTHS_UZ[month])} {year}
              </h2>
              {!isCurrentMonth && (
                <button
                  onClick={goToCurrentMonth}
                  className="text-xs text-blue-600 hover:text-blue-800 underline">
                  {t("Bugun")}
                </button>
              )}
            </div>

            <button
              onClick={goToNextMonth}
              className="text-gray-600 hover:text-gray-800 transition-colors p-1 hover:bg-gray-100 rounded">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="text-center py-8 text-gray-500">{t("Yuklanmoqda...")}</div>
          )}

          {/* Error state */}
          {error && (
            <div className="text-center py-8 text-red-500">
              {t("Xatolik yuz berdi")}
            </div>
          )}

          {/* Calendar */}
          {!isLoading && !error && (
            <>
              {/* Hafta kunlari */}
              <div className="grid grid-cols-7 text-center text-sm text-gray-500 mb-2">
                {WEEK_DAYS.map((d) => (
                  <div key={d} className="font-medium">
                    {t(d)}
                  </div>
                ))}
              </div>

              {/* Kalendar */}
              <div className="grid grid-cols-7 gap-2">
                {/* Bo'sh kataklar */}
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}

                {/* Kunlar */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const colorClass = getStatusColor(day);
                  const statusText = getStatusText(day);

                  return (
                    <Tooltip key={day}>
                      <TooltipTrigger asChild>
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium cursor-pointer transition-colors ${colorClass}`}>
                          {day}
                        </div>
                      </TooltipTrigger>

                      <TooltipContent side="top">
                        <div className="text-xs">
                          <p className="font-medium">
                            {day < 10 ? `0${day}` : day}.
                            {month + 1 < 10 ? `0${month + 1}` : month + 1}.
                            {year}
                          </p>
                          <p className="text-gray-200">{statusText}</p>
                          {selectedGroup && (
                            <p className="text-gray-300 text-[10px] mt-0.5">
                              {selectedGroup.name}
                            </p>
                          )}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-4 flex items-center justify-center gap-4 text-xs flex-wrap">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-green-500"></div>
                  <span className="text-gray-600">{t("Keldi")}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-red-500"></div>
                  <span className="text-gray-600">{t("Kelmadi")}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                  <span className="text-gray-600">{t("Yo'qlama qilinmagan")}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </TooltipProvider>
    );
  }
);

SingleStudentAttendanceCalendar.displayName = "SingleStudentAttendanceCalendar";

export default SingleStudentAttendanceCalendar;
