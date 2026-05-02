import { useState, useMemo } from "react";
import { Check, Minus, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetSchoolStudentSingleQuery } from "@/features/student/studentApi";
import { useGetSchoolStudentSubjectAttendanceQuery } from "@/features/attendance/attendanceApi";
import { useTranslation } from "react-i18next";

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatDay(dateStr: string) {
    const d = new Date(dateStr);
    return d.getDate(); // just day number like original
}

function formatDayDot(dateStr: string) {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const mon = String(d.getMonth() + 1).padStart(2, "0");
    return `${day}.${mon}`;
}

const monthNamesUz = [
    "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
    "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr",
];

function formatMonth(apiMonth: string, t: any) {
    // apiMonth = "2026-02"
    const [year, mon] = apiMonth.split("-");
    const monthName = monthNamesUz[Number(mon) - 1];
    return `${t(monthName)} ${year}`;
}

// isPresent: true = keldi, false = kelmadi, null = hali qilinmagan (kelajak)
function getConfig(isPresent: boolean | null, t: any) {
    if (isPresent === true) return { bg: "bg-green-600", Icon: Check, title: t("Keldi") };
    if (isPresent === false) return { bg: "bg-red-500", Icon: Minus, title: t("Kelmadi") };
    return { bg: "bg-yellow-400", Icon: Minus, title: t("Qilinmagan") };
}

// ─── Inner attendance table (matches Learning Center design) ─────────────────

interface AttendanceTableProps {
    studentId: number;
    classId: number;
    subjectId: number;
    month: string;
}

function AttendanceTable({ studentId, classId, subjectId, month }: AttendanceTableProps) {
    const { branchId } = useAuth();
    const { t } = useTranslation();

    const { data, isLoading, isFetching, refetch } = useGetSchoolStudentSubjectAttendanceQuery(
        { branchId: branchId!, classId, subjectId, studentId, month },
        { skip: !branchId || !classId }
    );

    const records: any[] = useMemo(() => data?.data || [], [data]);

    const presentCount = records.filter((r) => r.isPresent === true).length;
    const absentCount = records.filter((r) => r.isPresent === false).length;
    const totalCoin = records.reduce((s, r) => s + (r.coin || 0), 0);

    if (isLoading || !classId) {
        return (
            <div className="border-t px-4 py-6 text-center text-sm text-gray-400">
                {t("Yuklanmoqda...")}
            </div>
        );
    }

    if (records.length === 0) {
        return (
            <div className="border-t px-4 py-6 text-center text-sm text-gray-400">
                {t("Bu oyda darslar topilmadi")}
            </div>
        );
    }

    return (
        <div className="border-t flex flex-col w-full max-w-full min-w-0 overflow-hidden">
            <div className="overflow-x-auto max-w-full w-full pb-4 custom-scrollbar">
                <table className="w-full text-left border-collapse min-w-full table-fixed md:table-auto">
                    <thead className="bg-gray-50 border-b">
                        <tr className="text-xs text-gray-600">
                            {/* Sticky first column */}
                            <th className="w-[120px] md:w-1 md:whitespace-nowrap p-3 md:p-4 font-medium sticky left-0 bg-gray-50 z-20 border-r border-gray-100 shadow-[2px_0_5px_rgba(0,0,0,0.05)]">
                                <div className="flex items-center gap-2">
                                    <span className="whitespace-nowrap">{formatMonth(month, t)}</span>
                                    <button
                                        onClick={() => refetch()}
                                        disabled={isFetching}
                                        className="p-1 hover:bg-gray-200 rounded-md transition-colors flex-shrink-0"
                                        title={t("Yangilash")}
                                    >
                                        <RefreshCw size={12} className={isFetching ? "animate-spin" : ""} />
                                    </button>
                                </div>
                            </th>
                            {records.map((r, i) => (
                                <th key={i} className="w-[45px] md:w-auto p-2 md:p-4 font-medium text-center">
                                    {formatDay(r.date)}
                                </th>
                            ))}
                            <th className="w-full md:hidden p-0"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">

                        {/* Davomat row */}
                        <tr className="hover:bg-gray-50 transition-colors">
                            <td className="w-[120px] md:w-1 md:whitespace-nowrap p-3 md:p-4 text-xs md:text-sm font-medium text-gray-700 sticky left-0 bg-white z-10 border-r border-gray-100 shadow-[2px_0_5px_rgba(0,0,0,0.05)] whitespace-nowrap">
                                {t("Davomat")}
                            </td>
                            {records.map((r, i) => {
                                const { bg, Icon, title } = getConfig(r.isPresent, t);
                                return (
                                    <td key={i} className="w-[45px] md:w-auto p-2 md:p-4 text-center">
                                        <div title={`${title} — ${formatDayDot(r.date)} — ${r.lessonStart}-${t("dars")}`}>
                                            <div
                                                className={`inline-flex items-center justify-center w-6 h-6 md:w-7 md:h-7 rounded-md transition-all ${bg}`}
                                            >
                                                <Icon className="text-white w-3.5 h-3.5 md:w-4 md:h-4" />
                                            </div>
                                        </div>
                                    </td>
                                );
                            })}
                            <td className="w-full md:hidden p-0"></td>
                        </tr>

                        {/* Coin row */}
                        <tr className="hover:bg-gray-50 transition-colors">
                            <td className="w-[120px] md:w-1 md:whitespace-nowrap p-3 md:p-4 text-xs md:text-sm font-medium text-gray-700 sticky left-0 bg-white z-10 border-r border-gray-100 shadow-[2px_0_5px_rgba(0,0,0,0.05)] whitespace-nowrap">
                                {t("Coin")}
                            </td>
                            {records.map((r, i) => (
                                <td key={i} className="w-[45px] md:w-auto p-2 md:p-4 text-center text-xs md:text-sm">
                                    <span
                                        className={`font-medium ${r.coin > 0 ? "text-green-600" : r.coin < 0 ? "text-red-600" : "text-gray-500"
                                            }`}
                                    >
                                        {r.coin}
                                    </span>
                                </td>
                            ))}
                            <td className="w-full md:hidden p-0"></td>
                        </tr>

                    </tbody>
                </table>
            </div>

            {/* Stats footer */}
            <div className="border-t bg-gray-50 px-3 md:px-4 py-3 text-[11px] md:text-xs text-gray-600">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2 md:gap-0">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded bg-green-600" />
                            <span>{t("Darsda")}: {presentCount}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded bg-red-500" />
                            <span>{t("Yo'q")}: {absentCount}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded bg-yellow-400" />
                            <span>{t("Qilinmagan")}: {records.filter((r) => r.isPresent === null).length}</span>
                        </div>
                    </div>
                    <div className="font-semibold text-gray-800 text-[13px]">{t("Jami Coin")}: {totalCoin}</div>
                </div>
            </div>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    height: 10px;
                    display: block !important;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #888;
                    border-radius: 10px;
                    border: 2px solid #f1f1f1;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #555;
                }
                /* For Firefox */
                .custom-scrollbar {
                    scrollbar-width: auto;
                    scrollbar-color: #888 #f1f1f1;
                }
            `}</style>
        </div>
    );
}

// ─── Accordion subject card ──────────────────────────────────────────────────

interface SubjectCardProps {
    subject: { id: number; name: string; teacher?: { fullname: string } | null; status?: string };
    studentId: number;
    classId: number;
    month: string;
    classInfo?: string;
}

function SubjectCard({ subject, studentId, classId, month, classInfo }: SubjectCardProps) {
    const [open, setOpen] = useState(false);
    const { t } = useTranslation();

    const statusColor =
        subject.status === "ACTIVE" ? "text-green-600 bg-green-50 border-green-200" :
            subject.status === "INACTIVE" ? "text-gray-500  bg-gray-50  border-gray-200" :
                "text-blue-600  bg-blue-50  border-blue-200";

    const statusLabel =
        subject.status === "ACTIVE" ? t("Faol") :
            subject.status === "INACTIVE" ? t("Nofaol") : subject.status ?? "";

    return (
        <div className="border rounded-xl overflow-hidden bg-white shadow-sm w-full min-w-0">
            {/* Header — same style as Learning Center group header */}
            <button
                className="w-full text-left px-4 md:px-6 py-4 hover:bg-gray-50 transition-colors"
                onClick={() => setOpen((p) => !p)}
            >
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 flex-wrap min-w-0">
                        {/* Subject name */}
                        <span className="text-[15px] md:text-[16px] font-bold text-gray-800 truncate">
                            {subject.name}
                        </span>

                        {/* Status badge */}
                        {statusLabel && (
                            <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium whitespace-nowrap ${statusColor}`}>
                                {statusLabel}
                            </span>
                        )}

                        {/* Class badge */}
                        {classInfo && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full border border-gray-200 bg-gray-50 text-gray-600 font-medium whitespace-nowrap">
                                {classInfo}{t("-sinf")}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0 ml-auto">
                        {open
                            ? <ChevronUp size={18} className="text-gray-400" />
                            : <ChevronDown size={18} className="text-gray-400" />
                        }
                    </div>
                </div>

                {/* Teacher line */}
                {subject.teacher?.fullname && (
                    <p className="text-[12px] text-purple-600 mt-1 truncate">
                        {subject.teacher.fullname}
                    </p>
                )}
            </button>

            {/* Expanded content */}
            {open && (
                <div className="w-full max-w-full min-w-0 overflow-hidden grid">
                    <AttendanceTable
                        studentId={studentId}
                        classId={classId}
                        subjectId={subject.id}
                        month={month}
                    />
                </div>
            )}
        </div>
    );
}

// ─── Main export ─────────────────────────────────────────────────────────────

interface StudentSubjectAttendanceSchlProps {
    studentId: number;
    classId?: number;
    classInfo?: string;
    currentDate: string; // "2026-02"
}

export default function StudentSubjectAttendanceSchl({
    studentId,
    classId: propsClassId,
    classInfo: propsClassInfo,
    currentDate,
}: StudentSubjectAttendanceSchlProps) {
    const { branchId } = useAuth();
    const { t } = useTranslation();

    const { data, isLoading } = useGetSchoolStudentSingleQuery(
        { id: studentId, branchId: branchId! },
        { skip: !studentId || !branchId }
    );

    const student = data?.data;
    const subjects: any[] = useMemo(() => student?.subjects || [], [student]);

    // Try to get classId and classInfo from the fetched student data if props are missing
    const classId = propsClassId || student?.classId || student?.class?.id;
    const classInfo = propsClassInfo || (typeof student?.class === 'string' ? student?.class : student?.class?.name);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-10 text-gray-400 text-sm">
                {t("Fanlar yuklanmoqda...")}
            </div>
        );
    }

    if (!subjects.length) {
        return (
            <div className="flex items-center justify-center py-10 text-gray-400 text-sm">
                {t("Talabaga fan biriktirilmagan")}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 w-full min-w-0">
            {subjects.map((subject) => (
                <SubjectCard
                    key={subject.id}
                    subject={subject}
                    studentId={studentId}
                    classId={classId}
                    month={currentDate}
                    classInfo={classInfo}
                />
            ))}
        </div>
    );
}
