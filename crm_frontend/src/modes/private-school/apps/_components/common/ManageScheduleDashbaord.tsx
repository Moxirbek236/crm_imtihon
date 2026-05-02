import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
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
import { useGetClassesByBranchQuery } from "@/features/classes/classApi";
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

type DayKey = keyof typeof DAYS_OF_WEEK;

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
  isOpen?: boolean;
}

export default function ManageSchedule({ type, isOpen = true }: ManageScheduleProps) {
  const { branchId, userId, user } = useAuth();
  const { t } = useTranslation();
  const isTeacher = user?.role === "TEACHER";
  const [selectedClass, setSelectedClass] = useState<number | null>(null);
  const [selectedMobileDay, setSelectedMobileDay] = useState<DayKey>(() => {
    const todayIndex = new Date().getDay(); // 0=Sun, 1=Mon...
    const dayKeys: DayKey[] = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    // Sunday (0) → default to Monday, otherwise map 1-6
    return todayIndex >= 1 && todayIndex <= 6 ? dayKeys[todayIndex - 1] : "MONDAY";
  });
  const [groupedLessons, setGroupedLessons] = useState<GroupedLesson[]>([]);
  const isDashboard = window.location.pathname.includes("dashboard");
  const path = window.location.pathname;
  const [allTeachersBusy, setAllTeachersBusy] = useState<
    Map<string, BusyTeacherInfo>
  >(new Map());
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
  const dayTabsRef = useRef<HTMLDivElement | null>(null);

  const token = localStorage.getItem("accessToken") || "";

  // ============ TEACHER ROLE: O'qituvchining o'z sinflari ============
  const {
    data: teacherClassesData,
    isLoading: isLoadingTeacherClasses,
  } = useGetTeacherSubjectsQuery(
    { branchId, teacherId: userId },
    { skip: !branchId || !userId || !isTeacher || !isOpen }
  );

  // Teacher uchun tanlangan sinf fanlarini olish (KERAK EMAS, chunki subjects teacherClassesData ichida keladi)
  // const {
  //   data: teacherSubjectsData,
  //   isLoading: isLoadingTeacherSubjects,
  //   refetch: refetchTeacherSubjects,
  // } = useGetTeacherSubjectsByClassQuery(
  //   selectedClass!,
  //   { skip: !selectedClass || !isTeacher || !isOpen }
  // );

  const isLoadingTeacherSubjects = false; // Mock loading state

  // ============ ADMIN/CREATOR ROLE: Barcha sinflar ============
  const {
    data: classesData,
    isLoading: isLoadingClasses,
    isError: isClassesError,
  } = useGetClassesByBranchQuery(branchId, { skip: !branchId || isTeacher || !isOpen });

  // Teacher sinflarini parse qilish - API javobida data to'g'ridan-to'g'ri array
  // Memoize formatted classes to prevent infinite loops
  const formattedTeacherClasses = useMemo(() => {
    const rawClasses = Array.isArray(teacherClassesData?.data)
      ? teacherClassesData.data
      : teacherClassesData?.data?.classes || [];

    // Yangi API har bir fan uchun alohida class entry qaytaradi
    // Shu sababli avval subjectlarni classId bo'yicha guruhlaymiz
    const classMap = new Map<number, any>();
    rawClasses.forEach((cls: any) => {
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
      // Har bir entry dan subject ni yig'amiz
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
      // Eski format uchun (subjects array)
      if (cls.subjects && cls.subjects.length > 0) {
        classMap.get(classId).subjects.push(...cls.subjects);
      }
    });

    return Array.from(classMap.values());
  }, [teacherClassesData]);

  // Parse class number and letter from class name
  // Memoize selectedClassData
  const selectedClassData = useMemo(() => {
    return isTeacher
      ? formattedTeacherClasses.find((cls: any) => cls.classId === selectedClass)
      : classesData?.success
        ? classesData.data.find((cls: ClassData) => cls.classId === selectedClass)
        : null;
  }, [isTeacher, formattedTeacherClasses, selectedClass, classesData]);

  const classNumber = selectedClassData?.classNumber
    ? selectedClassData.classNumber
    : selectedClassData?.className
      ? parseInt(selectedClassData.className.match(/\d+/)?.[0] || "0", 10)
      : 0;

  const classLatter = selectedClassData?.classLatter
    ? selectedClassData.classLatter
    : selectedClassData?.className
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
      skip: !selectedClass || !classNumber || !classLatter || isTeacher || !isOpen,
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
      skip: !selectedClass || !classNumber || !classLatter || !isOpen || isTeacher,
    }
  );

  // Fetch busy schedule for TEACHER (New API)
  const {
    data: teacherScheduleData
  } = useGetTeacherOwnScheduleQuery(
    { branchId: branchId! },
    { skip: !branchId || !isTeacher || !isOpen }
  );

  // API Selection Logic
  // Teacher: 'Schedule Grid' uses manual fetch from "busy" API
  // Admin: 'Subjects List' uses `classSubjectsData`, 'Schedule Grid' uses `adminScheduleData`

  // API Selection Logic
  // Teacher endi Admin kabi schedule data ni oladi (read-only)
  const scheduleData = isTeacher ? teacherScheduleData : adminScheduleData;
  const refetchSchedule = isTeacher ? async () => { } : refetchAdminSchedule;
  const isScheduleError = isTeacher ? false : isAdminScheduleError;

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

  // Fetch busy teachers data
  useEffect(() => {
    const fetchBusyTeachers = async () => {
      if (!classSubjectsData?.success || !branchId) return;

      const teacherIds = classSubjectsData.data.map(
        (item: SubjectData) => item.teacher.id,
      );

      try {
        const results = await Promise.all(
          teacherIds.map((teacherId: number) =>
            fetch(
              `${baseUrl}/schedules/teacher/busy/${branchId}?teacherId=${teacherId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              },
            ).then((res) => res.json()),
          ),
        );

        const busyMap = new Map<string, BusyTeacherInfo>();
        results.forEach((result: any) => {
          if (result.success && result.data) {
            result.data.forEach((item: any) => {
              const key = `${item.teacherId}-${item.lessonDay}-${item.lessonStart - 1
                }`;
              busyMap.set(key, {
                teacherId: item.teacherId,
                lessonDay: item.lessonDay,
                lessonStart: item.lessonStart - 1,
                classNumber: item.classNumber,
                classLatter: item.classLatter,
              });
            });
          }
        });

        setAllTeachersBusy(busyMap);
      } catch (error) {
        console.error("Failed to fetch busy teachers:", error);
        toast.error(
          t("SchoolTeacher_Dashboard_O'qituvchilarning bandlik ma'lumotlarini yuklashda xatolik"),
        );
      }
    };

    fetchBusyTeachers();
  }, [classSubjectsData, branchId, token]);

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

  // Track local drag count changes (separate from API data)
  const localDragCountRef = useRef<Record<number, number>>({});

  // Store initial subjects in ref when data loads
  // Store initial subjects in ref when data loads
  useEffect(() => {
    // Teacher uchun subjects ni selectedClassData dan olamiz
    if (isTeacher && selectedClassData?.subjects) {
      subjectsRef.current = selectedClassData.subjects.map((s: any) => ({
        id: s.id,
        name: s.name,
        color: s.color,
        count: 1, // Default count
        teacher: { id: userId, fullname: user?.name, photo: "" }, // Default teacher info
        room: { id: 0, name: selectedClassData.room || "" }, // Default room
        inactive: false
      }));
      localDragCountRef.current = {};
      return;
    }

    const subjectsData = classSubjectsData; // For Admin/Creator
    if (subjectsData?.success && Array.isArray(subjectsData.data)) {
      subjectsRef.current = subjectsData.data;
      // Reset local drag counts when subjects change
      localDragCountRef.current = {};
    }
  }, [classSubjectsData, isTeacher, selectedClassData, userId, user]);

  // Initialize grouped lessons with API count (not affected by scheduleData)
  useEffect(() => {
    let subjects: SubjectData[] = [];

    if (isTeacher && selectedClassData?.subjects) {
      subjects = selectedClassData.subjects.map((s: any) => ({
        id: s.id,
        name: s.name,
        color: s.color,
        count: 1, // Default count for teacher's subjects
        teacher: { id: userId, fullname: user?.name || "", photo: "" }, // Default teacher info
        room: { id: 0, name: selectedClassData.room || "" }, // Default room
        inactive: false
      }));
    } else if (classSubjectsData?.success && Array.isArray(classSubjectsData.data)) {
      subjects = classSubjectsData.data;
    } else {
      return;
    }
    subjectsRef.current = subjects;

    // Initialize grouped lessons with count from API directly
    const grouped: GroupedLesson[] = subjects.map(
      (item: SubjectData, index: number) => {
        // User requested single-use behavior (1 per item).
        const apiCount = item.count || 1;

        // Subtract only local drag count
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
      },
    );

    setGroupedLessons(grouped);
  }, [classSubjectsData, isTeacher, user, userId, selectedClassData]);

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
            roomName: subjectDetails?.room?.name || "Xona",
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
  }, [scheduleData, selectedClass, classNumber, classLatter, isTeacher, branchId, userId, token, selectedClassData, teacherScheduleData, adminScheduleData]);

  // Function to update remaining counts - for local drag/drop operations only
  const updateRemainingCounts = useCallback(
    (subjectId: number, delta: number) => {
      // Update local drag count
      localDragCountRef.current[subjectId] =
        (localDragCountRef.current[subjectId] || 0) + delta;

      // Recalculate grouped lessons
      const subjects = subjectsRef.current;
      if (subjects.length === 0) return;

      const grouped: GroupedLesson[] = subjects.map(
        (item: SubjectData, index: number) => {
          // User requested single-use behavior (1 per item).
          const apiCount = item.count || 1;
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
        },
      );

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
        toast.error(t("SchoolTeacher_Dashboard_Bu fan uchun dars soatlari tugadi!"));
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
        toast.error(t("SchoolTeacher_Dashboard_Bu vaqt oralig'i allaqachon band!"));
        resetDragState();
        return;
      }

      // Check if there are remaining lessons available
      if (draggedFrom === "available" && draggedLesson.remainingCount <= 0) {
        toast.error(t("SchoolTeacher_Dashboard_Bu fan uchun dars soatlari tugadi!"));
        resetDragState();
        return;
      }

      // Check teacher availability
      const teacherBusyKey = `${draggedLesson.teacherId}-${day}-${lessonStart}`;
      const busyInfo = allTeachersBusy.get(teacherBusyKey);

      if (busyInfo) {
        // Allow if it's the same class (for rescheduling)
        if (
          busyInfo.classNumber === classNumber &&
          busyInfo.classLatter === classLatter
        ) {
          // Continue with the operation
        } else {
          toast.error(
            `O'qituvchi bu vaqtda ${busyInfo.classNumber}-${busyInfo.classLatter} sinfida dars o'tmoqda`,
          );
          resetDragState();
          return;
        }
      }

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
      allTeachersBusy,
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
        toast.error(t("SchoolTeacher_Dashboard_Dars jadvali bo'sh. Iltimos, darslarni joylashtiring."));
        return;
      }

      await createSchedule(scheduleBody).unwrap();
      toast.success(t("SchoolTeacher_Dashboard_Dars jadvali muvaffaqiyatli saqlandi!"));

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
      toast.error(t("SchoolTeacher_Dashboard_Sinflarni yuklashda xatolik"));
    }
    if (isSubjectsError) {
      toast.error(t("SchoolTeacher_Dashboard_Fanlarni yuklashda xatolik"));
    }
    if (isScheduleError) {
      toast.error(t("SchoolTeacher_Dashboard_Jadvalni yuklashda xatolik"));
    }
  }, [isClassesError, isSubjectsError, isScheduleError, t]);

  const days = useMemo(() => Object.entries(DAYS_OF_WEEK).map(([key, name]) => [key, t(`SchoolTeacher_Dashboard_${name}`)]) as [DayKey, string][], [t]);

  useEffect(() => {
    if (!isOpen) return;
    // Small delay to ensure DOM is rendered after accordion opens
    const timeout = setTimeout(() => {
      const tabsContainer = dayTabsRef.current;
      if (!tabsContainer) return;

      const selectedBtn = tabsContainer.querySelector(
        `[data-day="${selectedMobileDay}"]`
      ) as HTMLElement | null;

      if (!selectedBtn) return;

      const scrollLeft =
        selectedBtn.offsetLeft - tabsContainer.clientWidth / 2 + selectedBtn.clientWidth / 2;

      tabsContainer.scrollTo({
        left: Math.max(0, scrollLeft),
        behavior: "smooth",
      });
    }, 100);
    return () => clearTimeout(timeout);
  }, [selectedMobileDay, isOpen]);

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
        <div className="text-center">{t("SchoolTeacher_Dashboard_Sinflar yuklanmoqda...")}</div>
      </div>
    );
  }

  return (
    <div className={` min-h-screen bg-gray-50 p-2 sm:p-6 rounded-lg`}>
      <div className="max-w-full mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Select
                value={selectedClass?.toString() || ""}
                onValueChange={(value) => setSelectedClass(Number(value))}
                disabled={isLoadingAnyClasses}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder={t("SchoolTeacher_Dashboard_Sinf tanlang")} />
                </SelectTrigger>
                <SelectContent>
                  {availableClasses.map((cls: any) => (
                    <SelectItem
                      key={cls.classId}
                      value={cls.classId.toString()}>
                      {cls.className}{cls.description ? ` - ${cls.description}` : ""}{cls.room ? ` (${typeof cls.room === 'object' ? cls.room.name : cls.room})` : ""}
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
                {isSaving ? t("SchoolTeacher_Dashboard_Saqlanmoqda...") : t("SchoolTeacher_Dashboard_Saqlash")}
              </Button>
            )}
          </div>
        </div>

        {!selectedClass ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <p className="text-gray-500">{t("SchoolTeacher_Dashboard_Iltimos, sinf tanlang")}</p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${path === "/management/manage-schedule" ? "lg:grid-cols-12" : "lg:grid-cols-10 lg:pointer-events-none"} gap-6`}>
            {(path === "/management/manage-schedule") && (
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {t("SchoolTeacher_Dashboard_Darslar")}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {isLoadingAnySubjects ? (
                      <div className="text-center text-sm text-gray-500 py-4">
                        {t("SchoolTeacher_Dashboard_Sinflar yuklanmoqda...")}
                      </div>
                    ) : groupedLessons.length === 0 ? (
                      <div className="text-center text-sm text-gray-500 py-4">
                        {t("SchoolTeacher_Dashboard_Mavjud darslar yo'q")}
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
                                {/* Badge hidden as per user request "count kerak emas" */}
                                {/* <div className="...">...</div> */}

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
                                      {t("SchoolTeacher_Dashboard_O'qituvchi")}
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
              className={`w-full ${path === "/management/manage-schedule" ? "lg:col-span-10" : "lg:col-span-12"} `}>
              <div className="w-full bg-white rounded-lg shadow-sm border overflow-hidden">
                {/* ── MOBILE: Day tabs + single day view ── */}
                <div className="block sm:hidden">
                  {/* Day Tabs - scrollable with auto-scroll to selected */}
                  <div
                    ref={dayTabsRef}
                    className="flex overflow-x-auto border-b no-scrollbar"
                    style={{ WebkitOverflowScrolling: "touch", scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    {days.map(([key, name]) => {
                      const count = getScheduledLessonsCount(key);
                      const isSelected = selectedMobileDay === key;
                      return (
                        <button
                          key={key}
                          data-day={key}
                          onClick={() => setSelectedMobileDay(key)}
                          className={`flex-shrink-0 flex flex-col items-center px-4 py-3 transition-all border-b-2 ${isSelected
                            ? "border-[#7F56D9] bg-[#F9F5FF]"
                            : "border-transparent"
                            }`}
                        >
                          <span className={`text-[13px] font-[600] ${isSelected ? "text-[#7F56D9]" : "text-[#667085]"}`}>
                            {name}
                          </span>
                          <span className={`text-[11px] ${isSelected ? "text-[#7F56D9]/70" : "text-[#98A2B3]"}`}>
                            {count} {t("SchoolTeacher_Dashboard_dars")}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Single Day Lessons */}
                  <div className="p-3 space-y-2">
                    {Array.from({ length: LESSONS_PER_DAY }, (_, rowIndex) => {
                      const slot = scheduleSlots.find(
                        (s) => s.day === selectedMobileDay && s.lessonStart === rowIndex,
                      );
                      if (!slot?.lesson) return null;

                      const lesson = slot.lesson;
                      return (
                        <div
                          key={rowIndex}
                          className="flex items-stretch gap-3"
                        >
                          <div className="flex flex-col items-center justify-center w-10 shrink-0">
                            <span className="text-[16px] font-[700] text-[#344054]">{rowIndex + 1}</span>
                            <span className="text-[10px] text-[#98A2B3]">{t("SchoolTeacher_Dashboard_dars")}</span>
                          </div>
                          <div
                            className="flex-1 rounded-xl p-3 shadow-sm"
                            style={{ backgroundColor: lesson.color }}
                          >
                            <h4 className={`text-[14px] font-[600] leading-tight ${typeof lesson.id === 'number' ? "text-white" : "text-gray-900"}`}>
                              {lesson.subjectName}
                            </h4>
                            <p className={`text-[12px] mt-0.5 ${typeof lesson.id === 'number' ? "text-white/70" : "text-gray-600"}`}>
                              📍 {lesson.roomName}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <Avatar className="w-7 h-7">
                                <AvatarImage src={lesson.teacherPhoto} alt={lesson.teacherName} />
                                <AvatarFallback className={`text-[10px] font-medium ${typeof lesson.id === 'number' ? "bg-white/30 text-white" : "bg-gray-200 text-gray-700"}`}>
                                  {lesson.teacherName.split(" ").map((w) => w[0]).join("").toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <span className={`text-[12px] truncate ${typeof lesson.id === 'number' ? "text-white/90" : "text-gray-800"}`}>
                                {lesson.teacherName}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    }).filter(Boolean)}

                    {/* Empty state for mobile day */}
                    {!scheduleSlots.some(
                      (s) => s.day === selectedMobileDay && s.lesson
                    ) && (
                        <div className="text-center py-8 text-[#98A2B3] text-[14px]">
                          {t("SchoolTeacher_Dashboard_Mavjud darslar yo'q")}
                        </div>
                      )}
                  </div>
                </div>

                {/* ── DESKTOP: Original grid view ── */}
                <div className="hidden sm:block w-full overflow-x-auto custom-scrollbar">
                  <div className="min-w-[1000px] lg:min-w-full">
                    <div className="grid grid-cols-6 border-b">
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
                            {getScheduledLessonsCount(key)} {t("SchoolTeacher_Dashboard_dars")}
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

                          const isTeacherBusy =
                            draggedLesson &&
                            (() => {
                              const key = `${draggedLesson.teacherId}-${dayKey}-${rowIndex}`;
                              const busyInfo = allTeachersBusy.get(key);
                              if (!busyInfo) return false;
                              return !(
                                busyInfo.classNumber === classNumber &&
                                busyInfo.classLatter === classLatter
                              );
                            })();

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
                                    {t("SchoolTeacher_Dashboard_O'qituvchi band")}
                                  </p>
                                  <p className="text-[10px] text-yellow-600">
                                    {t("SchoolTeacher_Dashboard_Boshqa sinfda dars")}
                                  </p>
                                </div>
                              ) : slot?.lesson ? (
                                <div
                                  draggable={!isTeacher}
                                  onDragStart={() => {
                                    if (isTeacher) return;
                                    const groupedLesson = groupedLessons.find(
                                      (l) => l.subjectId === slot.lesson!.subjectId,
                                    );
                                    if (groupedLesson) {
                                      handleDragStart(groupedLesson, "schedule", {
                                        day: dayKey,
                                        lessonStart: rowIndex,
                                      });
                                    }
                                  }}
                                  className={`p-3 rounded-lg border h-full relative group ${!isTeacher ? "cursor-move" : ""}`}
                                  style={{ backgroundColor: slot.lesson.color }}>
                                  {!isTeacher && (
                                    <button
                                      onClick={() =>
                                        handleRemoveFromSlot(dayKey, rowIndex)
                                      }
                                      className="absolute top-2 right-2 w-5 h-5 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-50">
                                      <X size={12} className="text-red-600" />
                                    </button>
                                  )}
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
                                        {t("SchoolTeacher_Dashboard_O'qituvchi")}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                !isTeacher && (
                                  <div className="flex items-center justify-center h-full">
                                    <div className="w-10 h-10 rounded-full border-2 border-dashed border-gray-300 text-gray-400 hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50 transition-all text-xl flex items-center justify-center">
                                      +
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
