import StudentCards from "@/modes/private-school/apps/studentApp/StudentCards";
import StudentCardsSchool from "@/modes/private-school/apps/studentApp/StudentCardsSchool";
import React, { useMemo, useState } from "react";
import SingleStudentAttendanceCalendar from "./SingleStudentAttendanceCalendar";
import StudentAppHeader from "./StudentAppTeacher";
import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentByIdQuery, useGetSchoolStudentByIdQuery } from "@/features/student/studentApi";
import { useGetStudentAttendanceQuery } from "@/features/attendance/attendanceApi";
import { useGetProfileQuery } from "@/features/user/userApi";
import { Card } from "@/components/ui/card";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import StudentSubjectAttendanceSchl from "@/modes/private-school/apps/_components/students/StudentSubjectAttendanceSchl";
import { useTranslation } from "react-i18next";

const _monthNamesTemplate = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"
];

export default function DashboardStudent() {
  const { t } = useTranslation();

  const monthNamesUz = _monthNamesTemplate.map(m => t(m));

  const { userId, branchId, role } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());

  // Student ma'lumotlarini olish
  const isSchoolStudent = role === "SCHOOL_STUDENT";

  const { data: centerStudentData, isLoading: isLoadingCenter, error: errorCenter } = useGetStudentByIdQuery(
    {
      id: userId,
      branchId: branchId,
    },
    { skip: !branchId || isSchoolStudent }
  );

  const { data: profile, isLoading: isLoadingProfile, error: errorProfile } = useGetProfileQuery(undefined, {
    skip: !isSchoolStudent
  });

  const data = isSchoolStudent ? profile : centerStudentData; // Adjusted data source
  const isLoading = isSchoolStudent ? isLoadingProfile : isLoadingCenter;
  const error = isSchoolStudent ? errorProfile : errorCenter;

  const groups = isSchoolStudent ? [] : centerStudentData?.data?.groups; // Adjusted groups derivation

  // Month navigation logic
  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const formattedDate = `${monthNamesUz[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  const apiDateFormat = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  const memoizedDate = useMemo(() => apiDateFormat, [apiDateFormat]);

  // School student specific data
  const classId = profile?.class?.id; // Derived from profile
  const classInfo = profile?.class // Derived from profile
    ? `${profile.class.classNumber}-${profile.class.classLatter}`
    : undefined;

  return (
    <div>
      <div className="px-6 flex gap-4 flex-col min-vh-100 min-w-0 overflow-hidden">
        <StudentAppHeader />
        {isSchoolStudent ? <StudentCardsSchool /> : <StudentCards />}

        {/* Attendance section for SCHOOL_STUDENT */}
        {isSchoolStudent && (
          <Card className="rounded-[12px] md:p-[24px] p-4 flex flex-col gap-[16px] mb-6 w-full min-w-0 overflow-hidden">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-[18px] font-semibold text-[#101828]">{t("Davomat va Coinlar")}</h2>

              {/* Month navigation */}
              <div className="flex items-center gap-2 text-gray-700">
                <button
                  onClick={handlePrevMonth}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <ChevronsLeft size={20} />
                </button>
                <span className="min-w-[140px] text-center font-semibold text-[#344054]">
                  {formattedDate}
                </span>
                <button
                  onClick={handleNextMonth}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <ChevronsRight size={20} />
                </button>
              </div>
            </div>

            <div className="mt-2 w-full min-w-0 max-w-full overflow-hidden grid">
              <StudentSubjectAttendanceSchl
                studentId={userId!}
                classId={classId}
                classInfo={classInfo}
                currentDate={memoizedDate}
              />
            </div>
          </Card>
        )}

        {/* ONLY show error and calendar for CENTER students (not SCHOOL_STUDENT) */}
        {!isSchoolStudent && (
          <>
            {/* Error message if API fails */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded relative" role="alert">
                <strong className="font-bold">{t("Xatolik!")} </strong>
                <span className="block sm:inline">{t("Ma'lumotlarni yuklashda xatolik yuz berdi.")}</span>
              </div>
            )}

            {/* Loading state for calendar part */}
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">{t("Ma'lumotlar yuklanmoqda...")}</div>
              </div>
            ) : (
              <SingleStudentAttendanceCalendar
                groups={groups || []}
                useGetStudentAttendanceQuery={useGetStudentAttendanceQuery}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
