import React, { memo, useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, X } from "lucide-react";
import { useGetClassByIdQuery } from "@/features/classes/classApi";
import {
  useGetSchoolAttendanceDaysBySubjectQuery,
  useGetSchoolAttendanceListQuery,
  useCreateSchoolAttendanceMutation,
  useDeleteSchoolAttendanceMutation,
} from "@/features/attendance/attendanceApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { isFutureDate, canMarkAttendance } from "@/lib/helpers/attendance";

type AttendanceStatus = boolean | null;

interface SubjectLesson {
  lessonStart: number;
  id: number;
  name: string;
}

interface Student {
  id: number;
  fullname: string;
  photo?: string | null;
  status?: string;
  classStatus?: string;
}

interface AttendanceRecord {
  id: number;
  isPresent: boolean;
  status: AttendanceStatus;
  lessonStart: number;
  student: { id: number };
  subject: { id: number };

}

// Attendance button
interface AttendanceButtonProps {
  status: AttendanceStatus;
  studentId: number;
  lessonId: number;
  lessonStart: number;
  onToggle: (studentId: number, lessonId: number, lessonStart: number, isPresent: boolean) => void;
  onDelete: (attendanceId: number, studentId: number, lessonId: number, lessonStart: number) => void;
  attendanceId: number | null;
  isLoading: boolean;
  currentDate: string;
}

const AttendanceButton = memo(
  ({
    status,
    studentId,
    lessonId,
    lessonStart,
    onToggle,
    isLoading,
    currentDate,
    onDelete,
    attendanceId,
  }: AttendanceButtonProps) => {
    const [showDelete, setShowDelete] = useState(false);

    const isFuture = isFutureDate(currentDate);
    const isReadOnly = isFuture || isLoading;

    const handleToggle = (isPresent: boolean) => {
      if (isReadOnly) return;
      onToggle(studentId, lessonId, lessonStart, isPresent);
    };

    const handleDelete = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isReadOnly || !attendanceId || !onDelete) return;
      onDelete(attendanceId, studentId, lessonId, lessonStart);
    };

    if (status === null) {
      return (
        <div
          className={`group flex items-center mx-auto gap-0.5 border border-gray-300 rounded-full p-0.5 bg-white hover:border-gray-400 transition-all w-[60px] h-8 ${isReadOnly ? "opacity-40 cursor-not-allowed pointer-events-none" : ""}`}
        >
          {isLoading ? (
            <div className="w-full flex items-center justify-center text-gray-500 text-xs">
              ...
            </div>
          ) : isFuture ? (
            <div className="w-full flex items-center justify-center text-gray-400 text-xs">
              -
            </div>
          ) : (
            <>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-teal-500 md:text-transparent md:group-hover:text-teal-600 hover:bg-teal-100 active:scale-95 touch-manipulation`}
                onClick={() => handleToggle(true)}
              >
                <Check className="w-4 h-4" />
              </div>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-orange-500 md:text-transparent md:group-hover:text-orange-600 hover:bg-orange-100 active:scale-95 touch-manipulation`}
                onClick={() => handleToggle(false)}
              >
                <X className="w-4 h-4" />
              </div>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="relative group mx-auto inline-flex">
        <button
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-medium transition-all active:scale-95 touch-manipulation ${status === true
            ? "bg-teal-500 hover:bg-teal-600 shadow-teal-200"
            : "bg-orange-500 hover:bg-orange-600 shadow-orange-200"
            } ${isReadOnly ? "opacity-40 cursor-not-allowed pointer-events-none" : "shadow-sm"}`}
          disabled={isReadOnly}
          onClick={() => setShowDelete((prev) => !prev)}
        >
          {status === true ? (
            <>
              <Check className="w-4 h-4" />
              Bor
            </>
          ) : (
            <>
              <X className="w-4 h-4" />
              Yo'q
            </>
          )}
        </button>

        {/* Delete Button */}
        {!isReadOnly && attendanceId && onDelete && (
          <button
            onClick={handleDelete}
            className={`absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center transition-opacity shadow-md z-10 hover:bg-red-600 touch-manipulation active:scale-90 ${showDelete ? "opacity-100" : "opacity-0"} md:opacity-0 md:group-hover:opacity-100`}
            title="Davomatni o'chirish"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }
);

AttendanceButton.displayName = "AttendanceButton";

// Table header
interface TableHeaderProps {
  lessons: SubjectLesson[];
}

const TableHeader = memo(({ lessons }: TableHeaderProps) => (
  <thead>
    <tr className="bg-gray-50 border-b">
      <th className="font-semibold text-gray-700 min-w-[180px] sm:min-w-[240px] border-r sticky left-0 bg-gray-50 z-10 px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm">
        Nomi
      </th>
      {lessons.map((lesson, idx) => (
        <th
          key={`${lesson.id}-${lesson.lessonStart}-${idx}`}
          className="text-center font-semibold text-gray-700 min-w-[70px] sm:min-w-[100px] px-1  py-2 border-r">
          <div className="flex flex-col items-center gap-0.5 sm:gap-1">
            <div className="flex items-center gap-1 sm:gap-2">
              <input
                type="checkbox"
                className="w-3 h-3 sm:w-4 sm:h-4 rounded"
              />
              <span
                className="text-[10px] sm:text-xs truncate max-w-[50px] sm:max-w-[80px]"
                title={lesson.name}>
                {lesson.name}
              </span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-gray-500">
              {lesson.lessonStart}-dars
            </span>
          </div>
        </th>
      ))}
    </tr>
  </thead>
));

TableHeader.displayName = "TableHeader";

// Student row
interface StudentRowProps {
  student: Student;
  lessons: SubjectLesson[];
  attendanceMap: Map<string, { status: AttendanceStatus; id: number | null }>;
  onToggle: (studentId: number, subjectId: number, lessonStart: number, isPresent: boolean) => void;
  onDelete: (attendanceId: number, studentId: number, subjectId: number, lessonStart: number) => void;
  isLoading: (studentId: number, lessonId: number, lessonStart: number) => boolean;
  currentDate: string;
  onStudentClick: (studentId: number, status?: string) => void;
}

const StudentRow = memo(
  ({
    student,
    lessons,
    attendanceMap,
    onToggle,
    onDelete,
    isLoading,
    currentDate,
    onStudentClick,
  }: StudentRowProps) => {
    const avatarFallback = student.fullname?.charAt(0).toUpperCase() || "?";
    const isDeleted = student.status === 'DELETE' || student.classStatus === 'DELETE';

    return (
      <tr className="border-b hover:bg-gray-50">
        <td className="font-medium border-r sticky left-0 bg-white hover:bg-gray-50 active:bg-gray-100 z-10 px-2 sm:px-3 py-2">
          <div
            className={`flex items-center gap-2 sm:gap-3 ${!isDeleted ? 'cursor-pointer' : ''}`}
            onClick={() => !isDeleted && onStudentClick(student.id, student.status)}
          >
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs sm:text-sm font-medium text-gray-600 flex-shrink-0">
              {avatarFallback}
            </div>
            <div className="flex flex-col">
              <span
                className={`text-xs sm:text-sm truncate font-medium max-[750px]:max-w-[140px] ${isDeleted
                    ? 'text-gray-400'
                    : 'text-gray-700 hover:text-teal-600 hover:underline'
                  }`}
                title={student.fullname}
              >
                {student.fullname}
              </span>
            </div>
          </div>
        </td>
        {lessons.map((lesson, idx) => {
          const key = `${student.id}-${lesson.id}-${lesson.lessonStart}`;
          const record = attendanceMap.get(key);
          const status = record ? record.status : null;
          const attendanceId = record ? record.id : null;

          return (
            <td
              key={`${key}-${idx}`}
              className="text-center border-r px-1 sm:px-2 py-2">
              <AttendanceButton
                status={status}
                studentId={student.id}
                lessonId={lesson.id}
                lessonStart={lesson.lessonStart}
                onToggle={onToggle}
                onDelete={onDelete}
                attendanceId={attendanceId}
                isLoading={isLoading(student.id, lesson.id, lesson.lessonStart)}
                currentDate={currentDate}
              />
            </td>
          );
        })}
      </tr>
    );
  }
);

StudentRow.displayName = "StudentRow";

// Asosiy komponent
interface AttendanceTableSchlProps {
  currentDate: string;
  classData: {
    id: number;
    classLatter: string;
    classNumber: number;
  };
}

const AttendanceTableSchl = ({
  currentDate,
  classData,
}: AttendanceTableSchlProps) => {
  const { id: classId, classLatter, classNumber } = classData;
  const { branchId } = useAuth();
  const navigate = useNavigate();

  const handleStudentClick = useCallback((studentId: number) => {
    navigate(`/students/${studentId}`);
  }, [navigate]);
  const className = `${classNumber}${classLatter}`;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Granular loading state
  const [loadingKeys, setLoadingKeys] = useState<Set<string>>(new Set());

  const isCellLoading = (studentId: number, lessonId: number, lessonStart: number) => {
    return loadingKeys.has(`${studentId}-${lessonId}-${lessonStart}`);
  };

  const toggleLoading = (key: string, isLoading: boolean) => {
    setLoadingKeys(prev => {
      const next = new Set(prev);
      if (isLoading) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  // 1. O'quvchilar API (classId orqali) - includes frozen
  const { data: classDetailData, isLoading: studentsLoading } = useGetClassByIdQuery(
    classId,
    { skip: !classId }
  );

  // 2. Shu kungi darslar
  const { data: lessonsData, isLoading: lessonsLoading } =
    useGetSchoolAttendanceDaysBySubjectQuery({
      branchId,
      date: currentDate,
      className,
    });

  // 3. Yo'qlama holati
  const { data: attendanceData, isLoading: attendanceLoading } =
    useGetSchoolAttendanceListQuery({
      branchId,
      date: currentDate,
      classId,
    });

  // 4. Yo'qlama yaratish mutation
  const [createAttendance, { isLoading: isCreating }] =
    useCreateSchoolAttendanceMutation();

  // 5. Davomat o'chirish mutation
  const [deleteSchoolAttendance] = useDeleteSchoolAttendanceMutation();

  // O'quvchilar ro'yxati
  const students: Student[] = useMemo(() => {
    if (!classDetailData) return [];

    // Normalize data similar to ClassInfoCard
    const data = Array.isArray(classDetailData) ? classDetailData[0] : classDetailData;
    const rawStudents = data?.classStudents || data?.students || [];


    return rawStudents
      .filter((st: any) => st.status !== 'EXITE' && st.status !== 'INACTIVE' && st.status !== 'DELETE')
      .map((st: any) => ({
        id: st.id || st.studentId,
        fullname: st.fullname,
        photo: st.photo,
        status: st.status,
        classStatus: st.classStatus
      }));
  }, [classDetailData]);

  // Darslar ro'yxati
  const lessons: SubjectLesson[] = useMemo(
    () => lessonsData?.data || [],
    [lessonsData]
  );

  // Yo'qlama map
  const attendanceMap = useMemo(() => {
    const map = new Map<string, { status: AttendanceStatus; id: number | null }>();
    const records: AttendanceRecord[] = attendanceData?.attendance || [];

    records.forEach((record) => {
      const key = `${record.student.id}-${record.subject.id}-${record.lessonStart}`;
      // For School, it usually has isPresent. The backend might store it as RECORDED_ADMIN, etc, but returns `isPresent`
      map.set(key, { status: record.isPresent ?? null, id: record.id });
    });

    return map;
  }, [attendanceData]);

  const handleToggleAttendance = useCallback(
    async (studentId: number, subjectId: number, lessonStart: number, isPresent: boolean) => {
      if (!canMarkAttendance(currentDate)) {
        toast.error("Kelajak sanalar uchun davomat qilib bo'lmaydi");
        return;
      }
      const key = `${studentId}-${subjectId}-${lessonStart}`;
      try {
        toggleLoading(key, true);
        await createAttendance({
          studentId,
          subjectId,
          classId: Number(classId),
          lessonStart,
          attendDate: currentDate,
          branchId,
          isPresent,
        }).unwrap();
        toast.success(`${isPresent ? "Bor" : "Yo'q"} qilindi`);
      } catch (error: any) {
        const message =
          error?.data?.message || error?.message || " xatolik yuz berdi";

        toast.error(message);
        setErrorMessage(message);
      } finally {
        toggleLoading(key, false);
      }
    },
    [createAttendance, classId, currentDate, branchId]
  );

  // Davomatni o'chirish
  const handleDeleteAttendance = useCallback(
    async (attendanceId: number, studentId: number, subjectId: number, lessonStart: number) => {
      const key = `${studentId}-${subjectId}-${lessonStart}`;
      try {
        toggleLoading(key, true);
        await deleteSchoolAttendance({
          branchId: Number(branchId),
          schoolAttendanceId: Number(attendanceId),
        }).unwrap();
        toast.success("Davomat o'chirildi");
      } catch (error: any) {
        console.error("Delete Error:", error);
        toast.error("Davomatni o'chirishda xatolik");
      } finally {
        toggleLoading(key, false);
      }
    },
    [branchId, deleteSchoolAttendance]
  );

  // Loading holati
  const isLoading = studentsLoading || lessonsLoading || attendanceLoading;

  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">Yuklanmoqda...</div>
      </div>
    );
  }

  // Bo'sh holatlar
  if (students.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          O'quvchilar topilmadi
        </div>
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">
          Bu kunga darslar topilmadi
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="bg-white sm:rounded-lg sm:shadow-sm sm:border">
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <table className="min-w-full border-y sm:border-0">
              <TableHeader lessons={lessons} />
              <tbody>
                {students.map((student) => (
                  <StudentRow
                    key={student.id}
                    student={student}
                    lessons={lessons}
                    attendanceMap={attendanceMap}
                    onToggle={handleToggleAttendance}
                    onDelete={handleDeleteAttendance}
                    isLoading={isCellLoading}
                    currentDate={currentDate}
                    onStudentClick={handleStudentClick}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(AttendanceTableSchl);
