import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, X, RefreshCw } from "lucide-react";
import { BASE_URL_FILE } from "@/lib/constants";
import { useTranslation } from "react-i18next";

interface Student {
  id: number;
  fullname: string;
  photo?: string;
  status: string;
}

interface MarkAllPresentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: Student[];
  currentDate: string;
  onSubmit: (attendanceData: { studentId: number; isPresent: boolean }[]) => void;
  isLoading?: boolean;
}

export default function MarkAllPresentModal({
  open,
  onOpenChange,
  students,
  currentDate,
  onSubmit,
  isLoading = false,
}: MarkAllPresentModalProps) {
  const { t, i18n } = useTranslation();
  // Har bir o'quvchi uchun attendance status - default hammasi "bor"
  const [attendanceStatus, setAttendanceStatus] = useState<Map<number, boolean>>(new Map());

  // Faqat ACTIVE o'quvchilarni filtrlash
  const activeStudents = students.filter((student) => student.status === "ACTIVE");

  // Modal ochilganda barcha ACTIVE o'quvchilarni "bor" deb belgilash
  useEffect(() => {
    if (open && activeStudents.length > 0) {
      const initialStatus = new Map<number, boolean>();
      activeStudents.forEach((student) => {
        initialStatus.set(student.id, true); // Default: hammasi bor
      });
      setAttendanceStatus(initialStatus);
    }
  }, [open, activeStudents.length]);

  const toggleAttendance = (studentId: number) => {
    setAttendanceStatus((prev) => {
      const newMap = new Map(prev);
      newMap.set(studentId, !prev.get(studentId));
      return newMap;
    });
  };

  const handleSubmit = () => {
    const attendanceData = activeStudents.map((student) => ({
      studentId: student.id,
      isPresent: attendanceStatus.get(student.id) ?? true,
    }));
    onSubmit(attendanceData);
  };

  const presentCount = Array.from(attendanceStatus.values()).filter(Boolean).length;
  const absentCount = activeStudents.length - presentCount;

  // Bugungi sana formatlash (DD.MM.YYYY)
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();
  const formattedDate = `${day}.${month}.${year}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between w-full">
            <div>
              <DialogTitle className="text-lg">
                {t("CenterTeacher_Dashboard_Davomat belgilash")}
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {formattedDate} - {t("CenterTeacher_Dashboard_Kelmagan_belgilang")}
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 mr-6 rounded-full"
              onClick={() => {
                const initialStatus = new Map<number, boolean>();
                activeStudents.forEach((student) => {
                  initialStatus.set(student.id, true);
                });
                setAttendanceStatus(initialStatus);
              }}
              title={t("CenterTeacher_Dashboard_Tozalash / Yangilash")}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Statistika */}
        <div className="flex items-center gap-4 py-3 px-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-teal-500" />
            <span className="text-sm font-medium">{t("CenterTeacher_Dashboard_Bor")}: {presentCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-sm font-medium">{t("CenterTeacher_Dashboard_Yo'q")}: {absentCount}</span>
          </div>
          <div className="ml-auto text-sm text-muted-foreground">
            {t("CenterTeacher_Dashboard_Jami")}: {activeStudents.length}
          </div>
        </div>

        {/* O'quvchilar ro'yxati */}
        <div className="flex-1 overflow-y-auto space-y-2 py-2 min-h-0 max-h-[350px]">
          {activeStudents.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t("CenterTeacher_Dashboard_Faol o'quvchilar topilmadi")}
            </p>
          ) : (
            activeStudents.map((student) => {
              const isPresent = attendanceStatus.get(student.id) ?? true;

              return (
                <div
                  key={student.id}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${isPresent
                    ? "bg-teal-50 border-teal-200 hover:bg-teal-100"
                    : "bg-orange-50 border-orange-200 hover:bg-orange-100"
                    }`}
                  onClick={() => toggleAttendance(student.id)}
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
                      <span className="font-medium text-gray-800">
                        {student.fullname}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">
                        {(() => {
                          const s = student.status?.toUpperCase();
                          if (s === "ACTIVE") return t("CenterTeacher_Dashboard_Faol");
                          if (s === "FROZEN" || s === "FREEZ") return t("CenterTeacher_Dashboard_Muzlatilgan");
                          if (s === "INACTIVE") return t("CenterTeacher_Dashboard_Nofaol");
                          return t(`CenterTeacher_Dashboard_${s}`);
                        })()}
                      </span>
                    </div>
                  </div>

                  {/* Toggle button */}
                  <button
                    type="button"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${isPresent
                      ? "bg-teal-500 text-white hover:bg-teal-600"
                      : "bg-orange-500 text-white hover:bg-orange-600"
                      }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAttendance(student.id);
                    }}
                  >
                    {isPresent ? (
                      <>
                        <Check className="w-4 h-4" />
                        {t("CenterTeacher_Dashboard_Bor")}
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4" />
                        {t("CenterTeacher_Dashboard_Yo'q")}
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <DialogFooter className="gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            {t("CenterTeacher_Dashboard_Bekor qilish")}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || activeStudents.length === 0}
            className="bg-primary hover:bg-primary/90"
          >
            {isLoading ? t("CenterTeacher_Dashboard_Yuborilmoqda...") : t("CenterTeacher_Dashboard_Yuborish")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
