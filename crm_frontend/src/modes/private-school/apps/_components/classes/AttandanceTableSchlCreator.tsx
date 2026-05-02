import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, X, UserCheck } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import {
  useCreateSchoolAttendanceMutation,
  useGetClassStudentsAttendanceQuery,
  useGetSchoolAttendanceMonthlyBySubjectQuery,
  useDeleteSchoolAttendanceMutation,
  useCreateBulkSchoolAttendanceMutation
} from "@/features/attendance/attendanceApi";
import MarkAllPresentSchoolModal from "./MarkAllPresentSchoolModal";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import EmptyData from "@/components/ui/EmptyData";
import {
  useGetClassByIdQuery,
  useGetClassByIdTeacherQuery,
} from "@/features/classes/classApi";
import { useCounterStore } from "@/zustandStore/store";

type AttendanceStatus = boolean | null; // We are switching to boolean (isPresent)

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
  studentId?: number; // Sometimes API returns studentId
  attendances?: AttendanceRecord[]; // To store merged attendance data
}

interface AttendanceRecord {
  id?: number;
  studentId: number;
  attendDate: string;
  lessonStart: number;
  status: AttendanceStatus;
  subject?: {
    id: number;
    name: string;
  };
}

const isFutureLesson = (date: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lessonDate = new Date(date);
  lessonDate.setHours(0, 0, 0, 0);

  return lessonDate > today;
};

const isPastLesson = (date: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lessonDate = new Date(date);
  lessonDate.setHours(0, 0, 0, 0);

  return lessonDate < today;
};

const isTodayLesson = (date: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lessonDate = new Date(date);
  lessonDate.setHours(0, 0, 0, 0);

  return lessonDate.getTime() === today.getTime();
};

// Attendance button
interface AttendanceButtonProps {
  status: AttendanceStatus;
  studentId: number;
  date: string;
  lessonStart: number;
  onToggle: (studentId: number, lessonId: number, lessonStart: number, isPresent: boolean) => void;
  onDelete: (attendanceId: number, studentId: number, lessonId: number, lessonStart: number) => void;
  attendanceId: number | null;
  lessonId: number;
  isLoading: boolean;
  disabled: boolean;
  isToday: boolean;
}

const AttendanceButton = memo(
  ({
    status,
    studentId,
    date,
    lessonStart,
    onToggle,
    onDelete,
    attendanceId,
    lessonId,
    isLoading,
    disabled,
    isToday,
  }: AttendanceButtonProps) => {
    const [showDelete, setShowDelete] = useState(false);

    const isFuture = isFutureLesson(date);
    const isReadOnly = disabled || isFuture;

    const handleToggle = (isPresent: boolean) => {
      if (isLoading || isReadOnly) return;
      onToggle(studentId, lessonId, lessonStart, isPresent);
    };

    const handleDelete = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isLoading || !attendanceId || isReadOnly) return;
      onDelete(attendanceId, studentId, lessonId, lessonStart);
    };

    if (status === null) {
      return (
        <div
          className={`group flex items-center mx-auto gap-0.5 sm:gap-0.5 border border-gray-300 rounded-full p-0.5 sm:p-0.5 bg-white hover:border-gray-400 transition-all w-[56px] sm:w-[60px] h-7 sm:h-8 ${isReadOnly ? "opacity-40 cursor-not-allowed pointer-events-none" : ""}`}
        >
          {isLoading ? (
            <div className="w-full flex items-center justify-center text-gray-500 text-[10px] sm:text-[10px]">
              ...
            </div>
          ) : isReadOnly ? (
            <div className="w-full flex items-center justify-center text-gray-400 text-[10px] sm:text-[10px]">
              -
            </div>
          ) : (
            <>
              <div
                className={`w-6 h-6 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-teal-500 ${isToday ? "" : "md:text-transparent md:group-hover:text-teal-600"} hover:bg-teal-100 active:scale-95 touch-manipulation`}
                onClick={() => handleToggle(true)}
              >
                <Check className="w-4 h-4 sm:w-4 sm:h-4" />
              </div>
              <div
                className={`w-6 h-6 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-orange-500 ${isToday ? "" : "md:text-transparent md:group-hover:text-orange-600"} hover:bg-orange-100 active:scale-95 touch-manipulation`}
                onClick={() => handleToggle(false)}
              >
                <X className="w-4 h-4 sm:w-4 sm:h-4" />
              </div>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="relative group mx-auto inline-flex">
        <button
          className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-white text-[11px] sm:text-[11px] font-medium transition-all active:scale-95 touch-manipulation ${status === true
            ? "bg-teal-500 hover:bg-teal-600 shadow-teal-200"
            : "bg-orange-500 hover:bg-orange-600 shadow-orange-200"
            } ${isReadOnly ? "opacity-40 cursor-not-allowed pointer-events-none" : "shadow-sm"}`}
          disabled={isReadOnly}
          onClick={() => setShowDelete((prev) => !prev)}
        >
          {status === true ? (
            <>
              <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              Bor
            </>
          ) : (
            <>
              <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              Yo'q
            </>
          )}
        </button>

        {/* Delete Button */}
        {!isReadOnly && attendanceId && (
          <button
            onClick={handleDelete}
            className={`absolute -top-1 -right-1 sm:-top-1.5 sm:-right-1.5 w-4 h-4 sm:w-4 sm:h-4 rounded-full bg-red-500 text-white flex items-center justify-center transition-opacity shadow-md z-10 hover:bg-red-600 touch-manipulation active:scale-90 ${showDelete ? "opacity-100" : "opacity-0"} md:opacity-0 md:group-hover:opacity-100`}
            title="Davomatni o'chirish"
          >
            <X className="w-2.5 h-2.5 sm:w-2.5 sm:h-2.5 stroke-[3]" />
          </button>
        )}
      </div>
    );
  },
);
AttendanceButton.displayName = "AttendanceButton";

// Table header
interface TableHeaderProps {
  lessons: SubjectLesson[];
  userRole: string;
  isBulkAttendanceActive: boolean;
  onBulkAttendanceSelect: (lesson: SubjectLesson) => void;
}

const TableHeader = memo(({ lessons, userRole, isBulkAttendanceActive, onBulkAttendanceSelect }: TableHeaderProps) => (
  <thead className="sticky top-0 z-30">
    {isBulkAttendanceActive && (
      <tr className="bg-white border-b">
        <th className="sticky left-0 bg-white z-40 border-r py-2" />
        {lessons.map((lesson, idx) => {
          const isFuture = isFutureLesson(lesson.date);
          const isTeacherDisabled = userRole === "TEACHER" && !isTodayLesson(lesson.date);

          return (
            <th key={`bulk-${lesson.lessonStart}-${idx}`} className="px-2 py-2 text-center bg-white border-r border-gray-50 align-middle">
              {!isFuture && !isTeacherDisabled && (
                <div className="flex justify-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-full shadow-sm border border-teal-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      onBulkAttendanceSelect(lesson);
                    }}
                    title="Shu dars uchun davomat qilish"
                  >
                    <UserCheck className="w-5 h-5" />
                  </Button>
                </div>
              )}
            </th>
          );
        })}
      </tr>
    )}
    <tr className="bg-gray-50 border-b">
      <th className="font-semibold text-gray-700 min-w-[130px] max-w-[130px] w-[130px] sm:min-w-[200px] sm:max-w-[200px] sm:w-[200px] border-r sticky left-0 bg-gray-50 z-30 px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-sm overflow-hidden">
        Nomi
      </th>
      {lessons.map((lesson, idx) => {
        const date = new Date(lesson.date);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");

        const isToday = isTodayLesson(lesson.date);
        const isTeacherDisabled = userRole === "TEACHER" && !isToday;

        return (
          <th
            key={`${lesson.date}-${lesson.lessonStart}-${idx}`}
            className={`text-center font-semibold min-w-[50px] sm:min-w-[60px] px-1 py-1 sm:py-1.5 border-r
    ${isTeacherDisabled ? "bg-gray-50" : ""}
    ${isToday ? "bg-emerald-50/50 sm:static" : ""}
  `}>
            <div className="flex flex-col items-center gap-0.5 sm:gap-0.5">
              <span
                className={`text-[8px] sm:text-[10px] ${isTeacherDisabled ? "text-gray-400" : "text-gray-600"
                  }`}>
                {day}.{month}
              </span>
              <span
                className={`text-[7px] sm:text-[9px] leading-tight ${isTeacherDisabled ? "text-gray-300" : "text-gray-500"
                  }`}>
                {lesson.lessonStart}<span className="hidden xs:inline">-dars</span><span className="xs:hidden">d.</span>
              </span>
              {isToday && (
                <span className="text-[7px] sm:text-[8px] text-emerald-600 font-medium bg-emerald-50 px-0.5 sm:px-1 py-0.5 rounded">
                  Bugun
                </span>
              )}
            </div>
          </th>
        );
      })}
    </tr>
  </thead>
));
TableHeader.displayName = "TableHeader";

// Student row
interface StudentRowProps {
  student: Student;
  lessons: SubjectLesson[];
  attendanceMap: Map<string, { status: AttendanceStatus; id: number | null }>;
  onToggle: (studentId: number, lessonId: number, lessonStart: number, isPresent: boolean) => void;
  onDelete: (attendanceId: number, studentId: number, lessonId: number, lessonStart: number) => void;
  isLoading: (studentId: number, lessonId: number, lessonStart: number) => boolean;
  userRole: string;
}

const StudentRow = memo(
  ({
    student,
    lessons,
    attendanceMap,
    onToggle,
    onDelete,
    isLoading,
    userRole,
  }: StudentRowProps) => {
    const avatarFallback = student.fullname?.charAt(0).toUpperCase() || "?";
    const shortName = useMemo(() => {
      if (student.fullname.length <= 14) return student.fullname;
      return student.fullname.substring(0, 14) + "...";
    }, [student.fullname]);

    return (
      <tr className="border-b hover:bg-gray-50">
        <td className="font-medium border-r sticky left-0 bg-white hover:bg-gray-50 active:bg-gray-100 z-20 px-2 sm:px-3 py-2 min-w-[130px] max-w-[130px] w-[130px] sm:min-w-[200px] sm:max-w-[200px] sm:w-[200px] overflow-hidden">
          <div className="flex items-center gap-1.5 sm:gap-3 w-full">
            <div className="w-6 h-6 sm:w-9 sm:h-9 rounded-full bg-gray-200 flex items-center justify-center text-[10px] sm:text-sm font-medium text-gray-600 flex-shrink-0">
              {avatarFallback}
            </div>
            <div className="flex-1 min-w-0 overflow-hidden">
              <span className="text-gray-700 font-medium text-[11px] sm:text-sm truncate block" title={student.fullname}>
                {window.innerWidth <= 640 ? shortName : student.fullname}
              </span>
            </div>
          </div>
        </td>
        {lessons.map((lesson, idx) => {
          const isFuture = isFutureLesson(lesson.date);
          const isToday = isTodayLesson(lesson.date);
          const key = `${student.id}-${lesson.id}-${lesson.lessonStart}`;
          const record = attendanceMap.get(key);
          const status = record ? record.status : null;
          const attendanceId = record ? record.id : null;

          // Disable for TEACHER role if not today
          const isTeacherDisabled = userRole === "TEACHER" && !isToday;
          const disabled = isFuture || isTeacherDisabled;

          return (
            <td
              key={`${key}-${idx}`}
              className={`text-center border-r px-0.5 sm:px-2 py-1.5 sm:py-2
    ${isTeacherDisabled ? "bg-gray-50" : ""}
    ${isToday ? "bg-emerald-50/30 sm:static" : ""}
  `}>
              <AttendanceButton
                status={status}
                studentId={student.id}
                onToggle={onToggle}
                onDelete={onDelete}
                attendanceId={attendanceId}
                lessonId={lesson.id}
                date={lesson.date}
                lessonStart={lesson.lessonStart}
                isLoading={isLoading(student.id, lesson.id, lesson.lessonStart)}
                disabled={disabled}
                isToday={isToday}
              />
            </td>
          );
        })}
      </tr>
    );
  },
);
StudentRow.displayName = "StudentRow";

// Main component
interface AttandanceTableSchlCreatorProps {
  currentDate?: string;
  classId: string;
  classData?: any;
}

const AttandanceTableSchlCreator = ({
  currentDate,
  classData,
  classId,
}: AttandanceTableSchlCreatorProps) => {
  const { branchId, user } = useAuth();
  const userRole = user?.role;
  const [markAllModalOpen, setMarkAllModalOpen] = useState(false);
  const [createBulkSchoolAttendance, { isLoading: isBulkSubmitting }] = useCreateBulkSchoolAttendanceMutation();
  const [isBulkAttendanceActive, setIsBulkAttendanceActive] = useState(false);
  const [selectedBulkLesson, setSelectedBulkLesson] = useState<SubjectLesson | null>(null);

  // Get subjects based on user role
  const { data: teacherSubjectsResponse, isLoading: isLoadingTeacherSubjects } =
    useGetClassByIdTeacherQuery(+classId, {
      skip: !classId || userRole !== "TEACHER", // Only fetch for TEACHER role
    });

  // 1. Fetch subjects for TEACHER role
  const { data: classDetailsData } = useGetClassByIdQuery(+classId, {
    skip: !classId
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
      return teacherSubjectsResponse.map((item: any) => ({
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

  // Birinchi fanni avtomatik tanlash
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(
    null,
  );

  const currentSubjectId =
    selectedSubjectId || (subjects.length > 0 ? subjects[0].id : null);

  // Granular loading state
  const [loadingKeys, setLoadingKeys] = useState<Set<string>>(new Set());

  const isCellLoading = useCallback((studentId: number, lessonId: number, lessonStart: number) => {
    return loadingKeys.has(`${studentId}-${lessonId}-${lessonStart}`);
  }, [loadingKeys]);

  // Loading keys logic for creating
  const toggleLoading = (key: string, isLoading: boolean) => {
    setLoadingKeys(prev => {
      const next = new Set(prev);
      if (isLoading) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  // Extract subjects based on role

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
  const {
    data: studentsResponse,
    isLoading: isLoadingStudents,
    refetch,
  } = useGetClassStudentsAttendanceQuery(
    {
      branchId: branchId!,
      classId: Number(classId),
      subjectId: currentSubjectId!,
      month: currentDate,
    },
    { skip: !currentSubjectId || !branchId },
  );

  const { count } = useCounterStore();

  useEffect(() => {
    if (currentSubjectId && branchId) {
      refetch();
    }
  }, [count, currentSubjectId, branchId, refetch]);

  const students = useMemo(() => {
    // Use attendance API directly — backend already excludes frozen students
    const attendanceDataList = studentsResponse?.data || [];

    return attendanceDataList
      .map((st: any) => ({
        id: st.studentId,
        fullname: st.fullname,
        attendances: st.attendances || [],
      }))
      .sort((a: any, b: any) =>
        (a.fullname || "").localeCompare(b.fullname || "", "uz")
      );
  }, [studentsResponse?.data]);

  // 4. Yo'qlama yaratish/o'chirish mutation
  const [createAttendance, { isLoading: isCreating, isError }] =
    useCreateSchoolAttendanceMutation();
  const [deleteSchoolAttendance] = useDeleteSchoolAttendanceMutation();

  // Darslarni SubjectLesson formatiga o'gartirish
  const lessons = useMemo<SubjectLesson[]>(() => {
    return monthlyLessons.map((lesson: any, idx: number) => ({
      id: idx + 1,
      name: subjects.find((s) => s.id === lesson.subjectId)?.name || "Unknown",
      date: new Date(lesson.date).toISOString().split("T")[0],
      lessonStart: lesson.lessonStart,
      subjectId: lesson.subjectId,
    }));
  }, [monthlyLessons, subjects]);

  // Yo'qlama ma'lumotlarini Map ga joylashtirish
  const attendanceMap = useMemo(() => {
    const map = new Map<string, { status: AttendanceStatus; id: number | null }>();

    students.forEach((student: any) => {
      student.attendances?.forEach((attendance: any) => {
        const attendDate = new Date(attendance.attendDate)
          .toISOString()
          .split("T")[0];
        const lesson = lessons.find(
          (l) =>
            l.date === attendDate && l.lessonStart === attendance.lessonStart,
        );

        if (lesson) {
          // Use the correct student ID for the key
          const studentId = student.id || student.studentId;
          const key = `${studentId}-${lesson.id}-${attendance.lessonStart}`;
          // For School, it usually has isPresent. The backend might store it as RECORDED_ADMIN, etc, but returns `isPresent`
          map.set(key, { status: attendance.isPresent ?? null, id: attendance.id });
        }
      });
    });

    return map;
  }, [students, lessons]);

  const handleToggleAttendance = useCallback(
    async (studentId: number, lessonId: number, lessonStart: number, isPresent: boolean) => {
      if (!branchId || !classId || !currentSubjectId) return;

      const lesson = lessons.find((l) => l.id === lessonId);
      if (!lesson) return;

      const key = `${studentId}-${lessonId}-${lessonStart}`;
      if (isFutureLesson(lesson.date)) {
        toast.warning("Kelajakdagi darsga yo'qlama qilib bo'lmaydi");
        return;
      }

      // Check if user is TEACHER and trying to mark attendance for non-today date
      if (userRole === "TEACHER" && !isTodayLesson(lesson.date)) {
        toast.warning(
          "O'qituvchi faqat bugungi kun uchun yo'qlama qilishi mumkin",
        );
        return;
      }

      try {
        toggleLoading(key, true);
        await createAttendance({
          studentId,
          subjectId: currentSubjectId,
          classId: Number(classId),
          lessonStart,
          attendDate: lesson.date,
          branchId,
          isPresent,
        }).unwrap();

        // Refresh attendance data
        toast.success(`${isPresent ? "Bor" : "Yo'q"} qilindi`);
        refetch();
      } catch (error: any) {
        const message =
          error?.data?.message || error?.message || "Xatolik yuz berdi";
        toast.error(message);
      } finally {
        toggleLoading(key, false);
      }
    },
    [
      branchId,
      classId,
      currentSubjectId,
      lessons,
      createAttendance,
      userRole,
      refetch,
    ],
  );

  const handleDeleteAttendance = useCallback(
    async (attendanceId: number, studentId: number, lessonId: number, lessonStart: number) => {
      const key = `${studentId}-${lessonId}-${lessonStart}`;
      try {
        toggleLoading(key, true);
        await deleteSchoolAttendance({
          branchId: Number(branchId),
          schoolAttendanceId: attendanceId,
        }).unwrap();
        toast.success("Davomat o'chirildi");
        refetch();
      } catch (error: any) {
        console.error("Delete Error:", error);
        toast.error("Davomatni o'chirishda xatolik");
      } finally {
        toggleLoading(key, false);
      }
    },
    [branchId, deleteSchoolAttendance, refetch]
  );

  const todayLessons = useMemo(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return lessons.filter(l => l.date === today);
  }, [lessons]);

  const handleMarkAllSubmit = async (
    attendanceData: { studentId: number; lessonStart: number; isPresent: boolean }[]
  ) => {
    if (!branchId || !classId || !currentSubjectId) return;
    if (attendanceData.length === 0) return;

    try {
      // Modal faqat bitta dars uchun data qaytaradi
      const lessonStart = attendanceData[0].lessonStart;
      const theLesson = selectedBulkLesson
        ? selectedBulkLesson
        : lessons.find(l => l.lessonStart === lessonStart && isTodayLesson(l.date));

      if (!theLesson) {
        toast.warning("Dars topilmadi");
        return;
      }

      const payload = {
        students: attendanceData.map(d => ({ studentId: d.studentId, isPresent: d.isPresent })),
        subjectId: currentSubjectId,
        classId: Number(classId),
        lessonStart: theLesson.lessonStart,
        attendDate: theLesson.date,
        branchId: Number(branchId),
      };

      await createBulkSchoolAttendance(payload).unwrap();
      toast.success("Davomat muvaffaqiyatli belgilandi!");
      refetch();
      setMarkAllModalOpen(false);
    } catch (error: any) {
      console.error("Bulk Attendance Error:", error);
      toast.error(error?.data?.message || "Bulk davomatda xatolik");
    }
  };

  // Auto-scroll to today's column
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollContainerRef.current || lessons.length === 0) return;
    const todayIndex = lessons.findIndex((l) => isTodayLesson(l.date));
    if (todayIndex === -1) return;

    // Each column is ~50px on mobile, ~60px on desktop; offset by sticky name column (~140px on mobile, ~200px on desktop)
    const columnWidth = window.innerWidth <= 640 ? 50 : 60;
    const nameColumnWidth = window.innerWidth <= 640 ? 140 : 200;
    const scrollTo = todayIndex * columnWidth - (scrollContainerRef.current.clientWidth - nameColumnWidth) / 2 + columnWidth / 2;

    requestAnimationFrame(() => {
      scrollContainerRef.current?.scrollTo({ left: Math.max(0, scrollTo), behavior: "smooth" });
    });
  }, [lessons, isLoadingLessons, isLoadingStudents]);

  // Agar classData bo'lmasa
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
  if (isLoadingLessons || isLoadingStudents) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          Ma'lumotlar yuklanmoqda...
        </div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          O'quvchilar topilmadi
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Subjects filter */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
        {subjects.map((subject) => (
          <Button
            key={subject.id}
            onClick={() => setSelectedSubjectId(subject.id)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium text-xs sm:text-sm whitespace-nowrap transition-colors ${currentSubjectId === subject.id
              ? ""
              : "bg-white text-gray-700 hover:bg-gray-50 border"
              }`}>
            {subject.name}
          </Button>
        ))}
      </div>

      {/* Stats and role indicator */}
      <div className="flex justify-between items-center mb-3">
        <div className="text-xs sm:text-sm text-gray-600">
          {subjects.find((s) => s.id === currentSubjectId)?.name}:{" "}
          {lessons.length} ta dars
        </div>
        {(userRole === "TEACHER" || userRole === "ADMIN" || userRole === "CREATOR") && (
          <Button
            onClick={() => {
              if (userRole === "TEACHER") {
                setSelectedBulkLesson(null);
                setMarkAllModalOpen(true);
              } else {
                setIsBulkAttendanceActive(!isBulkAttendanceActive);
              }
            }}
            className={userRole === "TEACHER" ? "bg-teal-500 hover:bg-teal-600 text-white gap-2 h-9 text-xs sm:text-sm" : `gap-2 h-9 text-xs sm:text-sm ${isBulkAttendanceActive ? "bg-red-500 hover:bg-red-600 text-white" : "bg-teal-500 hover:bg-teal-600 text-white"}`}
          >
            {userRole !== "TEACHER" && isBulkAttendanceActive ? <X className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            {userRole === "TEACHER" ? "Barchasi keldi" : (isBulkAttendanceActive ? "Bekor qilish" : "Tezkor davomat")}
          </Button>
        )}
      </div>

      {/* Table */}
      {lessons.length === 0 ? (
        <div className="w-full flex items-center justify-center p-6 sm:p-8">
          <div className="text-gray-500 text-sm sm:text-base">
            Bu oyda darslar topilmadi
          </div>
        </div>
      ) : (
        <div className="bg-white sm:rounded-lg sm:shadow-sm sm:border">
          <div ref={scrollContainerRef} className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle">
              <table className="min-w-full border-y sm:border-0">
                <TableHeader
                  lessons={lessons}
                  userRole={userRole}
                  isBulkAttendanceActive={isBulkAttendanceActive}
                  onBulkAttendanceSelect={(lesson) => {
                    setSelectedBulkLesson(lesson);
                    setMarkAllModalOpen(true);
                  }}
                />
                <tbody>
                  {students.map((student: any) => (
                    <StudentRow
                      key={student.id}
                      student={{
                        id: student.id || student.studentId,
                        fullname: student.fullname,
                        photo: null,
                        status: student.status,
                        classStatus: student.classStatus
                      }}
                      lessons={lessons}
                      attendanceMap={attendanceMap}
                      onToggle={handleToggleAttendance}
                      onDelete={handleDeleteAttendance}
                      isLoading={isCellLoading}
                      userRole={userRole}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Mark All Present Modal */}
      <MarkAllPresentSchoolModal
        open={markAllModalOpen}
        onOpenChange={(op) => {
          setMarkAllModalOpen(op);
          if (!op && isBulkAttendanceActive) setSelectedBulkLesson(null);
        }}
        students={students.map(s => ({
          id: s.id,
          fullname: s.fullname,
          photo: s.photo,
          status: s.status
        }))}
        todayLessons={selectedBulkLesson ? [selectedBulkLesson] : todayLessons}
        currentDate={selectedBulkLesson ? new Date(selectedBulkLesson.date).toISOString() : new Date().toISOString()}
        onSubmit={handleMarkAllSubmit}
        isLoading={isBulkSubmitting}
      />
    </div>
  );
};

export default memo(AttandanceTableSchlCreator);
