import { memo, useCallback, useMemo, useState } from "react";
import { Check, X, UserCheck, Flame, Snowflake, Pause } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BASE_URL_FILE } from "@/lib/constants";
import {
  useGetAttendanceDaysQuery,
  useGetGroupStudentsAttendanceQuery,
  useCreateBulkAttendanceMutation,
  useDeleteAttendanceMutation,
  useCreateAttendanceMutation,
} from "@/features/attendance/attendanceApi";
import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import EmptyData from "@/components/ui/EmptyData";
import MarkAllPresentModal from "./MarkAllPresentModal";
import { isFutureDate, canMarkAttendance } from "@/lib/helpers/attendance";
import { useTranslation } from "react-i18next";

interface AttendanceButtonProps {
  status: boolean | null;
  studentId: number;
  date: string;
  onToggle: (studentId: number, date: string, isPresent: boolean) => void;
  onDelete: (attendanceId: number) => void;
  attendanceId: number | null;
  isLoading: boolean;
  isFrozen?: boolean;
}

const AttendanceButton = ({
  status,
  studentId,
  date,
  onToggle,
  onDelete,
  attendanceId,
  isLoading,
  isFrozen = false,
}: AttendanceButtonProps) => {
  const { t } = useTranslation();
  const [showDelete, setShowDelete] = useState(false);
  const handleToggle = (isPresent: boolean) => {
    if (isLoading || isFrozen) return;
    onToggle(studentId, date, isPresent);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLoading || !attendanceId || isFrozen) return;
    onDelete(attendanceId);
  };

  const today = new Date().toISOString().slice(0, 10);
  const isReadOnly = date !== today || isFrozen;

  if (isFrozen) {
    return (
      <div className="group inline-flex items-center justify-center border border-[#E9E9E9] bg-[#F5F8FF] rounded-full w-[66px] h-[30px] cursor-not-allowed">
        <Snowflake className="w-4 h-4 text-[#AFC2FF]" />
      </div>
    );
  }

  if (status === null) {
    return (
      <div
        className={`group flex items-center justify-between px-1 border border-[#E2E8F0] rounded-full bg-white transition-all w-[56px] h-[30px] ${isReadOnly ? "cursor-not-allowed pointer-events-none" : ""
          }`}
      >
        {isLoading ? (
          <div className="w-full flex items-center justify-center text-gray-400 text-xs">
            ...
          </div>
        ) : isReadOnly ? (
          <div className="w-full flex items-center justify-center text-[#CBD5E1]">
            <div className="w-3.5 h-[2px] bg-[#CBD5E1] rounded-full"></div>
          </div>
        ) : (
          <>
            <div
              className={`w-[24px] h-[24px] rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-teal-500 hover:bg-teal-50 active:scale-95 touch-manipulation`}
              onClick={() => handleToggle(true)}
            >
              <Check className="w-[16px] h-[16px]" strokeWidth={2.5} />
            </div>
            <div
              className={`w-[24px] h-[24px] rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-[#EF4444] hover:bg-red-50 active:scale-95 touch-manipulation`}
              onClick={() => handleToggle(false)}
            >
              <X className="w-[16px] h-[16px]" strokeWidth={2.5} />
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="relative group inline-flex">
      <button
        className={`flex items-center justify-center gap-1 px-2.5 rounded-full text-white text-[10px] md:text-[11px] tracking-tight font-medium transition-all active:scale-95 touch-manipulation cursor-pointer ${status === true
          ? "bg-teal-500 hover:bg-teal-600"
          : "bg-red-500 hover:bg-red-600"
          } w-fit h-[30px]`}
        disabled={isReadOnly}
        onClick={() => setShowDelete((prev) => !prev)}
      >
        {status === true ? (
          <>
            <Check className="w-[14px] h-[14px] flex-shrink-0" strokeWidth={2.5} />
            <span className="truncate whitespace-nowrap">{t("CenterTeacher_Dashboard_Bor")}</span>
          </>
        ) : (
          <>
            <X className="w-[14px] h-[14px] flex-shrink-0" strokeWidth={2.5} />
            <span className="truncate whitespace-nowrap">{t("CenterTeacher_Dashboard_Yo'q")}</span>
          </>
        )}
      </button>

      {/* Delete Button */}
      {!isReadOnly && attendanceId && (
        <button
          onClick={handleDelete}
          className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center transition-opacity shadow-md z-10 hover:bg-red-600 touch-manipulation active:scale-90 ${showDelete ? "opacity-100" : "opacity-0"} md:opacity-0 md:group-hover:opacity-100`}
          title={t("CenterTeacher_Dashboard_Davomatni o'chirish")}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

interface TeacherAttendanceTableProps {
  currentDate: string;
  groupStudents: any[];
}

const renderStatus = (status?: string, t?: any) => {
  const s = status?.toUpperCase();
  switch (s) {
    case "ACTIVE":
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full border border-green-400 text-green-600 bg-white text-[10px] font-medium w-fit">
          <Flame size={10} className="fill-green-600" /> {t("CenterTeacher_Dashboard_Faol")}
        </span>
      );
    case "FROZEN":
    case "FREEZ":
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full border border-blue-400 text-blue-600 bg-white text-[10px] font-medium w-fit">
          <Snowflake size={10} className="fill-blue-600" /> {t("CenterTeacher_Dashboard_Muzlatilgan")}
        </span>
      );
    case "INACTIVE":
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full border border-yellow-400 text-yellow-600 bg-white text-[10px] font-medium w-fit">
          <Pause size={10} className="fill-yellow-600" /> {t("CenterTeacher_Dashboard_Nofaol")}
        </span>
      );
    case "LEFT":
    case "DELETE":
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full border border-red-400 text-red-600 bg-white text-[10px] font-medium w-fit">
          {t("CenterTeacher_Dashboard_O'chirilgan")}
        </span>
      );
    default:
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full border border-gray-300 text-gray-500 bg-white text-[10px] font-medium w-fit">
          {status || t("CenterTeacher_Dashboard_Noma'lum")}
        </span>
      );
  }
};

const TeacherAttendanceTable = ({ currentDate, groupStudents }: TeacherAttendanceTableProps) => {
  const { t, i18n } = useTranslation();
  const { groupId } = useParams();
  const { branchId } = useAuth();
  const [loadingStates, setLoadingStates] = useState(new Map<string, boolean>());
  const [markAllModalOpen, setMarkAllModalOpen] = useState(false);
  const [createBulkAttendance, { isLoading: isSubmitting }] = useCreateBulkAttendanceMutation();
  const [deleteAttendance] = useDeleteAttendanceMutation();
  const [createAttendance] = useCreateAttendanceMutation();

  const {
    data: attendanceDaysResponse,
    isLoading: daysLoading,
    isError: daysError,
  } = useGetAttendanceDaysQuery(
    { groupId: Number(groupId), month: currentDate },
    { skip: !groupId || !currentDate }
  );

  const {
    data: studentsAttendanceResponse,
    isLoading: studentsLoading,
    isError: studentsError,
    refetch,
  } = useGetGroupStudentsAttendanceQuery(
    { groupId: Number(groupId), month: currentDate },
    { skip: !groupId || !currentDate, refetchOnMountOrArgChange: true }
  );

  const attendanceDays = useMemo(
    () => attendanceDaysResponse?.days || [],
    [attendanceDaysResponse]
  );

  // Use attendance API as single source of truth (has freeze, attendance, status)
  const students = useMemo(() => {
    if (!studentsAttendanceResponse?.data) return [];

    return studentsAttendanceResponse.data.filter((s: any) => {
      const primaryStatus = s.status?.toUpperCase();
      const studentStatus = s.studentStatus?.toUpperCase();

      // Exclude deleted/inactive students
      if (
        primaryStatus === "DELETE" ||
        studentStatus === "DELETE" ||
        primaryStatus === "INACTIVE" ||
        studentStatus === "INACTIVE"
      ) {
        return false;
      }

      return true;
    });
  }, [studentsAttendanceResponse]);

  const handleToggleAttendance = useCallback(
    async (studentId: number, date: string, isPresent: boolean) => {
      // Faqat bugun uchun davomat qilish mumkin
      const today = new Date().toISOString().slice(0, 10);
      if (date !== today) {
        toast.error(t("CenterTeacher_Dashboard_Faqat bugungi sana uchun davomat qilish mumkin"));
        return;
      }
      const key = `${studentId}-${date}`;
      setLoadingStates((prev) => new Map(prev.set(key, true)));

      try {
        const attendDate = new Date(date);
        const formattedDate = attendDate.toISOString().slice(0, 19);

        const payload = {
          studentId: Number(studentId),
          groupId: Number(groupId),
          attendDate: formattedDate,
          title: "",
          description: "",
          branchId: Number(branchId),
          isPresent: isPresent,
        };

        await createAttendance(payload).unwrap();
        toast.success(`${t("CenterTeacher_Dashboard_" + (isPresent ? "Bor" : "Yo'q"))} ${t("CenterTeacher_Dashboard_Tasdiqlandi")}`);
        refetch();
      } catch (error: any) {
        toast.error(error?.data?.message || error?.message || t("CenterTeacher_Dashboard_Xatolik yuz berdi"));
      } finally {
        setLoadingStates((prev) => {
          const newMap = new Map(prev);
          newMap.delete(key);
          return newMap;
        });
      }
    },
    [groupId, branchId, refetch, createAttendance]
  );

  const handleDeleteAttendance = useCallback(
    async (attendanceId: number) => {
      try {
        await deleteAttendance({
          branchId: Number(branchId),
          attendanceId: Number(attendanceId),
        }).unwrap();
        toast.success(t("CenterTeacher_Dashboard_Davomat o'chirildi"));
        refetch();
      } catch (error: any) {
        console.error("Delete Error:", error);
        toast.error(t("CenterTeacher_Dashboard_Davomatni o'chirishda xatolik"));
      }
    },
    [branchId, deleteAttendance, refetch]
  );

  // "Barchasi keldi" modal submit handler
  const handleMarkAllSubmit = async (
    attendanceData: { studentId: number; isPresent: boolean }[]
  ) => {
    try {
      const today = new Date().toISOString().slice(0, 19);

      // API'ga yuboriladigan payload - /attendance/many formatida
      const payload = {
        students: attendanceData.map((item) => ({
          studentId: item.studentId,
          isPresent: item.isPresent,
        })),
        groupId: Number(groupId),
        attendDate: today,
        branchId: Number(branchId),
        title: "",
        description: "",
      };

      console.log("🟢 Bulk attendance payload:", JSON.stringify(payload));
      await createBulkAttendance(payload).unwrap();

      toast.success(t("CenterTeacher_Dashboard_Davomat muvaffaqiyatli belgilandi!"));
      refetch();
      setMarkAllModalOpen(false);
    } catch (error: any) {
      console.error("🔴 Bulk attendance ERROR:", error);
      console.error("🔴 Bulk attendance ERROR details:", JSON.stringify(error?.data || error));
      const message = error?.data?.message || error?.message || t("CenterTeacher_Dashboard_Xatolik yuz berdi");
      toast.error(message);
    }
  };

  if (daysLoading || studentsLoading) {
    return <div className="p-8 text-center">{t("CenterTeacher_Dashboard_Yuklanmoqda...")}</div>;
  }

  if (daysError || studentsError) {
    return (
      <div className="w-full flex items-center justify-center p-8">
        <EmptyData />
      </div>
    );
  }

  if (students.length === 0) {
    return <div className="p-8 text-center">{t("CenterTeacher_Dashboard_Talabalar topilmadi")}</div>;
  }

  return (
    <div className="w-full">
      {/* Barchasi keldi tugmasi */}
      <div className="flex justify-end mb-4">
        <Button
          onClick={() => setMarkAllModalOpen(true)}
          className="bg-teal-500 hover:bg-teal-600 text-white gap-2"
        >
          <UserCheck className="w-4 h-4" />
          {t("CenterTeacher_Dashboard_Barchasi keldi")}
        </Button>
      </div>

      {/* Attendance jadvali */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="overflow-x-auto w-full pb-4 custom-scrollbar">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#F9FAFB] border-b border-[#E2E8F0]">
                <th className="font-semibold text-[#475467] w-48 max-w-[200px] border-r border-[#E2E8F0] sticky left-0 bg-[#F9FAFB] z-20 px-3 py-1.5 text-left text-[13px] uppercase tracking-wider">
                  {t("CenterTeacher_Dashboard_Nomi")}
                </th>
                {attendanceDays.map((day: any, index: number) => {
                  const dateString = day.date;
                  const isToday = !isFutureDate(dateString) && new Date().toISOString().slice(0, 10) === dateString;
                  const isFuture = isFutureDate(dateString);

                  return (
                    <th
                      key={index}
                      className={`text-center relative min-w-[70px] px-1 py-1.5 border-r border-[#E2E8F0] ${isToday ? "bg-[#F2FBF7]" : "bg-[#F9FAFB]"}`}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        <span className={`text-[11px] font-medium tracking-wide ${isToday ? "text-[#12B76A]" : "text-[#667085]"}`}>
                          {new Date(dateString).toLocaleDateString(i18n.language === "uz" ? "uz-UZ" : i18n.language === "ru" ? "ru-RU" : "en-US", {
                            weekday: "short",
                          })}
                        </span>
                        <span className={`text-[15px] font-medium ${isToday ? "text-[#12B76A]" : isFuture ? "text-gray-400" : "text-[#475467]"}`}>
                          {new Date(dateString).getDate()}
                        </span>
                      </div>
                      {isToday && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#12B76A]" />
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {students.map((student: any) => {
                // Check if student is frozen on a specific date using freeze field from attendance API
                const checkIfFrozenOnDate = (date: string): boolean => {
                  const freeze = student.freeze;
                  if (!freeze || !freeze.startDate || !freeze.endDate) return false;

                  // Compare only YYYY-MM-DD parts to avoid timezone issues
                  const checkDate = date.slice(0, 10);
                  const freezeStart = freeze.startDate.slice(0, 10);
                  const freezeEnd = freeze.endDate.slice(0, 10);
                  return checkDate >= freezeStart && checkDate <= freezeEnd;
                };

                // Row-level frozen state (for row styling)
                const isFrozen =
                  student.status?.toUpperCase() === "FREEZ" ||
                  student.studentStatus?.toUpperCase() === "FREEZ";

                const attendanceMap = new Map();
                student.attendance?.forEach((record: any) => {
                  attendanceMap.set(record.date, {
                    isPresent: record.isPresent,
                    id: record.id,
                  });
                });

                return (
                  <tr
                    key={student.id}
                    className={`border-b hover:bg-gray-50 ${isFrozen ? "bg-gray-100/30 font-light opacity-80" : ""
                      }`}
                  >
                    <td className="font-medium border-r sticky left-0 bg-white hover:bg-gray-50 z-10 px-3 py-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarImage
                            src={
                              student.photo
                                ? `${BASE_URL_FILE}/${student.photo}`
                                : ""
                            }
                            alt={student.fullname}
                          />
                          <AvatarFallback className="text-[11px]">
                            {student.fullname?.charAt(0) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[#344054] font-medium text-[13px] truncate max-w-[130px]" title={student.fullname}>
                            {student.fullname}
                          </span>
                        </div>
                      </div>
                    </td>
                    {attendanceDays.map((day: any, dayIndex: number) => {
                      const record = attendanceMap.get(day.date);
                      const status = record ? record.isPresent : null;
                      const attendanceId = record ? record.id : null;
                      const isLoading =
                        loadingStates.get(`${student.id}-${day.date}`) || false;
                      // Per-date freeze check using attendance API freeze period
                      const isFrozenOnThisDate = checkIfFrozenOnDate(day.date);

                      return (
                        <td key={dayIndex} className={`text-center border-r border-gray-50 px-1 py-1 h-full min-h-[64px] min-w-[70px] transition-colors`}>
                          <div className="flex items-center justify-center h-full w-full">
                            <AttendanceButton
                              status={status}
                              studentId={student.id}
                              date={day.date}
                              onToggle={handleToggleAttendance}
                              onDelete={handleDeleteAttendance}
                              attendanceId={attendanceId}
                              isLoading={isLoading}
                              isFrozen={isFrozenOnThisDate}
                            />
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

      {/* Mark All Present Modal */}
      <MarkAllPresentModal
        open={markAllModalOpen}
        onOpenChange={setMarkAllModalOpen}
        students={students}
        currentDate={currentDate}
        onSubmit={handleMarkAllSubmit}
        isLoading={isSubmitting}
      />
    </div >
  );
};

export default memo(TeacherAttendanceTable);
