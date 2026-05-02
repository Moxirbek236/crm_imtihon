import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import TransferLessonModal from "./TransferLessonDialog";
import SkipLessonDayModal from "./SkipLessonDayModal";
import {
  useGetBranchRangesTimeQuery,
  useGetBranchScheduleQuery,
} from "@/features/branchs/branchApi";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface ScheduleData {
  id: number;
  name: string;
  startTime: string;
  courseName: string;
  durationMinut: number;
  color: string;
  room: {
    id: number;
    name: string;
  };
}

// Kunlar turi
type DayType = "ODD" | "EVEN" | "OTHER";

const Schedule = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [openTransferModal, setOpenTransferModal] = useState<boolean>(false);
  const { t } = useTranslation();
  // Map JS weekday index -> DayType
  const getDefaultDayTypeForDate = (date: Date): DayType => {
    const day = date.getDay(); // 0 = Sunday, 1 = Monday, ...

    if (day === 0 || day === 7) return "OTHER"; // Sunday
    if (day === 1 || day === 3 || day === 5) return "ODD"; // Mon, Wed, Fri
    return "EVEN"; // Tue, Thu, Sat
  };

  // Default selection based on current weekday (first render)
  const [selectedDayType, setSelectedDayType] = useState<DayType>(() =>
    getDefaultDayTypeForDate(new Date())
  );
  const [isSwappedView, setIsSwappedView] = useState<boolean>(false);

  // Accordion open state (default closed)
  const [open, setOpen] = useState(false);

  // RTK Query
  const { branchId } = useAuth();
  const {
    data: scheduleResponse,
    isLoading,
    error,
  } = useGetBranchScheduleQuery(
    {
      branchId: Number(branchId),
      days: selectedDayType,
    },
    {
      skip: !branchId || !open, // Wait for branchId and for accordion to be opened
    }
  );

  const {
    data: rangeTime,
    isLoading: isLoadingRange,
    isError: isErrorRange,
  } = useGetBranchRangesTimeQuery(Number(branchId), {
    skip: !branchId || !open, // Wait for branchId and for accordion to be opened
  });

  let startTime = rangeTime?.data?.earliest;
  let endTime = rangeTime?.data?.latest;

  // Dinamik time slots generator
  const generateTimeSlots = (
    start: string,
    end: string,
    intervalMinutes = 30
  ) => {
    const slots: string[] = [];
    let current = new Date(`1970-01-01T${start}`);
    const endTime = new Date(`1970-01-01T${end}`);

    while (current <= endTime) {
      const hours = current.getHours().toString().padStart(2, "0");
      const minutes = current.getMinutes().toString().padStart(2, "0");
      slots.push(`${hours}:${minutes}`);
      current = new Date(current.getTime() + intervalMinutes * 60000);
    }

    return slots;
  };

  // 🔹 API'dan kelgan vaqt oralig‘iga qarab slotlarni hosil qilamiz
  const timeSlots = useMemo(() => {
    if (!startTime || !endTime) return [];
    return generateTimeSlots(startTime, endTime);
  }, [startTime, endTime]);

  // Xonalarni dinamik ravishda olish
  const rooms = useMemo(() => {
    if (!scheduleResponse?.data) return [];

    const uniqueRooms = new Map();
    scheduleResponse.data.forEach((item: ScheduleData) => {
      if (!uniqueRooms.has(item.room.id)) {
        uniqueRooms.set(item.room.id, {
          id: item.room.id.toString(),
          name: item.room.name,
        });
      }
    });

    return Array.from(uniqueRooms.values());
  }, [scheduleResponse]);

  // Darslarni xonalar bo'yicha guruhlash
  const lessonsByRoom = useMemo(() => {
    if (!scheduleResponse?.data) return {};

    const grouped: Record<string, any[]> = {};

    scheduleResponse.data.forEach((item: ScheduleData) => {
      const roomId = item.room.id.toString();

      if (!grouped[roomId]) {
        grouped[roomId] = [];
      }

      // Durationni soat hisobida hisoblash (30 daqiqa = 1 slot)
      const durationInSlots = item.durationMinut / 30;

      grouped[roomId].push({
        id: item.id.toString(),
        lessonName: item.courseName,
        groupName: item.name,
        startTime: item.startTime,
        duration: durationInSlots,
        color: item.color || "#93C5FD", // Default blue-100 color
      });
    });

    return grouped;
  }, [scheduleResponse]);

  // Almashtirilgan ko'rinish uchun darslarni vaqt bo'yicha guruhlash
  const lessonsByTime = useMemo(() => {
    if (!scheduleResponse?.data || !isSwappedView) return {};

    const grouped: Record<string, any[]> = {};

    scheduleResponse.data.forEach((item: ScheduleData) => {
      const timeSlot = item.startTime;

      if (!grouped[timeSlot]) {
        grouped[timeSlot] = [];
      }

      const durationInSlots = item.durationMinut / 60;

      grouped[timeSlot].push({
        id: item.id.toString(),
        lessonName: item.courseName,
        groupName: item.name,
        roomName: item.room.name,
        roomId: item.room.id.toString(),
        duration: durationInSlots,
        color: item.color || "#93C5FD",
      });
    });

    return grouped;
  }, [scheduleResponse, isSwappedView]);

  const getMonthName = (date: Date) => {
    const months = [
      "Yanvar",
      "Fevral",
      "Mart",
      "Aprel",
      "May",
      "Iyun",
      "Iyul",
      "Avgust",
      "Sentabr",
      "Oktabr",
      "Noyabr",
      "Dekabr",
    ];
    return t("CenterTeacher_Dashboard_" + months[date.getMonth()]);
  };

  const getDayName = (date: Date) => {
    const days = [
      "Yakshanba",
      "Dushanba",
      "Seshanba",
      "Chorshanba",
      "Payshanba",
      "Juma",
      "Shanba",
    ];
    return t("CenterTeacher_Dashboard_" + days[date.getDay()]);
  };

  const changeDate = (days: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getLessonPosition = (startTime: string, duration: number) => {
    const startIndex = timeSlots.indexOf(startTime);
    return {
      left: `${(startIndex * 100) / timeSlots.length}%`,
      width: `${(duration * 100) / timeSlots.length}%`,
    };
  };

  // Almashtirilgan ko'rinish uchun dars pozitsiyasi
  const getSwappedLessonPosition = (roomId: string, duration: number) => {
    const roomIndex = rooms.findIndex((room) => room.id === roomId);
    return {
      top: `${(roomIndex * 100) / rooms.length}%`,
      height: `${(duration * 100) / rooms.length}%`,
    };
  };

  // Ko'rinishni almashtirish
  const toggleView = () => {
    setIsSwappedView(!isSwappedView);
  };

  // Kun turini o'zgartirish
  const handleDayTypeChange = (dayType: DayType) => {
    setSelectedDayType(dayType);
  };

  // Kun turi nomlarini o'zbek tilida
  const getDayTypeLabel = (type: DayType): string => {
    switch (type) {
      case "ODD":
        return t("CenterTeacher_Dashboard_Toq kunlar");
      case "EVEN":
        return t("CenterTeacher_Dashboard_Juft kunlar");
      case "OTHER":
        return t("CenterTeacher_Dashboard_Boshqalar");
      default:
        return t("CenterTeacher_Dashboard_Juft kunlar");
    }
  };

  // If the accordion is closed, show the header only (collapsed)
  if (!open) {
    return (
      <div className="min-h-auto bg-gray-50 ">
        <div className="mx-auto bg-white rounded-lg shadow-sm p-3">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="schedule">
              <AccordionTrigger
                className="w-full"
                onClick={() => setOpen((s) => !s)}>
                <div className="  flex items-center justify-between">
                  <h1 className="text-lg sm:text-xl font-semibold text-gray-800">
                    {t("CenterTeacher_Dashboard_Dars jadvali")}
                  </h1>
                  <SkipLessonDayModal />
                </div>
              </AccordionTrigger>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    );
  }

  // When opened, show loading or errors inside the accordion content
  if (isLoading || isLoadingRange) {
    return (
      <div className="min-h-auto bg-gray-50">
        <div className="mx-auto bg-white rounded-lg shadow-sm p-3">
          <Accordion
            type="single"
            collapsible
            className="w-full"
            defaultValue={"schedule"}>
            <AccordionItem className="w-full" value="schedule">
              <AccordionTrigger
                className="w-full"
                onClick={() => setOpen((s) => !s)}>
                <div className=" flex items-center justify-between">
                  <h1 className="text-lg sm:text-xl font-semibold text-gray-800">
                    {t("CenterTeacher_Dashboard_Dars jadvali")}
                  </h1>
                  <SkipLessonDayModal />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                  <div className="text-gray-600">{t("CenterTeacher_Dashboard_Yuklanmoqda...")}</div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    );
  }

  if (error || isErrorRange) {
    return (
      <div className="min-h-auto bg-gray-50">
        <div className="mx-auto bg-white rounded-lg shadow-sm p-3">
          <Accordion
            type="single"
            collapsible
            className="w-full"
            defaultValue={"schedule"}>
            <AccordionItem className="w-full" value="schedule">
              <AccordionTrigger
                className="w-full"
                onClick={() => setOpen((s) => !s)}>
                <div className="  flex items-center justify-between">
                  <h1 className="text-lg sm:text-xl font-semibold text-gray-800">
                    {t("CenterTeacher_Dashboard_Dars jadvali")}
                  </h1>
                  <SkipLessonDayModal />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="bg-gray-50 flex items-center justify-center min-h-10 p-6">
                  <div className="text-gray-600">
                    {t("CenterTeacher_Dashboard_Jadval yaratish uchun ma'lumotlar yetarli emas")}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-auto bg-gray-50">
      <div className="mx-auto bg-white rounded-lg shadow-sm p-3">
        <Accordion
          type="single"
          collapsible
          className="w-full"
          defaultValue={"schedule"}>
          <AccordionItem value="schedule">
            <AccordionTrigger
              className="w-full"
              onClick={() => setOpen((s) => !s)}>
              <div className="flex items-center justify-between">
                <h1 className="text-lg sm:text-xl font-semibold text-gray-800">
                  {t("CenterTeacher_Dashboard_Dars jadvali")}
                </h1>
                <SkipLessonDayModal />
              </div>
            </AccordionTrigger>

            <AccordionContent>
              <div className="p-3 sm:p-4  flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
                  <div className="text-center rounded-[8px] shadow-sm min-w-[45px] sm:min-w-[50px]">
                    <div className="text-[10px] sm:text-xs text-gray-500 uppercase bg-gray-50 px-2 sm:px-3 py-1">
                      {getMonthName(currentDate).slice(0, 3)}
                    </div>
                    <div className="text-base sm:text-[18px] font-bold text-indigo-600">
                      {currentDate.getDate()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm text-gray-600">
                      {getMonthName(currentDate)} {currentDate.getFullYear()}
                    </div>
                    <div className="text-[10px] sm:text-xs text-gray-500">
                      {getDayName(currentDate)}
                    </div>
                  </div>

                  {/* Navigation - Mobile */}
                  <div className="flex items-center gap-1 sm:hidden">
                    <button
                      onClick={() => changeDate(-1)}
                      className="p-1.5 hover:bg-gray-100 rounded">
                      <ChevronLeft size={18} className="text-gray-600" />
                    </button>
                    <button
                      onClick={goToToday}
                      className="px-2 py-1.5 border rounded hover:bg-gray-50 text-xs">
                      {t("CenterTeacher_Dashboard_Bugun")}
                    </button>
                    <button
                      onClick={() => changeDate(1)}
                      className="p-1.5 hover:bg-gray-100 rounded">
                      <ChevronRight size={18} className="text-gray-600" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  {/* Ko'rinishni almashtirish tugmasi */}
                  {/* <button
                    onClick={toggleView}
                    className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm"
                    title={
                      isSwappedView
                        ? "Oddiy ko'rinishga o'tish"
                        : "Almashtirilgan ko'rinishga o'tish"
                    }>
                    <RotateCcw size={14} className="text-gray-600" />
                    <span className="text-gray-700">
                      {isSwappedView ? "Oddiy" : "Almashtir"}
                    </span>
                  </button> */}

                  {/* Kun turini tanlash */}
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    {(["ODD", "EVEN", "OTHER"] as DayType[]).map((dayType) => (
                      <button
                        key={dayType}
                        onClick={() => handleDayTypeChange(dayType)}
                        className={`flex-1 sm:flex-none px-2 sm:px-3 py-1 text-xs sm:text-sm rounded-md transition-colors ${selectedDayType === dayType
                          ? "bg-white text-indigo-600 shadow-sm"
                          : "text-gray-600 hover:text-gray-800"
                          }`}>
                        {getDayTypeLabel(dayType)}
                      </button>
                    ))}
                  </div>

                  {/* Navigation - Desktop */}
                  <div className="hidden sm:flex items-center gap-2">
                    <button
                      onClick={() => changeDate(-1)}
                      className="p-2 hover:bg-gray-100 rounded">
                      <ChevronLeft size={20} className="text-gray-600" />
                    </button>
                    <button
                      onClick={goToToday}
                      className="px-4 py-2 border rounded hover:bg-gray-50 text-sm">
                      {t("CenterTeacher_Dashboard_Bugun")}
                    </button>
                    <button
                      onClick={() => changeDate(1)}
                      className="p-2 hover:bg-gray-100 rounded">
                      <ChevronRight size={20} className="text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-3 border-b bg-gray-50">
                <div className="text-sm text-gray-600">
                  {t("CenterTeacher_Dashboard_Tanlangan kun turi")}:{" "}
                  <span className="font-medium text-indigo-600">
                    {getDayTypeLabel(selectedDayType)}
                  </span>
                  {isSwappedView && (
                    <span className="ml-4 font-medium text-green-600">
                      • Almashtirilgan ko'rinish
                    </span>
                  )}
                </div>
              </div>
              {/* Jadval qismi */}
              <div className="overflow-x-auto md:overflow-x-scroll">
                <div className="inline-block min-w-full ">
                  {/* ODDIY KO'RINISH */}
                  {!isSwappedView ? (
                    <>
                      <div className="flex border-b bg-gray-50">
                        <div className="w-20 flex-shrink-0"></div>
                        <div className="flex-1 flex">
                          {timeSlots.map((time) => (
                            <div
                              key={time}
                              className="flex-1 px-1 py-2 text-[10px] text-gray-600 text-start border-l">
                              {time}
                            </div>
                          ))}
                        </div>
                      </div>

                      {rooms.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          {t("CenterTeacher_Dashboard_Darslar topilmadi")}
                        </div>
                      ) : (
                        rooms.map((room) => (
                          <div
                            key={room.id}
                            className="flex border-b hover:bg-gray-100 transition-colors relative"
                            style={{ minHeight: "60px" }}>
                            <div className="w-20 flex-shrink-0 px-3 py-3 border-r bg-gray-50">
                              <div className="text-xs font-medium text-gray-700">
                                {room.name}
                              </div>
                            </div>

                            <div className="flex-1 relative overflow-x-auto">
                              {/* Grid */}
                              <div className="absolute inset-0 flex">
                                {timeSlots.map((_, idx) => (
                                  <div
                                    key={idx}
                                    className="flex-1 border-l"></div>
                                ))}
                              </div>

                              {/* Lessons */}
                              <div className="absolute inset-0 p-2">
                                {lessonsByRoom[room.id]?.map((lesson) => {
                                  const position = getLessonPosition(
                                    lesson.startTime,
                                    lesson.duration
                                  );
                                  console.log(lessonsByRoom, "aaaaa");

                                  return (
                                    <Link to={`/groups/${lesson?.id}`}>
                                      <div
                                        key={lesson.id}
                                        className="absolute rounded-md p-2 border border-gray-200 shadow-sm"
                                        style={{
                                          left: position.left,
                                          width: position.width,
                                          top: "4px",
                                          bottom: "4px",
                                          opacity: 0.95,
                                          backgroundColor:
                                            lesson.color || "#93C5FD",
                                        }}>
                                        <div className="flex items-start justify-between h-full">
                                          <div className="flex-1 min-w-0">
                                            <div className="text-xs font-medium text-gray-200 truncate">
                                              {lesson.groupName}
                                            </div>
                                            <div className="text-[10px] text-gray-300 font-bold truncate">
                                              {lesson.lessonName}
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  ) : (
                    /* ALMASHTIRILGAN KO'RINISH */
                    <>
                      <div className="flex border-b bg-gray-50">
                        <div className="w-20 flex-shrink-0"></div>
                        <div className="flex-1 flex">
                          {rooms.map((room) => (
                            <div
                              key={room.id}
                              className="flex-1 px-1 py-2 text-[10px] text-gray-600 text-center border-l">
                              {room.name}
                            </div>
                          ))}
                        </div>
                      </div>

                      {timeSlots.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          {t("CenterTeacher_Dashboard_Darslar topilmadi")}
                        </div>
                      ) : (
                        timeSlots.map((time) => (
                          <div
                            key={time}
                            className="flex border-b hover:bg-gray-100 transition-colors relative"
                            style={{ minHeight: "60px" }}>
                            <div className="w-20 flex-shrink-0 px-3 py-3 border-r bg-gray-50">
                              <div className="text-xs font-medium text-gray-700">
                                {time}
                              </div>
                            </div>

                            <div className="flex-1 relative overflow-x-auto">
                              {/* Grid */}
                              <div className="absolute inset-0 flex">
                                {rooms.map((_, idx) => (
                                  <div
                                    key={idx}
                                    className="flex-1 border-l"></div>
                                ))}
                              </div>

                              {/* Lessons */}
                              <div className="absolute inset-0 p-2">
                                {lessonsByTime[time]?.map((lesson) => {
                                  const position = getSwappedLessonPosition(
                                    lesson.roomId,
                                    lesson.duration
                                  );
                                  return (
                                    <div
                                      key={lesson.id}
                                      className="absolute rounded-md p-2 border border-gray-200 shadow-sm"
                                      style={{
                                        top: position.top,
                                        height: position.height,
                                        left: "4px",
                                        right: "4px",
                                        opacity: 0.95,
                                        backgroundColor: "#93C5FD",
                                      }}>
                                      <div className="text-xs font-medium  text-gray-800 truncate">
                                        {lesson.lessonName}
                                      </div>
                                      <div className="text-[10px] text-gray-500 truncate">
                                        {lesson.groupName}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  )}
                </div>
              </div>
              {/* Legend
              <div className="p-4 border-t flex items-center gap-4 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-100 border border-gray-200 rounded"></div>
                  <span>Guruhni ko'rish</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-100 border border-gray-200 rounded"></div>
                  <span>Darsni ko'chirish</span>
                </div>
              </div> */}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {openTransferModal && (
        <TransferLessonModal
          isOpen={openTransferModal}
          setIsOpen={setOpenTransferModal}
        />
      )}
    </div>
  );
};

export default Schedule;
