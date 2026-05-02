import React, { memo, useEffect, useMemo, useRef } from "react";
import { useGetClassByIdQuery } from "@/features/classes/classApi";
import { useGetSchoolAttendanceDaysBySubjectQuery } from "@/features/attendance/attendanceApi";
import { useAuth } from "@/contexts/AuthContext";
import { useGetSchoolCoinsQuery } from "@/features/coin-category/coinApi";
import { CirclePlus, CircleMinus } from "lucide-react";
import MinusCoinTable from "@/components/coin_modals/MinusCoinTable";
import PlusCoinTable from "@/components/coin_modals/PlusCoinTable";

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

// API dan keladigan format
interface CoinSubjectFromAPI {
  name: string;
  coinCount: number;
  lessonStart: number;
}

interface CoinStudentFromAPI {
  fullname: string;
  photo?: string | null;
  subjects: CoinSubjectFromAPI[];
}

// Table Header
interface TableHeaderProps {
  lessons: SubjectLesson[];
}

const TableHeader = memo(({ lessons, isToday }: { lessons: SubjectLesson[]; isToday: boolean }) => (
  <thead className="sticky top-0 z-10">
    <tr className="bg-[#F9FAFB] border-b border-gray-100">
      <th className="font-semibold text-[#667085] min-w-[120px] sm:min-w-[200px] border-r border-gray-100 sticky left-0 bg-[#F9FAFB] z-20 px-2 sm:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs uppercase tracking-wider">
        Nomi
      </th>
      {lessons.map((lesson, idx) => (
        <th
          key={`${lesson.id}-${lesson.lessonStart}-${idx}`}
          className={`text-center font-semibold min-w-[80px] sm:min-w-[100px] px-1 sm:px-2 py-2 sm:py-4 border-r border-gray-50/50 ${isToday ? "bg-[#F2FBF7]" : "bg-[#F9FAFB]"
            }`}>
          <div className="flex flex-col items-center gap-0.5 sm:gap-1">
            <span
              className={`text-[10px] sm:text-[11px] font-medium tracking-wide truncate max-w-[60px] sm:max-w-none ${isToday ? "text-[#2E90FA]" : "text-[#667085]"
                }`}
              title={lesson.name}>
              {lesson.name}
            </span>
            <span className={`text-xs sm:text-[15px] font-medium ${isToday ? "text-[#101828]" : "text-[#475467]"
              }`}>
              {lesson.lessonStart}-dars
            </span>
          </div>
        </th>
      ))}
    </tr>
  </thead>
));

TableHeader.displayName = "TableHeader";

// Coin Cell
interface CoinCellProps {
  coinValue: number;
  studentId: number;
  subjectId: number;
  lessonStart: number;
  isDeleted?: boolean;
}

const CoinCell = memo(
  ({ coinValue, studentId, subjectId, lessonStart, isDeleted }: CoinCellProps) => {
    return (
      <div className="flex items-center justify-center gap-1 sm:gap-2 animate-in fade-in duration-200">
        <div className={`transition-all active:scale-95 text-[#F04438] hover:text-[#D92D20] cursor-pointer p-0.5 touch-manipulation ${isDeleted ? 'opacity-30 pointer-events-none cursor-not-allowed' : ''}`}>
          <MinusCoinTable
            type="schoolStudent"
            subjectId={subjectId}
            lessonStart={lessonStart}
            id={studentId}
            icon={<CircleMinus className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={1.5} />}
          />
        </div>

        <span
          className={`text-xs sm:text-sm font-bold min-w-[12px] sm:min-w-[14px] text-center ${coinValue === 0
            ? "text-[#D0D5DD]"
            : coinValue > 0
              ? "text-[#2E90FA]"
              : "text-[#F04438]"
            } ${isDeleted ? 'text-gray-400' : ''}`}>
          {coinValue}
        </span>

        <div className={`transition-all active:scale-95 text-[#12B76A] hover:text-[#039855] cursor-pointer p-0.5 touch-manipulation ${isDeleted ? 'opacity-30 pointer-events-none cursor-not-allowed' : ''}`}>
          <PlusCoinTable
            type="schoolStudent"
            subjectId={subjectId}
            id={studentId}
            lessonStart={lessonStart}
            icon={<CirclePlus className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={1.5} />}
          />
        </div>
      </div>
    );
  }
);

CoinCell.displayName = "CoinCell";

// Student Row
interface StudentRowProps {
  student: Student;
  lessons: SubjectLesson[];
  coinsMap: Map<string, number>;
  isToday: boolean;
}

const StudentRow = memo(({ student, lessons, coinsMap, isToday }: StudentRowProps) => {
  const avatarFallback = student.fullname?.charAt(0).toUpperCase() || "?";
  const isDeleted = student.status === "DELETE";

  const getCoinValue = (subjectName: string, lessonStart: number) => {
    // Key: "studentFullname-subjectName-lessonStart"
    const key = `${student.fullname}-${subjectName}-${lessonStart}`;
    return coinsMap.get(key) || 0;
  };

  return (
    <tr className="border-b hover:bg-gray-50 active:bg-gray-100 transition-colors">
      <td className="font-medium border-r sticky left-0 bg-white z-10 px-2 sm:px-4 py-2 sm:py-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center text-[10px] sm:text-xs font-medium text-gray-600">
            {avatarFallback}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[#101828] font-medium truncate text-xs sm:text-sm">
              {student.fullname}
            </span>
            {isDeleted ? (
              <span className="text-[10px] text-red-500 font-medium bg-red-50 px-1 rounded w-fit">
                O'chirilgan
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] text-[#667085] hidden sm:block">
                O'quvchi
              </span>
            )}
          </div>
        </div>
      </td>
      {lessons.map((lesson, idx) => {
        const coinValue = getCoinValue(lesson.name, lesson.lessonStart);

        return (
          <td
            key={`${lesson.id}-${lesson.lessonStart}-${idx}`}
            className={`text-center border-r px-0 py-0 h-[52px] sm:h-[64px] min-w-[80px] sm:min-w-[100px] border-gray-50 transition-colors ${isToday ? "bg-[#F2FBF7]" : ""
              }`}>
            <div className="flex items-center justify-center h-full w-full">
              <CoinCell
                coinValue={coinValue}
                studentId={student.id}
                subjectId={lesson.id}
                lessonStart={lesson.lessonStart}
                isDeleted={isDeleted}
              />
            </div>
          </td>
        );
      })}
    </tr >
  );
});

StudentRow.displayName = "StudentRow";

// Main Component
interface CoinTableSchlProps {
  currentDate: string;
  classData: {
    id: number;
    classLatter: string;
    classNumber: number;
  };
}

const CoinTableSchl = ({ currentDate, classData }: CoinTableSchlProps) => {
  const { id: classId, classLatter, classNumber } = classData;
  const { branchId } = useAuth();
  const className = `${classNumber}${classLatter}`;

  // 1. O'quvchilar - Use getClassByIdQuery to get status field
  const { data: classDetailData, isLoading: studentsLoading } =
    useGetClassByIdQuery(classId, { skip: !classId });

  const students: Student[] = useMemo(() => {
    if (!classDetailData) return [];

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

  // 2. Darslar
  const { data: lessonsData, isLoading: lessonsLoading } =
    useGetSchoolAttendanceDaysBySubjectQuery({
      branchId,
      date: currentDate,
      className,
    });

  // 3. Coinlar
  const { data: coinsData, isLoading: coinsLoading } = useGetSchoolCoinsQuery({
    classId,
    date: currentDate,
  });


  const lessons: SubjectLesson[] = useMemo(
    () => lessonsData?.data || [],
    [lessonsData]
  );

  // Coins map: "fullname-subjectName-lessonStart" -> coinCount
  const coinsMap = useMemo(() => {
    const map = new Map<string, number>();
    const coinStudents: CoinStudentFromAPI[] = coinsData?.students || [];

    coinStudents.forEach((student) => {
      student.subjects?.forEach((subject) => {
        // Key: studentning fullname + fan nomi + lessonStart
        const key = `${student.fullname}-${subject.name}-${subject.lessonStart}`;
        map.set(key, subject.coinCount);
      });
    });

    return map;
  }, [coinsData]);

  const isToday = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    return currentDate === todayStr;
  }, [currentDate]);

  // Auto-scroll to today's lesson column
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollContainerRef.current || lessons.length === 0 || !isToday) return;
    // Scroll to the middle of the table so today's lessons are visible
    const nameColumnWidth = window.innerWidth <= 640 ? 120 : 200;
    const columnWidth = window.innerWidth <= 640 ? 80 : 100;
    const centerIndex = Math.floor(lessons.length / 2);
    const scrollTo = centerIndex * columnWidth - (scrollContainerRef.current.clientWidth - nameColumnWidth) / 2 + columnWidth / 2;

    requestAnimationFrame(() => {
      scrollContainerRef.current?.scrollTo({ left: Math.max(0, scrollTo), behavior: "smooth" });
    });
  }, [lessons, isToday]);

  const isLoading = studentsLoading || lessonsLoading || coinsLoading;

  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center p-6 sm:p-8">
        <div className="text-gray-500 text-sm sm:text-base">Yuklanmoqda...</div>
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
        <div ref={scrollContainerRef} className="overflow-x-auto -mx-3 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <table className="min-w-full border-collapse">
              <TableHeader lessons={lessons} isToday={isToday} />
              <tbody>
                {students.map((student) => (
                  <StudentRow
                    key={student.id}
                    student={student}
                    lessons={lessons}
                    coinsMap={coinsMap}
                    isToday={isToday}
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

export default memo(CoinTableSchl);
