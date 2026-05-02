import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { MoreVertical, X } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useGetClassSubjectsQuery } from "@/features/attendance/attendanceApi";
import {
  useGetSchedulesQuery,
  useCreateScheduleMutation,
  useGetTeacherOwnScheduleQuery,
} from "@/features/schedules/scheduleApi";
import { BASE_URL_FILE, baseUrl } from "@/lib/constants";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useGetClassesShortInfoQuery } from "@/features/classes/classApi";
import {
  useGetTeacherSubjectsQuery,
  useGetTeacherSubjectsByClassQuery,
} from "@/features/teacher/teacherApi";

// Define constants
const DAYS_OF_WEEK = {
  MONDAY: "Dushanba",
  TUESDAY: "Seshanba",
  WEDNESDAY: "Chorshanba",
  THURSDAY: "Payshanba",
  FRIDAY: "Juma",
  SATURDAY: "Shanba",
} as const;

const DEFAULT_COLORS = [
  "#D1FAE5",
  "#DBEAFE",
  "#FEE2E2",
  "#E9D5FF",
  "#FEF3C7",
  "#FCE7F3",
];

const LESSONS_PER_DAY = 10;

// Define interfaces
interface Teacher {
  id: number;
  fullname: string;
  photo: string;
}

interface Room {
  id: number;
  name: string;
}

interface SubjectData {
  id: number;
  name: string;
  color: string;
  count: number;
  teacher: Teacher;
  room: Room;
  inactive: boolean;
}

interface Lesson {
  id: string | number;
  subjectName: string;
  roomName: string;
  teacherName: string;
  teacherPhoto: string;
  subjectId: number;
  roomId: number;
  teacherId: number;
  color: string;
}

interface GroupedLesson {
  subjectId: number;
  subjectName: string;
  roomName: string;
  teacherName: string;
  teacherPhoto: string;
  roomId: number;
  teacherId: number;
  color: string;
  totalCount: number;
  remainingCount: number;
}

interface ScheduleSlot {
  day: keyof typeof DAYS_OF_WEEK;
  lessonStart: number;
  lesson: Lesson | null;
}

interface BusyTeacherInfo {
  teacherId: number;
  lessonDay: keyof typeof DAYS_OF_WEEK;
  lessonStart: number;
  classNumber: number;
  classLatter: string;
}

interface ClassData {
  classId: number;
  className: string;
  room: string;
}

interface ScheduleApiResponse {
  id: number;
  lessonDay: keyof typeof DAYS_OF_WEEK;
  lessonStart: number;
  subject: SubjectData;
  room: Room;
  teacher: Teacher;
}

interface ManageScheduleProps {
  type: "dashboard" | "common";
}

export default function ManageSchedule({ type }: ManageScheduleProps) {
  const { branchId, userId, user } = useAuth();
  const isTeacher = user?.role === "TEACHER";
  const [selectedClass, setSelectedClass] = useState<number | null>(null);
  const [groupedLessons, setGroupedLessons] = useState<GroupedLesson[]>([]);
  const isDashboard = window.location.pathname.includes("dashboard");
  const path = window.location.pathname;
  // allTeachersBusy state olib tashlandi - API chaqiruvi kerak emas
  const [draggedLesson, setDraggedLesson] = useState<GroupedLesson | null>(
    null,
  );
  const [draggedFrom, setDraggedFrom] = useState<
    "available" | "schedule" | null
  >(null);
  const [draggedSlot, setDraggedSlot] = useState<{
    day: keyof typeof DAYS_OF_WEEK;
    lessonStart: number;
  } | null>(null);
  // Use ref to always have latest subjects without causing re-renders
  const subjectsRef = useRef<SubjectData[]>([]);
  // Ref to track all lessons (including those with 0 remaining) for drag from schedule
  const allLessonsRef = useRef<GroupedLesson[]>([]);

  const token = localStorage.getItem("accessToken") || "";

  // ============ TEACHER ROLE: O'qituvchining o'z sinflari ============
  const {
    data: teacherClassesData,
    isLoading: isLoadingTeacherClasses,
  } = useGetTeacherSubjectsQuery(
    { branchId, teacherId: userId },
    { skip: !branchId || !userId || !isTeacher }
  );

  // Teacher uchun tanlangan sinf fanlarini olish
  const {
    data: teacherSubjectsData,
    isLoading: isLoadingTeacherSubjects,
    refetch: refetchTeacherSubjects, // Added refetch
  } = useGetTeacherSubjectsByClassQuery(
    selectedClass!,
    { skip: !selectedClass || !isTeacher }
  );

  // ============ ADMIN/CREATOR ROLE: Barcha sinflar (qisqa ma'lumot) ============
  const {
    data: classesData,
    isLoading: isLoadingClasses,
    isError: isClassesError,
  } = useGetClassesShortInfoQuery(branchId, { skip: !branchId || isTeacher });

  // Teacher sinflarini parse qilish - API javobida data to'g'ridan-to'g'ri array
  const teacherClasses = Array.isArray(teacherClassesData?.data)
    ? teacherClassesData.data
    : teacherClassesData?.data?.classes || [];

  const formattedTeacherClasses = useMemo(() => {
    const classMap = new Map<number, any>();
    teacherClasses.forEach((cls: any) => {
      const classId = cls.id || cls.classId;
      if (!classMap.has(classId)) {
        classMap.set(classId, {
          classId,
          className: cls.className || ((cls.classNumber && cls.classLatter) ? `${cls.classNumber}${cls.classLatter}` : cls.name),
          description: cls.description || "",
          classNumber: cls.classNumber,
          classLatter: cls.classLatter,
          room: cls.room?.name || cls.room || "",
          subjects: [],
        });
      }
      if (cls.subject) {
        classMap.get(classId).subjects.push({
          id: cls.subject.id,
          name: cls.subject.name,
          color: cls.subject.color || "#E5E7EB",
          count: 1,
          teacher: cls.classTeacher || { id: 0, fullname: "" },
          room: cls.room || { id: 0, name: "" },
          inactive: false,
        });
      }
      if (cls.subjects && cls.subjects.length > 0) {
        classMap.get(classId).subjects.push(...cls.subjects);
      }
    });
    return Array.from(classMap.values());
  }, [teacherClasses]);

  // Parse class number and letter from class name
  const selectedClassData = isTeacher
    ? formattedTeacherClasses.find((cls: any) => cls.classId === selectedClass)
    : classesData?.success
      ? classesData.data.find((cls: ClassData) => cls.classId === selectedClass)
      : null;

  const classNumber = selectedClassData?.className
    ? parseInt(selectedClassData.className.match(/\d+/)?.[0] || "0", 10)
    : 0;
  const classLatter = selectedClassData?.className
    ? selectedClassData.className.match(/[A-Z]/)?.[0] || ""
    : "";

  // Fetch subjects for the selected class (Admin/Creator)
  const {
    data: classSubjectsData,
    isLoading: isLoadingSubjects,
    isError: isSubjectsError,
  } = useGetClassSubjectsQuery(
    {
      branchId,
      classNumber,
      classLatter,
    },
    {
      skip: !selectedClass || !classNumber || !classLatter || isTeacher,
    },
  );

  // Fetch schedule for the selected class (ADMIN)
  const {
    data: adminScheduleData,
    refetch: refetchAdminSchedule,
    isError: isAdminScheduleError,
  } = useGetSchedulesQuery(
    {
      branchId,
      classNumber,
      classLatter,
    },
    {
      skip: !selectedClass || !classNumber || !classLatter || isTeacher,
    }
  );

  // Fetch busy schedule for TEACHER (New API)
  const {
    data: teacherScheduleData
  } = useGetTeacherOwnScheduleQuery(
    { branchId: branchId! },
    { skip: !branchId || !isTeacher }
  );

  // API Selection Logic
  // Teacher: Both 'Subjects List' and 'Schedule Grid' use `teacherSubjectsData`
  // Admin: 'Subjects List' uses `classSubjectsData`, 'Schedule Grid' uses `adminScheduleData`

  const scheduleData = isTeacher ? teacherScheduleData : adminScheduleData;
  const refetchSchedule = isTeacher ? refetchTeacherSubjects : refetchAdminSchedule;
  const isScheduleError = isTeacher ? false : isAdminScheduleError; // Error handling simplified for teacher since we reuse subject query

  // Create schedule mutation
  const [createSchedule, { isLoading: isSaving }] = useCreateScheduleMutation();

  // Initialize schedule slots
  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlot[]>(() => {
    const slots: ScheduleSlot[] = [];
    const days = Object.keys(DAYS_OF_WEEK) as (keyof typeof DAYS_OF_WEEK)[];

    days.forEach((day) => {
      for (let i = 0; i < LESSONS_PER_DAY; i++) {
        slots.push({
          day,
          lessonStart: i,
          lesson: null,
        });
      }
    });

    return slots;
  });

  // Busy teachers API olib tashlandi - endi tekshirilmaydi

  // Set default selected class
  useEffect(() => {
    if (isTeacher) {
      // Teacher uchun birinchi sinfni tanlash
      if (formattedTeacherClasses.length > 0 && !selectedClass) {
        setSelectedClass(formattedTeacherClasses[0].classId);
      }
    } else {
      // Admin/Creator uchun
      if (classesData?.success && classesData.data.length > 0 && !selectedClass) {
        setSelectedClass(classesData.data[0].classId);
      }
    }
  }, [classesData, isTeacher, formattedTeacherClasses, selectedClass]);

  // Reset local drag counts when class changes
  useEffect(() => {
    if (selectedClass) {
      localDragCountRef.current = {};
    }
  }, [selectedClass]);

  // Track local drag count changes (separate from API data)
  const localDragCountRef = useRef<Record<number, number>>({});

  // Store initial subjects in ref when data loads
  useEffect(() => {
    const subjectsData = isTeacher ? teacherSubjectsData : classSubjectsData;
    if (subjectsData?.success && Array.isArray(subjectsData.data)) {
      subjectsRef.current = subjectsData.data;
      // Reset local drag counts when subjects change
      localDragCountRef.current = {};
    }
  }, [classSubjectsData, teacherSubjectsData, isTeacher]);

  // Initialize grouped lessons with API count (not affected by scheduleData)
  useEffect(() => {
    const subjectsData = isTeacher ? teacherSubjectsData : classSubjectsData;
    if (!subjectsData?.success || !Array.isArray(subjectsData.data)) {
      return;
    }

    const subjects = subjectsData.data;
    subjectsRef.current = subjects;

    // Initialize ALL lessons (for drag from schedule)
    const allGrouped: GroupedLesson[] = subjects.map((item: SubjectData, index: number) => {
      const apiCount = item.count;
      const localDragCount = localDragCountRef.current[item.id] || 0;
      const remainingCount = Math.max(0, apiCount - localDragCount);

      return {
        subjectId: item.id,
        subjectName: item.name,
        roomName: item.room?.name || "",
        teacherName: item.teacher?.fullname || (isTeacher ? user?.name || "Men" : ""),
        teacherPhoto: item.teacher?.photo
          ? `${BASE_URL_FILE}/${item.teacher.photo}`
          : "",
        roomId: item.room?.id || 0,
        teacherId: item.teacher?.id || (isTeacher ? userId : 0),
        color: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
        totalCount: apiCount,
        remainingCount: remainingCount,
      };
    });

    // Store all lessons in ref (for schedule drag)
    allLessonsRef.current = allGrouped;

    // Filter for display - only count > 0
    const grouped = allGrouped.filter((item) => item.totalCount > 0);
    setGroupedLessons(grouped);
  }, [classSubjectsData, teacherSubjectsData, isTeacher, user, userId]);

  // Update schedule slots from API data (separate effect)
  useEffect(() => {
    if (isTeacher) {
      // TEACHER LOGIC
      if (!teacherScheduleData?.success || !teacherScheduleData.data || !selectedClassData) {
        return;
      }

      const days = Object.keys(DAYS_OF_WEEK) as (keyof typeof DAYS_OF_WEEK)[];
      const newSlots: ScheduleSlot[] = [];
      days.forEach((day) => {
        for (let i = 0; i < LESSONS_PER_DAY; i++) {
          newSlots.push({
            day,
            lessonStart: i,
            lesson: null,
          });
        }
      });

      // Filter and map teacher's schedule data
      // API returns all classes for the teacher, we need to filter for the currently selected class
      const currentClassSchedule = teacherScheduleData.data.filter((item: any) =>
        item.classNumber === classNumber && item.classLatter === classLatter
      );

      currentClassSchedule.forEach((item: any) => {
        const slotIndex = newSlots.findIndex(
          (slot) =>
            slot.day === item.lessonDay &&
            slot.lessonStart === item.lessonStart - 1,
        );

        if (slotIndex !== -1) {
          // Find subject details from the subjects list because API returns only subjectId
          const subjectDetails = subjectsRef.current.find(s => s.id === item.subjectId);

          newSlots[slotIndex].lesson = {
            id: item.id,
            subjectName: subjectDetails?.name || "Fan",
            roomName: subjectDetails?.room?.name || "Xona", // API doesn't return room name directly sometimes depending on endpoint, fallback
            teacherName: user?.name || "Men",
            teacherPhoto: "",
            subjectId: item.subjectId,
            roomId: item.roomId,
            teacherId: item.teacherId,
            color: subjectDetails?.color || "#E5E7EB",
          };
        }
      });

      setScheduleSlots(newSlots);

    } else {
      // ADMIN LOGIC
      if (
        !adminScheduleData?.success ||
        !adminScheduleData.data.schedule ||
        !selectedClass ||
        !classNumber ||
        !classLatter
      ) {
        return;
      }

      const days = Object.keys(DAYS_OF_WEEK) as (keyof typeof DAYS_OF_WEEK)[];

      // Create empty slots
      const newSlots: ScheduleSlot[] = [];
      days.forEach((day) => {
        for (let i = 0; i < LESSONS_PER_DAY; i++) {
          newSlots.push({
            day,
            lessonStart: i,
            lesson: null,
          });
        }
      });

      // Fill slots with schedule data
      adminScheduleData.data.schedule.forEach((item: ScheduleApiResponse) => {
        const slotIndex = newSlots.findIndex(
          (slot) =>
            slot.day === item.lessonDay &&
            slot.lessonStart === item.lessonStart - 1,
        );

        if (slotIndex !== -1) {
          newSlots[slotIndex].lesson = {
            id: item.id,
            subjectName: item.subject.name,
            roomName: item.room.name,
            teacherName: item.teacher.fullname,
            teacherPhoto: item.teacher.photo
              ? `${BASE_URL_FILE}/${item.teacher.photo}`
              : "",
            subjectId: item.subject.id,
            roomId: item.room.id,
            teacherId: item.teacher.id,
            color: item.subject.color || "#E5E7EB",
          };
        }
      });

      setScheduleSlots(newSlots);
    }
  }, [scheduleData, selectedClass, classNumber, classLatter, isTeacher, teacherScheduleData, adminScheduleData, selectedClassData, user]);

  // Function to update remaining counts - for local drag/drop operations only
  const updateRemainingCounts = useCallback(
    (subjectId: number, delta: number) => {
      // Update local drag count
      localDragCountRef.current[subjectId] =
        (localDragCountRef.current[subjectId] || 0) + delta;

      // Recalculate grouped lessons
      const subjects = subjectsRef.current;
      if (subjects.length === 0) return;

      const allGrouped: GroupedLesson[] = subjects.map((item: SubjectData, index: number) => {
        const apiCount = item.count;
        const localDragCount = localDragCountRef.current[item.id] || 0;
        const remainingCount = Math.max(0, apiCount - localDragCount);

        return {
          subjectId: item.id,
          subjectName: item.name,
          roomName: item.room?.name || "",
          teacherName: item.teacher?.fullname || (isTeacher ? user?.name || "Men" : ""),
          teacherPhoto: item.teacher?.photo
            ? `${BASE_URL_FILE}/${item.teacher.photo}`
            : "",
          roomId: item.room?.id || 0,
          teacherId: item.teacher?.id || (isTeacher ? userId : 0),
          color: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
          totalCount: apiCount,
          remainingCount: remainingCount,
        };
      });

      // Update all lessons ref
      allLessonsRef.current = allGrouped;

      // Filter for display
      const grouped = allGrouped.filter((item) => item.totalCount > 0);
      setGroupedLessons(grouped);
    },
    [isTeacher, user, userId],
  );

  // Handle drag start
  const handleDragStart = useCallback(
    (
      lesson: GroupedLesson,
      from: "available" | "schedule",
      slot?: { day: keyof typeof DAYS_OF_WEEK; lessonStart: number },
    ) => {
      // Prevent dragging if remaining count is 0 and dragging from available
      if (from === "available" && lesson.remainingCount <= 0) {
        toast.error("Bu fan uchun dars soatlari tugadi!");
        return;
      }

      setDraggedLesson(lesson);
      setDraggedFrom(from);
      if (slot) {
        setDraggedSlot(slot);
      }
    },
    [],
  );

  // Handle drop to schedule slot
  const handleDropToSlot = useCallback(
    (day: keyof typeof DAYS_OF_WEEK, lessonStart: number) => {
      if (!draggedLesson) return;

      const slotIndex = scheduleSlots.findIndex(
        (slot) => slot.day === day && slot.lessonStart === lessonStart,
      );

      if (slotIndex === -1) return;

      // Check if slot is already occupied
      if (scheduleSlots[slotIndex].lesson) {
        toast.error("Bu vaqt oralig'i allaqachon band!");
        resetDragState();
        return;
      }

      // Check if there are remaining lessons available
      if (draggedFrom === "available" && draggedLesson.remainingCount <= 0) {
        toast.error("Bu fan uchun dars soatlari tugadi!");
        resetDragState();
        return;
      }

      // Teacher busy check olib tashlandi

      const newSlots = [...scheduleSlots];
      const newLesson: Lesson = {
        id: `${draggedLesson.subjectId}-${Date.now()}`,
        subjectName: draggedLesson.subjectName,
        roomName: draggedLesson.roomName,
        teacherName: draggedLesson.teacherName,
        teacherPhoto: draggedLesson.teacherPhoto,
        subjectId: draggedLesson.subjectId,
        roomId: draggedLesson.roomId,
        teacherId: draggedLesson.teacherId,
        color: draggedLesson.color,
      };

      newSlots[slotIndex].lesson = newLesson;

      // Clear old slot if moving within schedule
      if (draggedFrom === "schedule" && draggedSlot) {
        const oldSlotIndex = scheduleSlots.findIndex(
          (slot) =>
            slot.day === draggedSlot.day &&
            slot.lessonStart === draggedSlot.lessonStart,
        );
        if (oldSlotIndex !== -1) {
          newSlots[oldSlotIndex].lesson = null;
        }
      }

      setScheduleSlots(newSlots);

      // Update remaining counts - only for drags from available panel
      if (draggedFrom === "available") {
        updateRemainingCounts(draggedLesson.subjectId, 1); // +1 means one more placed
      }
      // Moving within schedule doesn't change the count

      resetDragState();
    },
    [
      draggedLesson,
      draggedFrom,
      draggedSlot,
      scheduleSlots,
      classNumber,
      classLatter,
      updateRemainingCounts,
    ],
  );

  // Remove lesson from slot
  const handleRemoveFromSlot = useCallback(
    (day: keyof typeof DAYS_OF_WEEK, lessonStart: number) => {
      const slotIndex = scheduleSlots.findIndex(
        (slot) => slot.day === day && slot.lessonStart === lessonStart,
      );

      if (slotIndex === -1 || !scheduleSlots[slotIndex].lesson) return;

      const removedLesson = scheduleSlots[slotIndex].lesson!;
      const newSlots = [...scheduleSlots];
      newSlots[slotIndex].lesson = null;
      setScheduleSlots(newSlots);

      // Update remaining counts after removal - give back 1
      updateRemainingCounts(removedLesson.subjectId, -1); // -1 means one less placed
    },
    [scheduleSlots, updateRemainingCounts],
  );

  // Reset drag state
  const resetDragState = useCallback(() => {
    setDraggedLesson(null);
    setDraggedFrom(null);
    setDraggedSlot(null);
  }, []);

  // Handle save schedule
  const handleSave = async () => {
    try {
      const scheduleBody = scheduleSlots
        .filter((slot) => slot.lesson !== null)
        .map((slot) => ({
          classNumber: classNumber,
          classLatter: classLatter,
          lessonDay: slot.day,
          lessonStart: slot.lessonStart + 1,
          subjectId: slot.lesson!.subjectId,
          roomId: slot.lesson!.roomId,
          teacherId: slot.lesson!.teacherId,
          branchId: branchId,
        }));

      if (scheduleBody.length === 0) {
        toast.error("Dars jadvali bo'sh. Iltimos, darslarni joylashtiring.");
        return;
      }

      await createSchedule(scheduleBody).unwrap();
      toast.success("Dars jadvali muvaffaqiyatli saqlandi!");

      // Refetch schedule - useEffect will automatically update groupedLessons
      await refetchSchedule();
    } catch (error: any) {
      console.error("Saqlashda xato:", error);
      toast.error(error?.data?.message || "Saqlashda xatolik yuz berdi");
    }
  };

  // Calculate scheduled lessons count for a day
  const getScheduledLessonsCount = useCallback(
    (day: keyof typeof DAYS_OF_WEEK) => {
      return scheduleSlots.filter(
        (slot) => slot.day === day && slot.lesson !== null,
      ).length;
    },
    [scheduleSlots],
  );

  // Calculate stack layers for visualization
  const calculateStackLayers = useCallback((remainingCount: number) => {
    if (remainingCount <= 0) return 0;
    return Math.min(remainingCount, 3); // Max 3 layers for visual effect
  }, []);

  // Handle errors
  useEffect(() => {
    if (isClassesError) {
      toast.error("Sinflarni yuklashda xatolik");
    }
    if (isSubjectsError) {
      toast.error("Fanlarni yuklashda xatolik");
    }
    if (isScheduleError) {
      toast.error("Jadvalni yuklashda xatolik");
    }
  }, [isClassesError, isSubjectsError, isScheduleError]);

  const days = Object.entries(DAYS_OF_WEEK) as [
    keyof typeof DAYS_OF_WEEK,
    string,
  ][];

  // Teacher uchun sinflar yoki Admin/Creator uchun barcha sinflar
  const availableClasses = isTeacher
    ? formattedTeacherClasses
    : (classesData?.success ? classesData.data : []);

  const isLoadingAnyClasses = isTeacher ? isLoadingTeacherClasses : isLoadingClasses;
  const isLoadingAnySubjects = isTeacher ? isLoadingTeacherSubjects : isLoadingSubjects;

  // Render loading states
  if (isLoadingAnyClasses) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 rounded-lg flex items-center justify-center">
        <div className="text-center">Sinflar yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div className={`  min-h-screen bg-gray-50 p-6 rounded-lg`}>
      <div className="mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Select
                value={selectedClass?.toString() || ""}
                onValueChange={(value) => setSelectedClass(Number(value))}
                disabled={isLoadingAnyClasses}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Sinf tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {availableClasses.map((cls: any) => (
                    <SelectItem
                      key={cls.classId}
                      value={cls.classId.toString()}>
                      {cls.className}{cls.description ? ` - ${cls.description}` : ""}{cls.room ? ` (${cls.room})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {type === "common" && !isTeacher && (
              <Button
                onClick={handleSave}
                disabled={isSaving || !selectedClass}
                className="bg-purple-600 hover:bg-purple-700">
                {isSaving ? "Saqlanmoqda..." : "Saqlash"}
              </Button>
            )}
          </div>
        </div>

        {!selectedClass ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <p className="text-gray-500">Iltimos, sinf tanlang</p>
          </div>
        ) : (
          <div
            className={`grid ${path === "/management/manage-schedule" || isTeacher ? "grid-cols-12 " : "grid-cols-10 pointer-events-none"} gap-6`}>
            {(path === "/management/manage-schedule" || isTeacher) && (
              <div className="col-span-2">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      Darslar
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {isLoadingAnySubjects ? (
                      <div className="text-center text-sm text-gray-500 py-4">
                        Darslar yuklanmoqda...
                      </div>
                    ) : groupedLessons.length === 0 ? (
                      <div className="text-center text-sm text-gray-500 py-4">
                        Mavjud darslar yo'q
                      </div>
                    ) : (
                      groupedLessons.map((lesson) => {
                        if (lesson.remainingCount <= 0) return null; // Hide if used up

                        const stackLayers = calculateStackLayers(
                          lesson.remainingCount,
                        );
                        const isAvailable = lesson.remainingCount > 0;

                        return (
                          <div key={lesson.subjectId} className="relative ">
                            <div className="relative">
                              {/* Stack effect for available lessons */}
                              {Array.from(
                                { length: stackLayers },
                                (_, index) => (
                                  <div
                                    key={index}
                                    className="absolute rounded-lg border shadow-sm"
                                    style={{
                                      backgroundColor: lesson.color,
                                      top: `${(index + 1) * 3}px`,
                                      left: `${(index + 1) * 3}px`,
                                      right: `${-(index + 1) * 3}px`,
                                      bottom: `${-(index + 1) * 3}px`,
                                      zIndex: 10 - index,
                                      opacity: isAvailable ? 0.8 : 0.3,
                                    }}
                                  />
                                ),
                              )}

                              <div
                                draggable
                                onDragStart={() =>
                                  handleDragStart(lesson, "available")
                                }
                                onClick={() => {
                                  // Always available
                                }}
                                className={`relative p-3 rounded-lg border transition-all z-20 cursor-move hover:shadow-lg`}
                                style={{
                                  backgroundColor: lesson.color,
                                  marginBottom: `${stackLayers * 3}px`,
                                  marginRight: `${stackLayers * 3}px`,
                                }}>
                                {/* Qolgan darslar soni badge */}
                                <div
                                  className="absolute -top-1 -right-1 z-30 min-w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm"
                                  style={{
                                    backgroundColor:
                                      lesson.remainingCount > 0
                                        ? "#EF4444"
                                        : "#9CA3AF",
                                  }}>
                                  {lesson.remainingCount}
                                </div>

                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <h4
                                      className={`text-xs font-semibold mb-1 ${isAvailable
                                        ? "text-gray-900"
                                        : "text-gray-600"
                                        }`}>
                                      {lesson.subjectName}
                                    </h4>
                                    <p
                                      className={`text-xs ${isAvailable
                                        ? "text-gray-600"
                                        : "text-gray-500"
                                        }`}>
                                      {lesson.roomName}
                                    </p>
                                  </div>
                                  <button
                                    className={`${isAvailable
                                      ? "text-gray-400 hover:text-gray-600"
                                      : "text-gray-300"
                                      }`}>
                                    <MoreVertical size={14} />
                                  </button>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Avatar className="w-8 h-8">
                                    <AvatarImage
                                      src={lesson.teacherPhoto}
                                      alt={lesson.teacherName}
                                      className={
                                        !isAvailable ? "opacity-60" : ""
                                      }
                                    />
                                    <AvatarFallback
                                      className={`text-[10px] font-medium ${!isAvailable ? "bg-gray-200 text-gray-500" : "bg-emerald-200 text-emerald-700"
                                        }`}>
                                      {lesson.teacherName
                                        .split(" ")
                                        .map((word) => word[0])
                                        .join("")
                                        .toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>

                                  <div>
                                    <p
                                      className={`text-xs font-medium ${isAvailable
                                        ? "text-gray-900"
                                        : "text-gray-600"
                                        }`}>
                                      {lesson.teacherName}
                                    </p>
                                    <p
                                      className={`text-[10px] ${isAvailable
                                        ? "text-gray-500"
                                        : "text-gray-400"
                                        }`}>
                                      O'qituvchi
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            <div
              className={`${isDashboard ? "col-span-12" : "col-span-10"} w-full`}>
              <div
                className={`bg-white rounded-lg shadow-sm overflow-hidden w-full`}>
                <div className="grid grid-cols-6">
                  {days.map(([key, name]) => (
                    <div
                      key={key}
                      className="p-3 text-center border-b border-r last:border-r-0">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                        <div className="text-sm font-semibold text-gray-900">
                          {name}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {getScheduledLessonsCount(key)} dars
                      </div>
                    </div>
                  ))}
                </div>

                {Array.from({ length: LESSONS_PER_DAY }, (_, rowIndex) => (
                  <div key={rowIndex} className="grid grid-cols-6">
                    {days.map(([dayKey]) => {
                      const slot = scheduleSlots.find(
                        (s) => s.day === dayKey && s.lessonStart === rowIndex,
                      );

                      // Teacher busy check olib tashlandi
                      const isTeacherBusy = false;

                      return (
                        <div
                          key={`${dayKey}-${rowIndex}`}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleDropToSlot(dayKey, rowIndex)}
                          className={`relative border-r border-b last:border-r-0 p-3 min-h-[140px] transition-colors ${isTeacherBusy
                            ? "bg-yellow-50 cursor-not-allowed"
                            : "hover:bg-gray-50"
                            }`}>
                          <div className="absolute top-1 left-1 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-semibold text-gray-600">
                            {rowIndex + 1}
                          </div>

                          {isTeacherBusy && !slot?.lesson ? (
                            <div className="flex flex-col items-center justify-center h-full text-center">
                              <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-2">
                                <X size={24} className="text-yellow-600" />
                              </div>
                              <p className="text-xs font-semibold text-yellow-700 mb-1">
                                O'qituvchi band
                              </p>
                              <p className="text-[10px] text-yellow-600">
                                Boshqa sinfda dars
                              </p>
                            </div>
                          ) : slot?.lesson ? (
                            <div
                              draggable
                              onDragStart={() => {
                                // Use allLessonsRef to find lesson even if remainingCount is 0
                                const groupedLesson = allLessonsRef.current.find(
                                  (l) => l.subjectId === slot.lesson!.subjectId,
                                );
                                if (groupedLesson) {
                                  handleDragStart(groupedLesson, "schedule", {
                                    day: dayKey,
                                    lessonStart: rowIndex,
                                  });
                                } else {
                                  // Fallback: create lesson from slot data
                                  const fallbackLesson: GroupedLesson = {
                                    subjectId: slot.lesson!.subjectId,
                                    subjectName: slot.lesson!.subjectName,
                                    roomName: slot.lesson!.roomName,
                                    teacherName: slot.lesson!.teacherName,
                                    teacherPhoto: slot.lesson!.teacherPhoto,
                                    roomId: slot.lesson!.roomId,
                                    teacherId: slot.lesson!.teacherId,
                                    color: slot.lesson!.color,
                                    totalCount: 1,
                                    remainingCount: 0,
                                  };
                                  handleDragStart(fallbackLesson, "schedule", {
                                    day: dayKey,
                                    lessonStart: rowIndex,
                                  });
                                }
                              }}
                              className="p-3 rounded-lg border cursor-move h-full relative group"
                              style={{ backgroundColor: slot.lesson.color }}>
                              <button
                                onClick={() =>
                                  handleRemoveFromSlot(dayKey, rowIndex)
                                }
                                className="absolute top-2 right-2 w-5 h-5 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-50">
                                <X size={12} className="text-red-600" />
                              </button>
                              <div className="mb-2 mt-4">
                                <h4 className={`text-xs font-semibold mb-1 ${typeof slot.lesson.id === 'number' ? "text-white" : "text-gray-900"}`}>
                                  {slot.lesson.subjectName}
                                </h4>
                                <p className={`text-xs ${typeof slot.lesson.id === 'number' ? "text-white/80" : "text-gray-600"}`}>
                                  {slot.lesson.roomName}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <Avatar className="w-8 h-8">
                                  <AvatarImage
                                    src={slot.lesson.teacherPhoto}
                                    alt={slot.lesson.teacherName}
                                  />
                                  <AvatarFallback className={`text-[10px] font-medium ${typeof slot.lesson.id === 'number' ? "bg-white/30 text-white" : "bg-gray-200 text-gray-700"}`}>
                                    {slot.lesson.teacherName
                                      .split(" ")
                                      .map((word) => word[0])
                                      .join("")
                                      .toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>

                                <div>
                                  <p className={`text-xs font-medium ${typeof slot.lesson.id === 'number' ? "text-white" : "text-gray-900"}`}>
                                    {slot.lesson.teacherName}
                                  </p>
                                  <p className={`text-[10px] ${typeof slot.lesson.id === 'number' ? "text-white/70" : "text-gray-500"}`}>
                                    O'qituvchi
                                  </p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center h-full">
                              <div className="w-10 h-10 rounded-full border-2 border-dashed border-gray-300 text-gray-400 hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50 transition-all text-xl flex items-center justify-center">
                                +
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
