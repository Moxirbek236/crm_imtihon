import { useState, useCallback, useRef } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import axios from "axios";
import { baseUrl, BASE_URL_FILE } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Users,
  GraduationCap,
  BookOpen,
  Clock,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Award,
  UserCheck,
  UserX,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────

interface ScheduleLesson {
  id: number;
  lessonDay: string;
  lessonStart: number;
  subject: { id: number; name: string; color: string };
  teacher: { id: number; fullname: string; photo: string | null };
  room: { id: number; name: string };
}

interface ClassInfo {
  classId: number;
  className: string;
  studentCount: number;
}

interface AttendanceRecord {
  classId: number;
  className: string;
  subjectName: string;
  lessonStart: number;
  teacherName: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  attendanceMarked: boolean;
}

interface CoinStudent {
  id: number;
  fullName: string;
  photo: string;
  totalPlus: number;
  totalMinus: number;
  result: number;
  reasons?: string[];
}

interface InspectionReport {
  date: string;
  dayName: string;
  totalClasses: number;
  totalLessonsToday: number;
  scheduleByClass: {
    className: string;
    classId: number;
    lessons: ScheduleLesson[];
  }[];
  attendanceRecords: AttendanceRecord[];
  teachersWithAttendance: string[];
  teachersWithoutAttendance: string[];
  topPlusStudents: CoinStudent[];
  topMinusStudents: CoinStudent[];
}

// ─── Helpers ─────────────────────────────────────────────────

const DAYS_MAP: Record<number, string> = {
  0: "SUNDAY",
  1: "MONDAY",
  2: "TUESDAY",
  3: "WEDNESDAY",
  4: "THURSDAY",
  5: "FRIDAY",
  6: "SATURDAY",
};

const DAY_NAMES_UZ: Record<string, string> = {
  MONDAY: "Dushanba",
  TUESDAY: "Seshanba",
  WEDNESDAY: "Chorshanba",
  THURSDAY: "Payshanba",
  FRIDAY: "Juma",
  SATURDAY: "Shanba",
  SUNDAY: "Yakshanba",
};

const LESSON_TIMES: Record<number, string> = {
  1: "08:00",
  2: "09:00",
  3: "10:00",
  4: "11:00",
  5: "12:00",
  6: "13:00",
  7: "14:00",
  8: "15:00",
};

const getToken = () => localStorage.getItem("accessToken");

const apiGet = async (url: string, params?: any) => {
  const token = getToken();
  const res = await axios.get(`${baseUrl}${url}`, {
    params,
    timeout: 15000,
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const todayFormatted = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// ─── Main Component ──────────────────────────────────────────

export default function InspectionPage() {
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");
  const [report, setReport] = useState<InspectionReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startInspection = useCallback(async () => {
    if (!branchId) return;
    setIsRunning(true);
    setReport(null);
    setError(null);
    setProgress(0);

    try {
      const today = new Date();
      const dayKey = DAYS_MAP[today.getDay()];
      const dayNameUz = DAY_NAMES_UZ[dayKey] || dayKey;
      const todayStr = todayFormatted();
      const monthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

      // Step 1: Get all classes
      setCurrentStep("Sinflar yuklanmoqda...");
      setProgress(10);
      let classes: ClassInfo[] = [];
      try {
        const classRes = await apiGet(`/classes/all/${branchId}`);
        classes = (classRes?.data || []).map((c: any) => ({
          classId: c.classId || c.id,
          className: c.className || c.name,
          studentCount: c.studentCount || 0,
        }));
      } catch {
        classes = [];
      }

      // Step 2: Get schedules for each class
      setCurrentStep("Dars jadvallari tekshirilmoqda...");
      setProgress(25);
      const scheduleByClass: InspectionReport["scheduleByClass"] = [];

      for (const cls of classes) {
        try {
          // Parse classNumber and classLatter from className like "5A", "10B"
          const match = cls.className.match(/^(\d+)([A-Za-z]+)$/);
          if (!match) continue;
          const classNumber = parseInt(match[1]);
          const classLatter = match[2].toUpperCase();

          const schedRes = await apiGet(
            `/schedules/${branchId}?classNumber=${classNumber}&classLatter=${classLatter}`
          );
          const allLessons: ScheduleLesson[] = schedRes?.data?.schedule || [];
          const todayLessons = allLessons.filter((l: any) => l.lessonDay === dayKey);

          if (todayLessons.length > 0) {
            scheduleByClass.push({
              className: cls.className,
              classId: cls.classId,
              lessons: todayLessons,
            });
          }
        } catch {
          // skip
        }
      }

      // Step 3: Check attendance for today
      setCurrentStep("Davomat tekshirilmoqda...");
      setProgress(50);
      const attendanceRecords: AttendanceRecord[] = [];
      const teachersWithAttendance = new Set<string>();
      const teachersWithoutAttendance = new Set<string>();

      for (const sc of scheduleByClass) {
        try {
          const attRes = await apiGet(
            `/school-attendance/${branchId}?date=${todayStr}&classId=${sc.classId}`
          );
          const attData = attRes?.data || [];

          for (const lesson of sc.lessons) {
            // Check if attendance was marked for this lesson
            const lessonAttendance = Array.isArray(attData)
              ? attData.filter(
                  (a: any) =>
                    a.lessonStart === lesson.lessonStart &&
                    a.subjectId === lesson.subject.id
                )
              : [];

            const marked = lessonAttendance.length > 0;
            const present = lessonAttendance.filter((a: any) => a.isPresent).length;
            const absent = lessonAttendance.filter((a: any) => !a.isPresent).length;

            attendanceRecords.push({
              classId: sc.classId,
              className: sc.className,
              subjectName: lesson.subject.name,
              lessonStart: lesson.lessonStart,
              teacherName: lesson.teacher.fullname,
              totalStudents: present + absent,
              presentCount: present,
              absentCount: absent,
              attendanceMarked: marked,
            });

            if (marked) {
              teachersWithAttendance.add(lesson.teacher.fullname);
            } else {
              // Only add to "without" if not in "with" already
              if (!teachersWithAttendance.has(lesson.teacher.fullname)) {
                teachersWithoutAttendance.add(lesson.teacher.fullname);
              }
            }
          }
        } catch {
          // If attendance API fails, mark all lessons as not marked
          for (const lesson of sc.lessons) {
            attendanceRecords.push({
              classId: sc.classId,
              className: sc.className,
              subjectName: lesson.subject.name,
              lessonStart: lesson.lessonStart,
              teacherName: lesson.teacher.fullname,
              totalStudents: 0,
              presentCount: 0,
              absentCount: 0,
              attendanceMarked: false,
            });
            teachersWithoutAttendance.add(lesson.teacher.fullname);
          }
        }
      }

      // Remove from "without" if they appear in "with"
      teachersWithAttendance.forEach((t) => teachersWithoutAttendance.delete(t));

      // Step 4: Get top coin students
      setCurrentStep("Coin reytingi tekshirilmoqda...");
      setProgress(75);

      let topPlusStudents: CoinStudent[] = [];
      let topMinusStudents: CoinStudent[] = [];

      try {
        const coinRes = await apiGet(`/coins/rating/${branchId}`, {
          type: "SCHOOL_STUDENT",
          page: 1,
          limit: 5,
          startDate: todayStr,
          endDate: todayStr,
        });
        const coinData = coinRes?.data || [];
        if (Array.isArray(coinData)) {
          // Sort by totalPlus descending for top plus
          topPlusStudents = [...coinData]
            .sort((a: any, b: any) => (b.totalPlus || 0) - (a.totalPlus || 0))
            .slice(0, 5)
            .filter((s: any) => (s.totalPlus || 0) > 0)
            .map((s: any) => ({
              id: s.id,
              fullName: s.fullName || s.name || "Noma'lum",
              photo: s.photo || "",
              totalPlus: s.totalPlus || 0,
              totalMinus: s.totalMinus || 0,
              result: s.result || 0,
              reasons: s.reasons || [],
            }));

          // Sort by totalMinus descending for top minus
          topMinusStudents = [...coinData]
            .sort((a: any, b: any) => (b.totalMinus || 0) - (a.totalMinus || 0))
            .slice(0, 5)
            .filter((s: any) => (s.totalMinus || 0) > 0)
            .map((s: any) => ({
              id: s.id,
              fullName: s.fullName || s.name || "Noma'lum",
              photo: s.photo || "",
              totalPlus: s.totalPlus || 0,
              totalMinus: s.totalMinus || 0,
              result: s.result || 0,
              reasons: s.reasons || [],
            }));
        }
      } catch {
        // coin data might not be available
      }

      // Also try to get coin history for reasons
      try {
        const historyRes = await apiGet(`/coins/history/${branchId}`);
        const historyData = historyRes?.data || [];
        if (Array.isArray(historyData)) {
          const todayHistory = historyData.filter((h: any) => h.date?.startsWith(todayStr));

          // Attach reasons to top students
          const enrichWithReasons = (students: CoinStudent[]) => {
            return students.map((s) => {
              const studentHistory = todayHistory.filter(
                (h: any) => h.reciver?.name === s.fullName
              );
              return {
                ...s,
                reasons: studentHistory.map((h: any) => `${h.category} (${h.count > 0 ? "+" : ""}${h.count})`),
              };
            });
          };

          topPlusStudents = enrichWithReasons(topPlusStudents);
          topMinusStudents = enrichWithReasons(topMinusStudents);
        }
      } catch {
        // optional
      }

      setProgress(100);
      setCurrentStep("Tekshiruv yakunlandi!");

      const totalLessonsToday = scheduleByClass.reduce(
        (sum, sc) => sum + sc.lessons.length,
        0
      );

      setReport({
        date: todayStr,
        dayName: dayNameUz,
        totalClasses: classes.length,
        totalLessonsToday,
        scheduleByClass,
        attendanceRecords,
        teachersWithAttendance: Array.from(teachersWithAttendance),
        teachersWithoutAttendance: Array.from(teachersWithoutAttendance),
        topPlusStudents,
        topMinusStudents,
      });
    } catch (err: any) {
      setError(err?.message || "Tekshiruvda xatolik yuz berdi");
    } finally {
      setIsRunning(false);
    }
  }, [branchId]);

  const markedCount = report?.attendanceRecords.filter((r) => r.attendanceMarked).length || 0;
  const unmarkedCount = report?.attendanceRecords.filter((r) => !r.attendanceMarked).length || 0;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-[600] text-[#1D2939] flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#7F56D9]" />
            Kunlik Tekshiruv
          </h1>
          <p className="text-[14px] text-[#667085] mt-1">
            Bugungi dars jadvali, davomat va coin tahlili
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={startInspection}
            disabled={isRunning || !branchId}
            className="bg-[#7F56D9] hover:bg-[#6941C6] h-11 px-6 text-white font-[600] rounded-[10px] text-[14px] gap-2"
          >
            {isRunning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Tekshirilmoqda...
              </>
            ) : report ? (
              <>
                <RefreshCw className="h-4 w-4" />
                Qayta tekshirish
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Tekshiruv
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Progress */}
      {isRunning && (
        <div className="bg-white border border-[#EAECF0] rounded-[12px] p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 text-[#7F56D9] animate-spin" />
            <div>
              <p className="text-[14px] font-[600] text-[#344054]">{currentStep}</p>
              <p className="text-[12px] text-[#98A2B3]">Iltimos kutib turing...</p>
            </div>
          </div>
          <div className="w-full bg-[#F2F4F7] rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#7F56D9] to-[#9E77ED] h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-[12px] p-4 flex items-center gap-3">
          <XCircle className="h-5 w-5 text-[#F04438]" />
          <p className="text-[14px] text-[#B42318]">{error}</p>
        </div>
      )}

      {/* Report */}
      {report && !isRunning && (
        <div className="space-y-6">
          {/* Date Info */}
          <div className="bg-white border border-[#EAECF0] rounded-[12px] p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-[#F4EBFF] flex items-center justify-center">
                <Clock className="h-5 w-5 text-[#7F56D9]" />
              </div>
              <div>
                <p className="text-[16px] font-[600] text-[#101828]">
                  {report.dayName}, {report.date}
                </p>
                <p className="text-[13px] text-[#667085]">
                  {report.totalClasses} ta sinf · {report.totalLessonsToday} ta dars
                </p>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MiniCard
                icon={<BookOpen className="h-4 w-4 text-[#7F56D9]" />}
                label="Bugungi darslar"
                value={report.totalLessonsToday}
              />
              <MiniCard
                icon={<CheckCircle2 className="h-4 w-4 text-[#12B76A]" />}
                label="Davomat qilingan"
                value={markedCount}
              />
              <MiniCard
                icon={<XCircle className="h-4 w-4 text-[#F04438]" />}
                label="Davomat qilinmagan"
                value={unmarkedCount}
              />
              <MiniCard
                icon={<GraduationCap className="h-4 w-4 text-[#F79009]" />}
                label="Jami sinflar"
                value={report.totalClasses}
              />
            </div>
          </div>

          {/* Teacher Attendance Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Teachers WITH attendance */}
            <div className="bg-white border border-[#EAECF0] rounded-[12px] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <UserCheck className="h-5 w-5 text-[#12B76A]" />
                <h3 className="text-[15px] font-[600] text-[#101828]">
                  Davomat qilgan ustozlar
                </h3>
                <span className="ml-auto bg-[#ECFDF3] text-[#067647] text-[12px] font-[600] px-2.5 py-0.5 rounded-full">
                  {report.teachersWithAttendance.length}
                </span>
              </div>
              {report.teachersWithAttendance.length > 0 ? (
                <div className="space-y-2">
                  {report.teachersWithAttendance.map((name, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 bg-[#ECFDF3] rounded-[8px] px-3 py-2"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#12B76A]" />
                      <span className="text-[13px] font-[500] text-[#067647]">{name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-[#667085]">Hali hech kim davomat qilmagan</p>
              )}
            </div>

            {/* Teachers WITHOUT attendance */}
            <div className="bg-white border border-[#EAECF0] rounded-[12px] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <UserX className="h-5 w-5 text-[#F04438]" />
                <h3 className="text-[15px] font-[600] text-[#101828]">
                  Davomat qilmagan ustozlar
                </h3>
                <span className="ml-auto bg-[#FEF3F2] text-[#B42318] text-[12px] font-[600] px-2.5 py-0.5 rounded-full">
                  {report.teachersWithoutAttendance.length}
                </span>
              </div>
              {report.teachersWithoutAttendance.length > 0 ? (
                <div className="space-y-2">
                  {report.teachersWithoutAttendance.map((name, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 bg-[#FEF3F2] rounded-[8px] px-3 py-2"
                    >
                      <AlertTriangle className="h-4 w-4 text-[#F04438]" />
                      <span className="text-[13px] font-[500] text-[#B42318]">{name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-[#667085]">Barcha ustozlar davomat qilgan 🎉</p>
              )}
            </div>
          </div>

          {/* Schedule & Attendance Table */}
          <div className="bg-white border border-[#EAECF0] rounded-[12px] shadow-sm overflow-hidden">
            <div className="p-5 border-b border-[#EAECF0]">
              <h3 className="text-[15px] font-[600] text-[#101828] flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#7F56D9]" />
                Bugungi dars jadvali va davomat holati
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-[#F9FAFB] text-[#667085] text-left">
                    <th className="px-4 py-3 font-[600]">Sinf</th>
                    <th className="px-4 py-3 font-[600]">Fan</th>
                    <th className="px-4 py-3 font-[600]">Soat</th>
                    <th className="px-4 py-3 font-[600]">Ustoz</th>
                    <th className="px-4 py-3 font-[600]">Keldi</th>
                    <th className="px-4 py-3 font-[600]">Kelmadi</th>
                    <th className="px-4 py-3 font-[600]">Davomat</th>
                  </tr>
                </thead>
                <tbody>
                  {report.attendanceRecords.length > 0 ? (
                    report.attendanceRecords
                      .sort((a, b) => a.lessonStart - b.lessonStart)
                      .map((rec, i) => (
                        <tr key={i} className="border-t border-[#EAECF0] hover:bg-[#F9FAFB]">
                          <td className="px-4 py-3 font-[600] text-[#101828]">
                            {rec.className}
                          </td>
                          <td className="px-4 py-3 text-[#344054]">{rec.subjectName}</td>
                          <td className="px-4 py-3 text-[#344054]">
                            {LESSON_TIMES[rec.lessonStart] || `${rec.lessonStart}-dars`}
                          </td>
                          <td className="px-4 py-3 text-[#344054]">{rec.teacherName}</td>
                          <td className="px-4 py-3">
                            {rec.attendanceMarked ? (
                              <span className="text-[#12B76A] font-[600]">{rec.presentCount}</span>
                            ) : (
                              <span className="text-[#98A2B3]">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {rec.attendanceMarked ? (
                              <span className="text-[#F04438] font-[600]">{rec.absentCount}</span>
                            ) : (
                              <span className="text-[#98A2B3]">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {rec.attendanceMarked ? (
                              <span className="inline-flex items-center gap-1 bg-[#ECFDF3] text-[#067647] px-2 py-1 rounded-full text-[11px] font-[600]">
                                <CheckCircle2 className="h-3 w-3" /> Qilingan
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-[#FEF3F2] text-[#B42318] px-2 py-1 rounded-full text-[11px] font-[600]">
                                <XCircle className="h-3 w-3" /> Qilinmagan
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#667085]">
                        Bugun dars jadvali topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Coin Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Top Plus */}
            <div className="bg-white border border-[#EAECF0] rounded-[12px] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5 text-[#12B76A]" />
                <h3 className="text-[15px] font-[600] text-[#101828]">
                  Eng ko'p coin olganlar (Bugun)
                </h3>
              </div>
              {report.topPlusStudents.length > 0 ? (
                <div className="space-y-3">
                  {report.topPlusStudents.map((student, i) => (
                    <div
                      key={student.id}
                      className="flex items-center gap-3 bg-[#F9FAFB] rounded-[10px] p-3"
                    >
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-[#ECFDF3] text-[#12B76A] font-[700] text-[14px]">
                        {i + 1}
                      </div>
                      {student.photo ? (
                        <img
                          src={`${BASE_URL_FILE}${student.photo}`}
                          alt={student.fullName}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-[#F4EBFF] flex items-center justify-center text-[#7F56D9] font-[600] text-[14px]">
                          {student.fullName?.charAt(0)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-[600] text-[#101828] truncate">
                          {student.fullName}
                        </p>
                        {student.reasons && student.reasons.length > 0 && (
                          <p className="text-[11px] text-[#667085] truncate">
                            {student.reasons.join(", ")}
                          </p>
                        )}
                      </div>
                      <span className="text-[#12B76A] font-[700] text-[15px]">
                        +{student.totalPlus}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-[#667085] text-center py-4">
                  Bugun hali coin berilmagan
                </p>
              )}
            </div>

            {/* Top Minus */}
            <div className="bg-white border border-[#EAECF0] rounded-[12px] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown className="h-5 w-5 text-[#F04438]" />
                <h3 className="text-[15px] font-[600] text-[#101828]">
                  Eng ko'p minus olganlar (Bugun)
                </h3>
              </div>
              {report.topMinusStudents.length > 0 ? (
                <div className="space-y-3">
                  {report.topMinusStudents.map((student, i) => (
                    <div
                      key={student.id}
                      className="flex items-center gap-3 bg-[#F9FAFB] rounded-[10px] p-3"
                    >
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-[#FEF3F2] text-[#F04438] font-[700] text-[14px]">
                        {i + 1}
                      </div>
                      {student.photo ? (
                        <img
                          src={`${BASE_URL_FILE}${student.photo}`}
                          alt={student.fullName}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-[#FEF3F2] flex items-center justify-center text-[#F04438] font-[600] text-[14px]">
                          {student.fullName?.charAt(0)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-[600] text-[#101828] truncate">
                          {student.fullName}
                        </p>
                        {student.reasons && student.reasons.length > 0 && (
                          <p className="text-[11px] text-[#667085] truncate">
                            {student.reasons.join(", ")}
                          </p>
                        )}
                      </div>
                      <span className="text-[#F04438] font-[700] text-[15px]">
                        -{student.totalMinus}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-[#667085] text-center py-4">
                  Bugun minus coin yo'q
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isRunning && !report && !error && (
        <div className="bg-white border border-[#EAECF0] rounded-[12px] p-12 text-center shadow-sm">
          <div className="h-16 w-16 rounded-full bg-[#F4EBFF] flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-[#7F56D9]" />
          </div>
          <h3 className="text-[16px] font-[600] text-[#344054] mb-2">
            Kunlik tekshiruvni boshlang
          </h3>
          <p className="text-[14px] text-[#667085] max-w-md mx-auto">
            Filialni tanlang va "Tekshiruv" tugmasini bosing. Bugungi dars jadvali,
            davomat holati va coin tahlili avtomatik tekshiriladi.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Sub Components ──────────────────────────────────────────

function MiniCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="bg-[#F9FAFB] border border-[#EAECF0] rounded-[10px] p-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-[#667085] mb-1">
        {icon}
        <span className="text-[11px] font-[500]">{label}</span>
      </div>
      <p className="text-[20px] font-[700] text-[#101828]">{value}</p>
    </div>
  );
}
