import { Check, X, Minus, Snowflake, UserCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BASE_URL_FILE, baseUrl } from "@/lib/constants";
import {
  useGetAttendanceDaysQuery,
  useGetGroupStudentsAttendanceQuery,
  useCreateAttendanceMutation,
  useDeleteAttendanceMutation,
  useCreateBulkAttendanceMutation,
} from "@/features/attendance/attendanceApi";
import { useParams } from "react-router-dom";
import { memo, useCallback, useMemo, useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useCounterStore } from "@/zustandStore/store";
import { toast } from "sonner";
import EmptyData from "../ui/EmptyData";
import { isFutureDate, canMarkAttendance } from "@/lib/helpers/attendance";
import MarkAllPresentModal from "@/modes/learning-center/apps/teachers/_components/groupinfo/MarkAllPresentModal";

const AttendanceButton = ({ status, studentId, date, onToggle, onDelete, attendanceId, isLoading, isFrozen, isTodayAndLessonDay, isBeforeJoin }) => {
  const [showDelete, setShowDelete] = useState(false);
  const handleToggle = (isPresent) => {
    if (isLoading) return;
    onToggle(studentId, date, isPresent);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (isLoading || !attendanceId) return;
    onDelete(attendanceId);
  };

  // Check if the date is in the future
  const isFuture = isFutureDate(date);

  if (isFrozen) {
    return (
      <div
        title="Muzlatilgan"
        className="inline-flex items-center justify-center w-[52px] h-7 rounded-full border border-blue-300 cursor-not-allowed"
      >
        <Snowflake className="w-4 h-4 text-blue-200" />
      </div>
    );
  }

  if (isBeforeJoin) {
    return (
      <div
        title="Guruhga qo'shilmagan"
        className="inline-flex items-center justify-center w-[52px] h-7 cursor-not-allowed"
      >
        <div className="w-4 h-[2px] bg-gray-200 rounded-full" />
      </div>
    );
  }

  if (status === null) {
    return (
      <div
        className={`group inline-flex items-center justify-center gap-1 border border-gray-300 rounded-full p-0.5 bg-white hover:border-gray-400 transition-all w-[52px] h-7 ${isFuture ? "opacity-50 cursor-not-allowed" : ""
          }`}
      >
        {isLoading ? (
          <div className="w-full flex items-center justify-center text-gray-500 text-[10px]">
            ...
          </div>
        ) : isFuture ? (
          <div className="w-full flex items-center justify-center text-gray-300">
            <Minus className="w-4 h-4" />
          </div>
        ) : (
          <>
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-teal-500 ${isTodayAndLessonDay ? "" : "md:text-transparent md:group-hover:text-teal-600"} hover:bg-teal-100 active:scale-95 touch-manipulation`}
              onClick={() => handleToggle(true)}
            >
              <Check className="w-4 h-4" />
            </div>
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer bg-transparent text-red-500 ${isTodayAndLessonDay ? "" : "md:text-transparent md:group-hover:text-red-600"} hover:bg-red-100 active:scale-95 touch-manipulation`}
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
    <div className="relative group inline-flex">
      <button
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-[11px] font-medium transition-all active:scale-95 touch-manipulation ${status === true
          ? "bg-teal-500 hover:bg-teal-600 shadow-teal-200"
          : "bg-red-500 hover:bg-red-600 shadow-red-200"
          } ${isFuture ? "opacity-50 cursor-not-allowed" : "shadow-sm"}`}
        disabled={isFuture}
        onClick={() => setShowDelete((prev) => !prev)}
      >
        {status === true ? (
          <>
            <Check className="w-3.5 h-3.5" />
            Bor
          </>
        ) : (
          <>
            <X className="w-3.5 h-3.5" />
            Yo'q
          </>
        )}
      </button>

      {/* Delete Button */}
      {!isFuture && (
        <button
          onClick={handleDelete}
          className={`absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-400 text-white flex items-center justify-center transition-all shadow-sm z-10 hover:bg-red-500 touch-manipulation active:scale-90 ${showDelete ? "opacity-100 scale-100" : "opacity-0 scale-75"} md:opacity-0 md:group-hover:opacity-100 md:group-hover:scale-100`}
          title="Davomatni o'chirish"
        >
          <X className="w-2.5 h-2.5" strokeWidth={3} />
        </button>
      )}
    </div>
  );
};

const AttendanceTable = ({ currentDate, groupStudents, groupDays }: { currentDate: string; groupStudents: any[]; groupDays: number[] }) => {
  const { groupId } = useParams();
  const { branchId, role } = useAuth();
  const [loadingStates, setLoadingStates] = useState(new Map());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayColRef = useRef<HTMLTableCellElement>(null);

  const {
    data: attendanceDaysResponse,
    isLoading: daysLoading,
    isError: daysError,
  } = useGetAttendanceDaysQuery(
    { groupId: Number(groupId), month: currentDate },
    { skip: !groupId },
  );

  const {
    data: studentsResponse,
    isLoading: studentsLoading,
    isError: studentsError,
    refetch,
  } = useGetGroupStudentsAttendanceQuery(
    { groupId: Number(groupId), month: currentDate },
    { skip: !groupId, refetchOnMountOrArgChange: true },
  );

  const { count } = useCounterStore();

  useEffect(() => {
    if (groupId) {
      refetch();
    }
  }, [count, groupId, branchId, refetch]);



  const [createAttendance] = useCreateAttendanceMutation();
  const [deleteAttendance] = useDeleteAttendanceMutation();
  const [createBulkAttendance, { isLoading: isSubmitting }] = useCreateBulkAttendanceMutation();
  const [markAllModalOpen, setMarkAllModalOpen] = useState(false);
  const [isBulkAttendanceActive, setIsBulkAttendanceActive] = useState(false);
  const [selectedBulkDate, setSelectedBulkDate] = useState<string | null>(null);

  // "Barchasi keldi" modal submit handler
  const handleMarkAllSubmit = async (
    attendanceData: { studentId: number; isPresent: boolean }[]
  ) => {
    try {
      const attendDate = selectedBulkDate ? new Date(selectedBulkDate).toISOString().slice(0, 19) : new Date().toISOString().slice(0, 19);

      const payload = {
        students: attendanceData.map((item) => ({
          studentId: item.studentId,
          isPresent: item.isPresent,
        })),
        groupId: Number(groupId),
        attendDate: attendDate,
        branchId: Number(branchId),
        title: "",
        description: "",
      };

      await createBulkAttendance(payload).unwrap();

      toast.success("Davomat muvaffaqiyatli belgilandi!");
      refetch();
      setMarkAllModalOpen(false);
    } catch (error: any) {
      const message = error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
    }
  };

  const attendanceDays = useMemo(
    () => attendanceDaysResponse?.days || [],
    [attendanceDaysResponse],
  );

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
  }, [attendanceDays]);
  const students = useMemo(() => {
    // Use attendance API as the single source of truth
    // It contains freeze data, attendance records, and current status
    if (!studentsResponse?.data) return [];

    return studentsResponse.data.filter((s: any) => {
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
  }, [studentsResponse]);

  const handleToggleAttendance = useCallback(
    async (studentId, date, isPresent) => {
      // Check if the date is in the future
      if (!canMarkAttendance(date)) {
        toast.error("Kelajak sanalar uchun davomat qilib bo'lmaydi");
        return;
      }

      const key = `${studentId}-${date}`;

      // Loading state'ni set qilish
      setLoadingStates((prev) => new Map(prev.set(key, true)));

      try {
        const token = localStorage.getItem("accessToken");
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
          status: isPresent ? "PRESENT" : "ABSENT",
        };

        const response = await fetch(`${baseUrl}/attendance`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            accept: "*/*",
          },
          body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (response.ok) {
          toast.success(`${isPresent ? "Bor" : "Yo'q"} qilindi`);
          refetch();
        } else {
          throw new Error(result.message || `API Error: ${response.status}`);
        }
      } catch (error) {
        console.error("❌ API ERROR:", error);
        toast.error(error?.message || "Xatolik yuz berdi");
      } finally {
        // Loading state'ni o'chirish
        setLoadingStates((prev) => {
          const newMap = new Map(prev);
          newMap.delete(key);
          return newMap;
        });
      }
    },
    [groupId, branchId, refetch, createAttendance],
  );

  const handleDeleteAttendance = useCallback(
    async (attendanceId) => {
      try {
        await deleteAttendance({
          branchId: Number(branchId),
          attendanceId: Number(attendanceId)
        }).unwrap();
        toast.success("Davomat o'chirildi");
        refetch();
      } catch (error) {
        console.error("Delete Error:", error);
        toast.error("Davomatni o'chirishda xatolik");
      }
    },
    [branchId, deleteAttendance, refetch]
  );


  if (daysLoading || studentsLoading) {
    return <div className="p-8 text-center">Yuklanmoqda...</div>;
  }

  if (daysError || studentsError) {
    return (
      <div className="w-full flex items-center justify-center p-8">
        <EmptyData />
      </div>
    );
  }

  if (students.length === 0) {
    return <div className="p-8 text-center">Talabalar topilmadi</div>;
  }

  return (
    <div className="w-full">
      {(role === "ADMIN" || role === "CREATOR") && (
        <div className="flex justify-end mb-4">
          <Button
            onClick={() => setIsBulkAttendanceActive(!isBulkAttendanceActive)}
            className={`gap-2 ${isBulkAttendanceActive ? "bg-red-500 hover:bg-red-600" : "bg-teal-500 hover:bg-teal-600"} text-white`}
          >
            {isBulkAttendanceActive ? <X className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            {isBulkAttendanceActive ? "Bekor qilish" : "Tezkor davomat"}
          </Button>
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="overflow-x-auto" ref={scrollContainerRef}>
          <table className="w-full">
            <thead>
              {isBulkAttendanceActive && (
                <tr className="bg-white border-b">
                  <th className="sticky left-0 bg-white z-40 border-r py-2" />
                  {attendanceDays.map((day, index) => {
                    const isFuture = isFutureDate(day.date);
                    return (
                      <th key={`bulk-${index}`} className="px-2 py-2 text-center bg-white border-r border-gray-50 align-middle">
                        {!isFuture && (
                          <div className="flex justify-center">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-full shadow-sm border border-teal-100"
                              onClick={() => {
                                setSelectedBulkDate(day.date);
                                setMarkAllModalOpen(true);
                              }}
                              title="Shu kun uchun davomat qilish"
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
                <th className="font-semibold text-gray-700 border-r sticky left-0 bg-gray-50 z-20 px-3 py-2 text-left text-xs min-w-[190px]">
                  Nomi
                </th>
                {attendanceDays.map((day, index) => {
                  const isFuture = isFutureDate(day.date);
                  const todayStr = new Date().toISOString().split("T")[0];
                  const isToday = day.date === todayStr;

                  return (
                    <th
                      key={index}
                      ref={isToday ? todayColRef : undefined}
                      className={`text-center font-semibold min-w-[60px] px-1 py-2 ${isFuture ? "text-gray-400" : "text-gray-700"} ${isToday ? "bg-[#F2FBF7]" : ""}`}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        <span className={`text-[10px] leading-tight ${isToday ? "text-teal-600 font-semibold" : "text-gray-400"}`}>
                          {new Date(day.date).toLocaleDateString("uz-UZ", {
                            weekday: "short",
                          })}
                        </span>
                        <span className={`text-xs font-semibold ${isToday ? "text-teal-700" : "text-gray-600"}`}>
                          {new Date(day.date).getDate()}
                        </span>
                        {isToday && <div className="h-[2px] w-full bg-teal-500 rounded-t-full" />}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const attendanceMap = new Map();
                student.attendance?.forEach((record) => {
                  // status va ID ni saqlaymiz
                  attendanceMap.set(record.date, {
                    status: record.isPresent,
                    id: record.id
                  });
                });

                // Check if student is frozen on a specific date using freezeRanges array
                const checkIfFrozenOnDate = (date: string) => {
                  const ranges = student.freezeRanges;
                  if (!ranges || ranges.length === 0) return false;

                  const checkDate = date.slice(0, 10);

                  // Agar shu kuni attendance mavjud bo'lsa — muz ko'rsatma
                  // (talaba muzliq orasida kelgan bo'lishi mumkin)
                  if (attendanceMap.has(checkDate)) return false;

                  // Barcha freeze rangelardan birortasiga tushsa — muzlatilgan
                  return ranges.some((range: { startDate: string; endDate: string }) => {
                    const freezeStart = range.startDate.slice(0, 10);
                    const freezeEnd = range.endDate.slice(0, 10);
                    return checkDate >= freezeStart && checkDate <= freezeEnd;
                  });
                };

                return (
                  <tr key={student.id} className="border-b hover:bg-gray-50">
                    <td className="font-medium border-r sticky left-0 bg-white hover:bg-gray-50 z-20 px-2 py-1.5 min-w-[190px] max-w-[220px]">
                      <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage
                            src={
                              student.photo
                                ? `${BASE_URL_FILE}/${student.photo}`
                                : ""
                            }
                            alt={student.fullname}
                          />
                          <AvatarFallback className="text-xs">
                            {student.fullname?.charAt(0) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-[12px] text-gray-700 font-medium leading-tight">
                            {student.fullname}
                          </span>
                          <span className="text-[10px] text-gray-500 capitalize leading-tight mt-0.5">
                            {student.status.toLowerCase()}
                          </span>
                        </div>
                      </div>
                    </td>
                    {attendanceDays.map((day, dayIndex) => {
                      const record = attendanceMap.get(day.date);
                      const status = record ? record.status : null;
                      const attendanceId = record ? record.id : null;

                      const isLoading =
                        loadingStates.get(`${student.id}-${day.date}`) || false;

                      const checkDate = new Date(day.date);
                      const dayOfWeek = checkDate.getDay();
                      const apiDay = dayOfWeek === 0 ? 7 : dayOfWeek;
                      const isLessonDay = groupDays.includes(apiDay);

                      const isFrozenOnThisDate = checkIfFrozenOnDate(day.date);

                      // Bugun bo'lsa VA dars kuni bo'lsa doimiy ko'rinsin
                      const todayStr = new Date().toISOString().split("T")[0];
                      const isToday = day.date === todayStr;
                      const isTodayAndLessonDay = isToday && isLessonDay;

                      const isBeforeJoin = student.joinDate ? day.date < new Date(student.joinDate).toISOString().slice(0, 10) : false;

                      return (
                        <td
                          key={dayIndex}
                          className="text-center border-r px-1 py-2"
                        >
                          <AttendanceButton
                            status={status}
                            studentId={student.id}
                            attendanceId={attendanceId}
                            date={day.date}
                            onToggle={handleToggleAttendance}
                            onDelete={handleDeleteAttendance}
                            isLoading={isLoading}
                            isFrozen={isFrozenOnThisDate}
                            isTodayAndLessonDay={isTodayAndLessonDay}
                            isBeforeJoin={isBeforeJoin}
                          />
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

      <MarkAllPresentModal
        open={markAllModalOpen}
        onOpenChange={setMarkAllModalOpen}
        students={students}
        currentDate={currentDate}
        onSubmit={handleMarkAllSubmit}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default memo(AttendanceTable);
