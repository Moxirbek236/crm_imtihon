import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, X } from "lucide-react";
import { BASE_URL_FILE } from "@/lib/constants";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface Student {
    id: number;
    fullname: string;
    photo?: string | null;
    status?: string;
}

interface Lesson {
    lessonStart: number;
    name: string;
}

interface MarkAllPresentSchoolModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    students: Student[];
    todayLessons: Lesson[];
    currentDate: string;
    onSubmit: (attendanceData: { studentId: number; lessonStart: number; isPresent: boolean }[]) => void;
    isLoading?: boolean;
}

const EMPTY_ARRAY: any[] = [];

export default function MarkAllPresentSchoolModal({
    open,
    onOpenChange,
    students,
    todayLessons = EMPTY_ARRAY,
    currentDate,
    onSubmit,
    isLoading = false,
}: MarkAllPresentSchoolModalProps) {
    const { t } = useTranslation();
    // Har bir o'quvchi va dars uchun attendance status - key: lessonStart-studentId
    const [attendanceStatus, setAttendanceStatus] = useState<Map<string, boolean>>(new Map());
    const [activeTab, setActiveTab] = useState<string>("");

    // Faqat ACTIVE o'quvchilarni filtrlash
    const activeStudents = students.filter((student) => student.status === "ACTIVE" || !student.status);

    // Modal ochilganda barcha ACTIVE o'quvchilarni barcha darslar uchun "bor" deb belgilash
    // Dependency listdan todayLessons va activeStudents ni chiqardik, faqat 'open' o'zgargandagina reset bo'ladi
    useEffect(() => {
        if (open && activeStudents.length > 0) {
            const initialStatus = new Map<string, boolean>();
            todayLessons.forEach((lesson) => {
                activeStudents.forEach((student) => {
                    initialStatus.set(`${lesson.lessonStart}-${student.id}`, true); // Default: hammasi bor
                });
            });
            setAttendanceStatus(initialStatus);

            if (todayLessons.length > 0) {
                // Agar darslar bo'lsa, birinchi darsni tab qilib belgilaymiz
                if (!activeTab || !todayLessons.find(l => l.lessonStart.toString() === activeTab)) {
                    setActiveTab(todayLessons[0].lessonStart.toString());
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const toggleAttendance = (studentId: number, lessonStart: number) => {
        setAttendanceStatus((prev) => {
            const newMap = new Map(prev);
            const key = `${lessonStart}-${studentId}`;
            newMap.set(key, !prev.get(key));
            return newMap;
        });
    };

    const handleSubmit = () => {
        const attendanceData: { studentId: number; lessonStart: number; isPresent: boolean }[] = [];

        // Faqat hozirgi aktiv tab darsini yuborish
        const lessonToSubmit = todayLessons.length === 1
            ? todayLessons[0]
            : todayLessons.find(l => l.lessonStart.toString() === activeTab);

        if (!lessonToSubmit) return;

        activeStudents.forEach((student) => {
            const key = `${lessonToSubmit.lessonStart}-${student.id}`;
            attendanceData.push({
                studentId: student.id,
                lessonStart: lessonToSubmit.lessonStart,
                isPresent: attendanceStatus.get(key) ?? true,
            });
        });
        onSubmit(attendanceData);
    };

    const currentLessonStart = parseInt(activeTab || "0");
    const presentCount = activeStudents.filter(s => attendanceStatus.get(`${currentLessonStart}-${s.id}`) !== false).length;
    const absentCount = activeStudents.length - presentCount;

    // Suna formatlash (DD.MM.YYYY)
    const formatDisplayDate = (dateStr: string) => {
        try {
            const d = new Date(dateStr);
            const day = String(d.getDate()).padStart(2, "0");
            const month = String(d.getMonth() + 1).padStart(2, "0");
            const year = d.getFullYear();
            return `${day}.${month}.${year}`;
        } catch {
            return dateStr;
        }
    };

    const displayDate = formatDisplayDate(currentDate);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] max-h-[85vh] flex flex-col p-0">
                <div className="p-6 pb-2">
                    <DialogHeader>
                        <DialogTitle className="text-lg">
                            {t("SchoolTeacher_Dashboard_Davomat belgilash")}
                        </DialogTitle>
                        <p className="text-sm text-muted-foreground mt-1 mb-2">
                            {displayDate} - {t("SchoolTeacher_Dashboard_Kelmaganlarni Yo'q deb belgilang")}
                        </p>
                    </DialogHeader>

                    {todayLessons.length > 1 && (
                        <div className="mb-4">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="w-full grid" style={{ gridTemplateColumns: `repeat(${todayLessons.length}, minmax(0, 1fr))` }}>
                                    {todayLessons.map((lesson) => (
                                        <TabsTrigger
                                            key={lesson.lessonStart}
                                            value={lesson.lessonStart.toString()}
                                            className="text-xs sm:text-sm"
                                        >
                                            {lesson.lessonStart}-{t("SchoolTeacher_Dashboard_dars")}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>
                        </div>
                    )}

                    {/* Statistika */}
                    <div className="flex items-center gap-4 py-3 px-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-teal-500" />
                            <span className="text-sm font-medium">{t("SchoolTeacher_Dashboard_Bor")}: {presentCount}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-orange-500" />
                            <span className="text-sm font-medium">{t("SchoolTeacher_Dashboard_Yo'q")}: {absentCount}</span>
                        </div>
                        <div className="ml-auto text-sm text-muted-foreground">
                            {t("SchoolTeacher_Dashboard_Jami")}: {activeStudents.length}
                        </div>
                    </div>
                </div>

                {/* O'quvchilar ro'yxati */}
                <div className="flex-1 overflow-y-auto min-h-0 max-h-[400px] px-6 pb-2">
                    {activeStudents.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                            {t("SchoolTeacher_Dashboard_Faol o'quvchilar topilmadi")}
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {activeStudents.map((student) => {
                                const isPresent = attendanceStatus.get(`${currentLessonStart}-${student.id}`) ?? true;

                                return (
                                    <div
                                        key={student.id}
                                        className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${isPresent
                                            ? "bg-teal-50 border-teal-200 hover:bg-teal-100"
                                            : "bg-orange-50 border-orange-200 hover:bg-orange-100"
                                            }`}
                                        onClick={() => toggleAttendance(student.id, currentLessonStart)}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Avatar className="w-10 h-10">
                                                <AvatarImage
                                                    src={student.photo ? `${BASE_URL_FILE}/${student.photo}` : ""}
                                                    alt={student.fullname}
                                                />
                                                <AvatarFallback className="text-sm">
                                                    {student.fullname?.charAt(0) || "?"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-800 text-sm">
                                                    {student.fullname}
                                                </span>
                                                <span className="text-xs text-gray-500 capitalize">
                                                    {student.status === "ACTIVE" ? t("SchoolTeacher_Dashboard_Faol") : student.status?.toLowerCase() || t("SchoolTeacher_Dashboard_Faol")}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Toggle button */}
                                        <button
                                            type="button"
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${isPresent
                                                ? "bg-teal-500 text-white hover:bg-teal-600"
                                                : "bg-orange-500 text-white hover:bg-orange-600"
                                                }`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleAttendance(student.id, currentLessonStart);
                                            }}
                                        >
                                            {isPresent ? (
                                                <>
                                                    <Check className="w-3 h-3" />
                                                    {t("SchoolTeacher_Dashboard_Bor")}
                                                </>
                                            ) : (
                                                <>
                                                    <X className="w-3 h-3" />
                                                    {t("SchoolTeacher_Dashboard_Yo'q")}
                                                </>
                                            )}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="p-6 pt-2 border-t bg-background mt-auto">
                    <DialogFooter className="gap-3">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                        >
                            {t("SchoolTeacher_Dashboard_Bekor qilish")}
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={isLoading || activeStudents.length === 0 || todayLessons.length === 0}
                            className="bg-primary hover:bg-primary/90"
                        >
                            {isLoading ? t("SchoolTeacher_Dashboard_Yuklanmoqda...") : t("SchoolTeacher_Dashboard_Yuborish")}
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
