import React, { memo, useMemo, useState, useRef, useEffect } from "react";
import { Award, CirclePlus, CircleMinus, Snowflake } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGetClassStudentsAttendanceQuery,
  useGetSchoolAttendanceMonthlyBySubjectQuery,
} from "@/features/attendance/attendanceApi";
import { useCreateBulkCoinMutation, useGetSchoolClassStudentsCoinsQuery } from "@/features/coin-category/coinApi";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import MinusCoinTable from "@/components/coin_modals/MinusCoinTable";
import PlusCoinTable from "@/components/coin_modals/PlusCoinTable";
import BulkCoinModal from "@/components/coin_modals/BulkCoinModal";
import { toast } from "sonner";
import { useGetClassByIdTeacherQuery } from "@/features/classes/classApi";
import { useCounterStore } from "@/zustandStore/store";
import { useTranslation } from "react-i18next";

interface CoinTableProps {
  id: number;
  subjectId: number;
  lessonStart: number;
  attendDate: string;
  type: "schoolStudent";
}

interface SubjectLesson {
  lessonStart: number;
  id: number;
  name: string;
  date: string;
  subjectId?: number;
}

interface Student {
  id: number;
  fullname: string;
  photo?: string | null;
  status?: string;
  classStatus?: string;
  studentId?: number;
}

interface CoinStats {
  total: number;
  average: number;
  maxInDay: number;
}

// Helper functions for date checking
const isTodayLesson = (date: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lessonDate = new Date(date);
  lessonDate.setHours(0, 0, 0, 0);

  return lessonDate.getTime() === today.getTime();
};

const isFutureLesson = (date: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lessonDate = new Date(date);
  lessonDate.setHours(0, 0, 0, 0);

  return lessonDate > today;
};

// Stats Card Component
interface StatsCardProps {
  stats: CoinStats;
  studentName?: string;
}

const StatsCard = memo(({ stats, studentName }: StatsCardProps) => {
  const { t } = useTranslation();
  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-3 border border-indigo-100">
      <div className="flex items-center gap-2 mb-2">
        <Award className="w-4 h-4 text-indigo-600" />
        <span className="text-xs font-semibold text-indigo-900">
          {studentName || t("SchoolTeacher_Dashboard_Umumiy statistika")}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="text-center">
          <div className="text-lg font-bold text-indigo-600">{stats.total}</div>
          <div className="text-[9px] text-gray-600">{t("SchoolTeacher_Dashboard_Jami")}</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-purple-600">
            {stats.average.toFixed(1)}
          </div>
          <div className="text-[9px] text-gray-600">{t("SchoolTeacher_Dashboard_O'rtacha")}</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-pink-600">{stats.maxInDay}</div>
          <div className="text-[9px] text-gray-600">{t("SchoolTeacher_Dashboard_Maksimal")}</div>
        </div>
      </div>
    </div>
  );
});

StatsCard.displayName = "StatsCard";

// Coin Cell with Plus/Minus buttons
interface CoinCellProps {
  coinValue: number;
  studentId: number;
  subjectId: number;
  lessonStart: number;
  attendDate: string;
  isHighest?: boolean;
  hasAttendance: boolean;
  isPresent: boolean;
  userRole: string;
  isFutureLesson: boolean;
  isFrozen?: boolean;
  isDeleted?: boolean;
}

const CoinCell = memo(
  ({
    coinValue,
    studentId,
    subjectId,
    lessonStart,
    attendDate,
    isHighest,
    hasAttendance,
    isPresent,
    userRole,
    isFutureLesson: isFuture,
    isFrozen,
    isDeleted,
  }: CoinCellProps) => {
    const isToday = isTodayLesson(attendDate);

    // Base permission check
    const baseAllowed = !isDeleted && !isFrozen && !isFuture && !(userRole === "TEACHER" && !isToday);

    // Absent (Yo'q): only minus allowed. Present (Bor): both allowed.
    const showMinusButton = hasAttendance && baseAllowed;
    const showPlusButton = hasAttendance && isPresent && baseAllowed;

    if (!hasAttendance) {
      return (
        <div className="flex items-center justify-center">
          <span className="text-gray-300 text-xs">—</span>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center gap-2.5 animate-in fade-in duration-200">
        {showMinusButton && (
          <div className="transition-all active:scale-95 text-[#F04438] hover:text-[#D92D20] cursor-pointer p-0.5">
            <MinusCoinTable
              type="schoolStudent"
              subjectId={subjectId}
              lessonStart={lessonStart}
              givenDate={attendDate}
              id={studentId}
              icon={<CircleMinus className="w-[18px] h-[18px]" strokeWidth={1.5} />}
            />
          </div>
        )}

        <span
          className={`text-sm font-bold min-w-[20px] text-center ${coinValue === 0
            ? "text-[#D0D5DD]"
            : coinValue > 0
              ? "text-[#2E90FA]"
              : "text-[#F04438]"
            }`}>
          {coinValue}
        </span>

        <div className={`transition-all active:scale-95 text-[#12B76A] hover:text-[#039855] cursor-pointer p-0.5 ${showPlusButton ? "" : "invisible pointer-events-none"}`}>
          <PlusCoinTable
            type="schoolStudent"
            subjectId={subjectId}
            lessonStart={lessonStart}
            givenDate={attendDate}
            id={studentId}
            icon={<CirclePlus className="w-[18px] h-[18px]" strokeWidth={1.5} />}
          />
        </div>
      </div>
    );
  },
);

CoinCell.displayName = "CoinCell";

// Table Header
interface TableHeaderProps {
  lessons: SubjectLesson[];
  userRole: string;
}

const TableHeader = memo(({ lessons, userRole }: TableHeaderProps) => {
  const { t } = useTranslation();
  return (
    <thead>
      <tr className="bg-gray-50 border-b">
        <th
          className="
        font-semibold text-[#667085]
        min-w-[130px] sm:min-w-[200px]
        border-r border-gray-100
        sticky left-0
        bg-[#F9FAFB] z-10
        px-2 sm:px-4 py-3 sm:py-4
        text-left text-[10px] sm:text-xs uppercase tracking-wider
      ">
          {t("SchoolTeacher_Dashboard_O'quvchi")}
        </th>

        {lessons.map((lesson, idx) => {
          const date = new Date(lesson.date);
          const day = String(date.getDate()).padStart(2, "0");
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const isToday = isTodayLesson(lesson.date);
          const isFuture = isFutureLesson(lesson.date);
          const isTeacherDisabled = userRole === "TEACHER" && !isToday;

          return (
            <th
              key={`${lesson.lessonStart}-${idx}`}
              className={`
            text-center transition-all cursor-pointer relative
            min-w-[55px] sm:min-w-[100px]
            px-1 py-3 sm:py-4 border-r border-gray-50/50
            ${isToday ? "bg-[#F2FBF7]" : "bg-[#F9FAFB]"}
          `}
              onClick={() => { }}
            >
              <div className="flex flex-col items-center gap-0.5 sm:gap-1">
                <span
                  className={`text-[8px] sm:text-[11px] font-medium tracking-wide ${isToday ? "text-[#2E90FA]" : "text-[#667085]"
                    }`}>
                  {day}.{month}
                </span>
                <span
                  className={`text-[8px] sm:text-[15px] font-medium ${isToday ? "text-[#101828]" : "text-[#475467]"
                    }`}>
                  {lesson.lessonStart}-{t("SchoolTeacher_Dashboard_dars")}
                </span>
                {isToday && (
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#2E90FA] rounded-t-full" />
                )}
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
});

TableHeader.displayName = "TableHeader";

// Student Row
interface StudentRowProps {
  student: Student;
  lessons: SubjectLesson[];
  coinsMap: Map<string, number>;
  attendanceMap: Map<string, { hasAttendance: boolean; isPresent: boolean }>;
  studentTotal: number;
  maxCoinValue: number;
  rank?: number;
  currentSubjectId: number;
  userRole: string;
  isFrozen?: boolean;
  isDeleted?: boolean;
}

const StudentRow = memo(
  ({
    student,
    lessons,
    coinsMap,
    attendanceMap,
    studentTotal,
    maxCoinValue,
    rank,
    currentSubjectId,
    userRole,
    isFrozen,
    isDeleted,
  }: StudentRowProps) => {
    const { t } = useTranslation();
    const avatarFallback = student.fullname?.charAt(0).toUpperCase() || "?";
    const colors = [
      "bg-purple-200 text-purple-700",
      "bg-blue-200 text-blue-700",
      "bg-pink-200 text-pink-700",
      "bg-green-200 text-green-700",
      "bg-indigo-200 text-indigo-700",
      "bg-rose-200 text-rose-700",
    ];
    const colorClass = colors[student.id % colors.length];

    return (
      <tr className="border-b hover:bg-indigo-50/50 transition-colors">
        <td className="font-medium border-r sticky left-0 bg-white z-20 px-2 sm:px-4 py-3">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <div
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gray-100 flex items-center justify-center text-[10px] sm:text-sm font-medium text-gray-600">
              {avatarFallback}
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-[#101828] font-medium truncate text-[11px] sm:text-sm max-w-[80px] sm:max-w-none block">
                  {student.fullname.length > 14 && window.innerWidth <= 640
                    ? student.fullname.substring(0, 14) + "..."
                    : student.fullname}
                </span>
                {isFrozen && (
                  <Snowflake className="w-3 h-3 text-blue-500 flex-shrink-0" />
                )}
              </div>
              {isDeleted ? (
                <span className="text-[8px] sm:text-[10px] text-red-500 font-medium bg-red-50 px-1 rounded w-fit">
                  {t("SchoolTeacher_Dashboard_O'chirilgan")}
                </span>
              ) : (
                <span className="text-[9px] sm:text-[11px] text-[#667085]">
                  {t("SchoolTeacher_Dashboard_Jami")}: {studentTotal}
                </span>
              )}
            </div>
          </div>
        </td>
        {lessons.map((lesson, idx) => {
          const key = `${student.id}-${lesson.date}-${lesson.lessonStart}`;
          const coinValue = coinsMap.get(key) || 0;
          const attendanceRecord = attendanceMap.get(key);
          const hasAttendance = attendanceRecord?.hasAttendance || false;
          const isPresent = attendanceRecord?.isPresent || false;
          const isHighest = coinValue > 0 && coinValue === maxCoinValue;
          const isFuture = isFutureLesson(lesson.date);

          return (
            <td
              key={`${key}-${idx}`}
              className={`text-center px-0 py-0 h-[48px] sm:h-[64px] min-w-[55px] sm:min-w-[100px] border-r border-gray-50 transition-colors ${isTodayLesson(lesson.date) ? "bg-[#F2FBF7] sm:static" : ""
                }`}>
              <div className="flex items-center justify-center h-full w-full">
                <CoinCell
                  coinValue={coinValue}
                  studentId={student.id}
                  subjectId={currentSubjectId}
                  lessonStart={lesson.lessonStart}
                  attendDate={lesson.date}
                  isHighest={isHighest}
                  hasAttendance={hasAttendance}
                  isPresent={isPresent}
                  userRole={userRole}
                  isFutureLesson={isFuture}
                  isFrozen={isFrozen}
                  isDeleted={isDeleted}
                />
              </div>
            </td>
          );
        })}
      </tr>
    );
  },
);

StudentRow.displayName = "StudentRow";

// Main Component
interface CoinTableSchlCreatorProps {
  currentDate?: string;
  classId: string;
  classData?: {
    classNumber?: any;
    classLatter?: any;
    classSubjects?: any;
  };
}

const CoinTableSchlCreator = ({
  currentDate,
  classData,
  classId,
}: CoinTableSchlCreatorProps) => {
  const { branchId, user } = useAuth();
  const userRole = user?.role || "";

  // Get subjects based on user role
  const { data: teacherSubjectsResponse, isLoading: isLoadingTeacherSubjects } =
    useGetClassByIdTeacherQuery(+classId, {
      skip: !classId || userRole !== "TEACHER", // Only fetch for TEACHER role
    });



  // Extract subjects based on role
  const subjects = useMemo(() => {
    if (userRole !== "TEACHER" && classData?.classSubjects) {
      // For ADMIN: get subjects from classData.classSubjects
      return classData.classSubjects.map((item: any) => ({
        id: item.subject.id,
        name: item.subject.name,
        teacher: item.teacher,
      }));
    } else if (userRole === "TEACHER" && teacherSubjectsResponse) {
      // For TEACHER: get subjects from teacher query
      // The API returns: {"success":true,"data":[{"id":6,"name":"Bialogiya"}]}
      return teacherSubjectsResponse?.map((item: any) => ({
        id: item.id,
        name: item.name,
      }));
    }
    return [];
  }, [userRole, classData, teacherSubjectsResponse]);

  // Combined loading state for subjects
  const isLoadingSubjects =
    (userRole === "TEACHER" && isLoadingTeacherSubjects) ||
    (userRole !== "TEACHER" && !classData?.classSubjects);

  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(
    null,
  );

  // Get current subject ID
  const currentSubjectId =
    selectedSubjectId || (subjects.length > 0 ? subjects[0].id : null);

  // Modal states for Bulk Coin
  const [plusModalOpen, setPlusModalOpen] = useState(false);
  const [minusModalOpen, setMinusModalOpen] = useState(false);

  // Bulk coin mutation
  const [createBulkCoin, { isLoading: isBulkSubmitting }] = useCreateBulkCoinMutation();

  // 2. Tanlangan oy uchun dars kunlarini olish
  const { data: monthlyLessonsResponse, isLoading: isLoadingLessons } =
    useGetSchoolAttendanceMonthlyBySubjectQuery(
      {
        branchId: branchId!,
        class: `${classData?.classNumber}${classData?.classLatter}`,
        subjectId: currentSubjectId!,
        month: currentDate,
      },
      {
        skip:
          !currentSubjectId ||
          !branchId ||
          !classData ||
          !classData.classNumber ||
          !classData.classLatter,
      },
    );

  const monthlyLessons = monthlyLessonsResponse?.data || [];

  // 3. O'quvchilar va ularning yo'qlamalari
  const { data: studentsResponse, isLoading: isLoadingStudents, refetch: refetchAttendance } =
    useGetClassStudentsAttendanceQuery(
      {
        branchId: branchId!,
        classId: Number(classId),
        subjectId: currentSubjectId!,
        month: currentDate,
      },
      { skip: !currentSubjectId || !branchId },
    );

  const students = useMemo(() => {
    // Faqat attendance API javobidagi o'quvchilarni ishlatamiz
    // class/one API bilan aralashtirilmaydi — FREEZ/INACTIVE ko'rinmasin
    const attendanceDataList = studentsResponse?.data || [];

    return [...attendanceDataList].sort((a: any, b: any) =>
      (a.fullname || "").localeCompare(b.fullname || "", "uz")
    );
  }, [studentsResponse?.data]);

  // 4. YANGI API - Coinlarni olish
  const { data: coinsResponse, isLoading: isLoadingCoins, refetch: refetchCoins } =
    useGetSchoolClassStudentsCoinsQuery(
      {
        branchId: branchId!,
        classId: Number(classId),
        subjectId: currentSubjectId!,
        month: currentDate,
      },
      { skip: !classId || !currentSubjectId || !branchId },
    );

  const todayLessons = useMemo(() => {
    return monthlyLessons.filter((l: any) => {
      const now = new Date();
      const todayString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      return l.date === todayString;
    });
  }, [monthlyLessons]);

  // Bulk coin submit handler using createBulkCoin API
  const handleBulkCoinSubmit = async (
    data: { studentId: number; reasonId: number; count: number; lessonStart?: number }[],
    type: "plus" | "minus"
  ) => {
    if (data.length === 0) {
      toast.error("Kamida bitta o'quvchi tanlang");
      return;
    }

    try {
      const today = new Date().toISOString().slice(0, 10);

      // Group data by lessonStart
      const byLessonStart = data.reduce((acc, curr) => {
        const lessonStartVal = curr.lessonStart ?? 1;
        if (!acc[lessonStartVal]) {
          acc[lessonStartVal] = [];
        }
        acc[lessonStartVal].push(curr);
        return acc;
      }, {} as Record<number, typeof data>);

      const promises = Object.entries(byLessonStart).map(([lessonStartStr, items]) => {
        const payload = {
          coinCategoryId: items[0].reasonId,
          receivedSchoolStudents: items.map((item) => ({
            id: item.studentId,
            count: Math.abs(item.count), // API handles plus/minus based on category
          })),
          subjectId: currentSubjectId || undefined,
          classId: Number(classId),
          lessonStart: Number(lessonStartStr),
          givenDate: today,
          branchId: Number(branchId),
        };
        return createBulkCoin(payload).unwrap();
      });

      await Promise.all(promises);

      toast.success(
        type === "plus"
          ? "Coinlar muvaffaqiyatli qo'shildi!"
          : "Coinlar muvaffaqiyatli ayirildi!"
      );
      if (typeof refetchCoins === "function") refetchCoins();
      setPlusModalOpen(false);
      setMinusModalOpen(false);
    } catch (error: any) {
      console.error("❌ API ERROR:", error);
      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
    }
  };

  const { count } = useCounterStore();

  useEffect(() => {
    if (classId && currentSubjectId && branchId) {
      if (typeof refetchCoins === 'function') refetchCoins();
      if (typeof refetchAttendance === 'function') refetchAttendance();
    }
  }, [count, classId, currentSubjectId, branchId, refetchCoins, refetchAttendance]);

  const coinsData = coinsResponse || [];

  // Darslarni SubjectLesson formatiga o'zgartirish
  const lessons = useMemo<SubjectLesson[]>(() => {
    if (!Array.isArray(monthlyLessons)) return [];

    return monthlyLessons.map((lesson: any, idx: number) => ({
      id: idx + 1,
      name:
        subjects.find((s: any) => s.id === lesson.subjectId)?.name || "Unknown",
      date: new Date(lesson.date).toISOString().split("T")[0],
      lessonStart: lesson.lessonStart,
      subjectId: lesson.subjectId,
    }));
  }, [monthlyLessons, subjects]);

  // Format students - alifbo tartibida saralash
  const formattedStudents = useMemo<Student[]>(() => {
    if (!Array.isArray(students)) return [];
    return [...students]
      .sort((a: any, b: any) =>
        (a.fullname || "").localeCompare(b.fullname || "", "uz")
      )
      .map((s: any) => ({
        id: s.id || s.studentId,
        fullname: s.fullname,
        photo: null,
        status: s.status,
        classStatus: s.classStatus,
        studentId: s.studentId
      }));
  }, [students]);

  // Yo'qlama ma'lumotlarini Map ga joylashtirish
  // { hasAttendance: true/false, isPresent: true/false }
  const attendanceMap = useMemo(() => {
    const map = new Map<string, { hasAttendance: boolean; isPresent: boolean }>();

    students.forEach((student: any) => {
      student.attendances?.forEach((attendance: any) => {
        const attendDate = new Date(attendance.attendDate)
          .toISOString()
          .split("T")[0];
        const studentId = student.id || student.studentId;
        const key = `${studentId}-${attendDate}-${attendance.lessonStart}`;
        // isPresent: true = Bor, false = Yo'q
        map.set(key, {
          hasAttendance: true,
          isPresent: attendance.isPresent === true,
        });
      });
    });

    return map;
  }, [students]);

  // Coin ma'lumotlarini Map ga joylashtirish (YANGI FORMAT)
  const coinsMap = useMemo(() => {
    const map = new Map<string, number>();

    if (!Array.isArray(coinsData)) return map;

    coinsData.forEach((studentCoin: any) => {
      studentCoin.coins?.forEach((coin: any) => {
        const key = `${studentCoin.studentId}-${coin.attendDate}-${coin.lessonStart}`;
        map.set(key, coin.count);
      });
    });

    return map;
  }, [coinsData]);

  // Calculate statistics
  const studentStats = useMemo(() => {
    const stats = new Map<number, CoinStats>();

    formattedStudents.forEach((student) => {
      let total = 0;
      let count = 0;
      let max = 0;

      lessons.forEach((lesson) => {
        const key = `${student.id}-${lesson.date}-${lesson.lessonStart}`;
        const value = coinsMap.get(key) || 0;
        total += value;
        if (value > 0) count++;
        max = Math.max(max, value);
      });

      stats.set(student.id, {
        total,
        average: count > 0 ? total / count : 0,
        maxInDay: max,
      });
    });

    return stats;
  }, [formattedStudents, lessons, coinsMap]);

  const globalStats = useMemo(() => {
    const allValues = Array.from(studentStats.values());
    const total = allValues.reduce((sum, s) => sum + s.total, 0);
    const avg = allValues.length > 0 ? total / allValues.length : 0;
    const max = Math.max(...allValues.map((s) => s.maxInDay), 0);

    return { total, average: avg, maxInDay: max };
  }, [studentStats]);

  const rankedStudents = useMemo(() => {
    return formattedStudents
      .map((student) => ({
        ...student,
        total: studentStats.get(student.id)?.total || 0,
      }))
      // Har doim alifbo tartibida (coin/total bo'yicha tartiblash yo'q)
      .sort((a, b) =>
        (a.fullname || "").localeCompare(b.fullname || "", "uz"),
      );
  }, [formattedStudents, studentStats]);

  const maxCoinValue = useMemo(() => {
    return Math.max(...Array.from(coinsMap.values()), 0);
  }, [coinsMap]);

  // Bugungi dars uchun davomatni aniqlash (Bulk Plus uchun kerak)
  const todayFormatted = new Date().toISOString().slice(0, 10);
  const studentsWithTodayAttendance = useMemo(() => {
    return rankedStudents.map((student: any) => {
      const key = `${student.id}-${todayFormatted}-${1}`; // 1-dars default sifatida ishlatilsa bo'ladi yoki darslar ro'yxatidan qidirish kerak
      // Aslida har qanday dars uchun kelgan bo'lsa kifoya
      const anyLessonToday = lessons.find(l => l.date === todayFormatted);
      const actualKey = anyLessonToday ? `${student.id}-${todayFormatted}-${anyLessonToday.lessonStart}` : key;
      const att = attendanceMap.get(actualKey);

      return {
        ...student,
        isPresent: att?.isPresent ?? false,
      };
    });
  }, [rankedStudents, attendanceMap, todayFormatted, lessons]);

  // Auto-scroll to today's column
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollContainerRef.current || lessons.length === 0) return;
    const todayIndex = lessons.findIndex((l) => isTodayLesson(l.date));
    if (todayIndex === -1) return;

    // Each column is ~70px on mobile, ~100px on desktop; offset by sticky name column (~140px)
    const columnWidth = window.innerWidth <= 640 ? 70 : 100;
    const nameColumnWidth = window.innerWidth <= 640 ? 140 : 200;
    const scrollTo = todayIndex * columnWidth - (scrollContainerRef.current.clientWidth - nameColumnWidth) / 2 + columnWidth / 2;

    requestAnimationFrame(() => {
      scrollContainerRef.current?.scrollTo({ left: Math.max(0, scrollTo), behavior: "smooth" });
    });
  }, [lessons, isLoadingCoins, isLoadingLessons, isLoadingStudents]);

  // Loading states
  if (!classData) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          Sinf ma'lumotlari yuklanmoqda...
        </div>
      </div>
    );
  }

  if (isLoadingSubjects) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          Fanlar yuklanmoqda...
        </div>
      </div>
    );
  }

  if (!subjects || subjects.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-center text-gray-500">
          <p className="text-sm sm:text-base font-medium">Fanlar topilmadi</p>
          <p className="text-xs sm:text-sm mt-1">
            {userRole !== "TEACHER"
              ? "Sinfda fanlar mavjud emas"
              : "Sizga biriktirilgan fanlar mavjud emas"}
          </p>
        </div>
      </div>
    );
  }

  // Boshqa loading holatlar
  if (isLoadingLessons || isLoadingStudents || isLoadingCoins) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          Ma'lumotlar yuklanmoqda...
        </div>
      </div>
    );
  }

  if (formattedStudents.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          O'quvchilar topilmadi!
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Subjects filter */}
      <div className="mb-3 sm:mb-4 flex gap-2 overflow-x-auto pb-2">
        {subjects.map((subject: any) => (
          <Button
            key={subject.id}
            onClick={() => setSelectedSubjectId(subject.id)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium text-xs sm:text-sm whitespace-nowrap transition-all ${currentSubjectId === subject.id
              ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
              : "bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200"
              }`}>
            {subject.name}
          </Button>
        ))}
      </div>

      {/* Bulk Coin Actions */}
      <div className="flex justify-end gap-3 mb-4">
        <Button
          onClick={() => setMinusModalOpen(true)}
          variant="outline"
          className="border-red-300 text-red-600 hover:bg-red-50 gap-2 text-xs sm:text-sm"
        >
          <CircleMinus className="w-4 h-4" />
          Coin ayirish
        </Button>
        <Button
          onClick={() => setPlusModalOpen(true)}
          className="bg-green-600 hover:bg-green-700 text-white gap-2 text-xs sm:text-sm"
        >
          <CirclePlus className="w-4 h-4" />
          Coin qo'shish
        </Button>
      </div>

      {/* Role indicator and stats */}
      <div className="flex justify-between items-center mb-3">
        <div className="text-xs sm:text-sm text-gray-600">
          {subjects.find((s: any) => s.id === currentSubjectId)?.name}:{" "}
          {lessons.length} ta dars
        </div>
        <div className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
          {userRole !== "TEACHER" ? "Administrator" : "O'qituvchi"}
        </div>
      </div>

      {/* Stats section - optional, you can uncomment if needed */}
      {/* <div className="mb-4">
        <StatsCard stats={globalStats} />
      </div> */}

      {/* Table */}
      {lessons.length === 0 ? (
        <div className="w-full flex items-center justify-center p-5 sm:p-8">
          <div className="text-gray-500 text-sm sm:text-base">
            Bu oyda darslar topilmadi
          </div>
        </div>
      ) : (
        <div className="bg-white sm:rounded-lg sm:shadow-sm sm:border">
          <div ref={scrollContainerRef} className="overflow-x-auto -mx-4 sm:mx-0 custom-scrollbar pb-2">
            <div className="inline-block min-w-full align-middle">
              <table className="min-w-full border-collapse border-y sm:border-0">
                <TableHeader lessons={lessons} userRole={userRole} />
                <tbody>
                  {rankedStudents.map((student: any, idx: number) => {
                    const isFrozen = student.classStatus === "FREEZ" || (!student.classStatus && student.status === "FREEZ");
                    const isDeleted = student.status === "DELETE";

                    return (
                      <StudentRow
                        key={student.id}
                        student={student}
                        lessons={lessons}
                        coinsMap={coinsMap}
                        attendanceMap={attendanceMap}
                        studentTotal={student.total}
                        maxCoinValue={maxCoinValue}
                        rank={idx + 1}
                        currentSubjectId={currentSubjectId!}
                        userRole={userRole}
                        isFrozen={isFrozen}
                        isDeleted={isDeleted}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Coin Modals */}
      <BulkCoinModal
        open={plusModalOpen}
        onOpenChange={setPlusModalOpen}
        students={studentsWithTodayAttendance}
        todayLessons={lessons.filter(l => {
          const now = new Date();
          const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
          return l.date === today;
        })}
        type="plus"
        onSubmit={(data) => handleBulkCoinSubmit(data, "plus")}
        isLoading={isBulkSubmitting}
      />

      <BulkCoinModal
        open={minusModalOpen}
        onOpenChange={setMinusModalOpen}
        students={rankedStudents}
        todayLessons={lessons.filter(l => {
          const now = new Date();
          const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
          return l.date === today;
        })}
        type="minus"
        onSubmit={(data) => handleBulkCoinSubmit(data, "minus")}
        isLoading={isBulkSubmitting}
      />
    </div>
  );
};

export default memo(CoinTableSchlCreator);
