import { useGetTeacherBusyScheduleQuery, useGetTeacherSubjectsQuery } from "@/features/teacher/teacherApi";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface TeacherPersonalScheduleProps {
    branchId: number;
    teacherId: number;
}

const DAYS = [
    { key: "MONDAY", label: "Dushanba", short: "Du" },
    { key: "TUESDAY", label: "Seshanba", short: "Se" },
    { key: "WEDNESDAY", label: "Chorshanba", short: "Cho" },
    { key: "THURSDAY", label: "Payshanba", short: "Pa" },
    { key: "FRIDAY", label: "Juma", short: "Ju" },
    { key: "SATURDAY", label: "Shanba", short: "Sha" },
] as const;

const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function TeacherPersonalSchedule({ branchId, teacherId }: TeacherPersonalScheduleProps) {
    const { data: scheduleData, isLoading: isScheduleLoading } = useGetTeacherBusyScheduleQuery({
        branchId,
        teacherId,
    });

    const [selectedClassId, setSelectedClassId] = useState<string>("");
    const [selectedDayIndex, setSelectedDayIndex] = useState(0);

    const { data: subjectsData, isLoading: isSubjectsLoading } = useGetTeacherSubjectsQuery({
        branchId,
        teacherId,
    });

    // Unique classes for the Select dropdown
    const uniqueClasses = useMemo(() => {
        if (!subjectsData?.data?.classes) return [];
        const seen = new Set();
        return subjectsData.data.classes.filter((cls: any) => {
            const duplicate = seen.has(cls.id);
            seen.add(cls.id);
            return !duplicate;
        });
    }, [subjectsData]);

    useEffect(() => {
        if (uniqueClasses.length > 0 && !selectedClassId) {
            setSelectedClassId(uniqueClasses[0].id.toString());
        }
    }, [uniqueClasses]);

    const subjectsMap = useMemo(() => {
        if (!subjectsData?.data?.classes) return {};
        return subjectsData.data.classes.reduce((acc: any, cls: any) => {
            acc[cls.subject.id] = cls.subject;
            return acc;
        }, {});
    }, [subjectsData]);

    const roomsMap = useMemo(() => {
        if (!subjectsData?.data?.classes) return {};
        return subjectsData.data.classes.reduce((acc: any, cls: any) => {
            if (cls.room) acc[cls.room.id] = cls.room.name;
            return acc;
        }, {});
    }, [subjectsData]);

    const matchesFilter = (item: any) => {
        if (!selectedClassId) return true;
        const itemClassName = `${item.classNumber}${item.classLatter}`;
        const selectedClass = uniqueClasses.find((c: any) => c.id.toString() === selectedClassId);
        return selectedClass ? itemClassName === selectedClass.name : true;
    };

    const calendarData = useMemo(() => {
        if (!scheduleData?.data) return {};
        const map: Record<string, Record<number, any>> = {};
        DAYS.forEach(day => { map[day.key] = {}; });
        scheduleData.data.forEach((item: any) => {
            if (item.status === "ACTIVE" && matchesFilter(item) && map[item.lessonDay]) {
                map[item.lessonDay][item.lessonStart] = item;
            }
        });
        return map;
    }, [scheduleData, selectedClassId, subjectsData]);

    const teacherName = subjectsData?.data?.teacher?.fullname || "";

    // Get daily lesson count for each day
    const getDailyCount = (dayKey: string) => {
        if (!scheduleData?.data) return 0;
        return scheduleData.data.filter(
            (s: any) => s.lessonDay === dayKey && s.status === "ACTIVE" && matchesFilter(s)
        ).length;
    };

    if (isScheduleLoading || isSubjectsLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
            </div>
        );
    }

    const selectedDay = DAYS[selectedDayIndex];
    const dayLessons = calendarData[selectedDay.key] || {};
    const activePeriods = PERIODS.filter(p => dayLessons[p]);

    return (
        <div className="w-full space-y-4">
            {/* Class Filter */}
            <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Sinfni tanlang" />
                </SelectTrigger>
                <SelectContent>
                    {uniqueClasses.map((cls: any) => (
                        <SelectItem key={cls.id} value={cls.id?.toString()}>
                            {cls.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {/* Day Tabs - Mobile friendly */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                {DAYS.map((day, index) => {
                    const count = getDailyCount(day.key);
                    const isSelected = selectedDayIndex === index;
                    return (
                        <button
                            key={day.key}
                            onClick={() => setSelectedDayIndex(index)}
                            className={`flex-shrink-0 flex flex-col items-center px-3 py-2 rounded-xl transition-all text-center min-w-[56px] ${
                                isSelected
                                    ? "bg-[#7F56D9] text-white shadow-md"
                                    : "bg-[#F9FAFB] text-[#667085] hover:bg-[#F2F4F7]"
                            }`}
                        >
                            <span className="text-[13px] font-[600] leading-tight">{day.short}</span>
                            <span className={`text-[11px] mt-0.5 ${isSelected ? "text-white/70" : "text-[#98A2B3]"}`}>
                                {count} dars
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Selected Day Header */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => setSelectedDayIndex(Math.max(0, selectedDayIndex - 1))}
                    disabled={selectedDayIndex === 0}
                    className="p-1.5 rounded-lg hover:bg-[#F2F4F7] disabled:opacity-30 transition-colors"
                >
                    <ChevronLeft className="h-5 w-5 text-[#667085]" />
                </button>
                <h3 className="text-[15px] font-[600] text-[#101828]">
                    {selectedDay.label}
                    <span className="text-[#98A2B3] font-[400] ml-2">
                        {getDailyCount(selectedDay.key)} dars
                    </span>
                </h3>
                <button
                    onClick={() => setSelectedDayIndex(Math.min(DAYS.length - 1, selectedDayIndex + 1))}
                    disabled={selectedDayIndex === DAYS.length - 1}
                    className="p-1.5 rounded-lg hover:bg-[#F2F4F7] disabled:opacity-30 transition-colors"
                >
                    <ChevronRight className="h-5 w-5 text-[#667085]" />
                </button>
            </div>

            {/* Lessons for Selected Day */}
            <div className="space-y-3">
                {activePeriods.length > 0 ? (
                    activePeriods.map((period) => {
                        const lesson = dayLessons[period];
                        const subject = subjectsMap[lesson.subjectId];
                        const roomName = roomsMap[lesson.roomId] || "Xona";

                        return (
                            <ScheduleCard
                                key={period}
                                period={period}
                                lesson={lesson}
                                subject={subject}
                                roomName={roomName}
                                teacherName={teacherName}
                            />
                        );
                    })
                ) : (
                    <div className="text-center py-10 text-[#98A2B3] text-[14px]">
                        {selectedDay.label} kuni dars yo'q
                    </div>
                )}
            </div>
        </div>
    );
}

function ScheduleCard({
    period,
    lesson,
    subject,
    roomName,
    teacherName,
}: {
    period: number;
    lesson: any;
    subject: any;
    roomName: string;
    teacherName: string;
}) {
    const bgColor = subject?.color || "#7F56D9";
    const initial = teacherName ? teacherName.charAt(0).toUpperCase() : "T";

    return (
        <div className="flex items-stretch gap-3">
            {/* Period number */}
            <div className="flex flex-col items-center justify-center w-10 shrink-0">
                <span className="text-[18px] font-[700] text-[#344054]">{period}</span>
                <span className="text-[10px] text-[#98A2B3]">dars</span>
            </div>

            {/* Card */}
            <div
                className="flex-1 rounded-xl p-4 flex flex-col gap-2 shadow-sm"
                style={{ backgroundColor: bgColor }}
            >
                <div className="flex items-start justify-between">
                    <div>
                        <div className="text-white font-[700] text-[15px] leading-tight">
                            {subject?.name || "Fan"}
                        </div>
                        <div className="text-white/60 text-[12px] mt-1">
                            📍 {roomName}
                        </div>
                    </div>
                    <div className="bg-white/20 rounded-lg px-2.5 py-1 text-white text-[11px] font-[600]">
                        {`${period}-dars`}
                    </div>
                </div>

                <div className="flex items-center gap-2 mt-1">
                    <div className="h-7 w-7 rounded-full bg-white/25 flex items-center justify-center text-white text-[12px] font-[700] shrink-0">
                        {initial}
                    </div>
                    <div className="text-white/90 text-[13px] leading-tight truncate">
                        {teacherName}
                    </div>
                </div>
            </div>
        </div>
    );
}
