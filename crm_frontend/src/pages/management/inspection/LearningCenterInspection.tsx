import { useState, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import axios from "axios";
import { baseUrl, BASE_URL_FILE } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Shield,
  Play,
  CheckCircle2,
  XCircle,
  Loader2,
  Users,
  GraduationCap,
  TrendingUp,
  TrendingDown,
  Award,
  UserCheck,
  UserX,
  RefreshCw,
  AlertTriangle,
  Coins,
  Wallet,
  Activity,
  CalendarClock,
  ShieldAlert,
  Lock,
  LogOut,
  BookOpen,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────

type Period = "today" | "week" | "month";

interface TeacherStat {
  id: number;
  fullname: string;
  photo: string | null;
  totalPlusGiven: number;
  totalMinusGiven: number;
  totalCoinActions: number;
  attendanceMarkedCount: number;
  lastActivityDate: string | null;
  daysInactive: number | null;
  groupsCount: number;
  attendanceMarkedByOthers: number; // proxy: admin/creator gave coins to teacher's group
}

interface StudentStat {
  id: number | string;
  fullname: string;
  photo: string | null;
  totalPlus: number;
  totalMinus: number;
  result: number;
  debt: number;
  attendanceRate: number | null;
  presentCount: number;
  absentCount: number;
  groupName?: string;
}

interface InspectionData {
  period: Period;
  startDate: string;
  endDate: string;
  summary: {
    totalGroups: number;
    totalTeachers: number;
    totalStudents: number;
    totalCoinsPlus: number;
    totalCoinsMinus: number;
    totalDebt: number;
    debtorsCount: number;
  };
  teacherStats: TeacherStat[];
  studentStats: StudentStat[];
}

// ─── Helpers ─────────────────────────────────────────────────

const getToken = () => localStorage.getItem("accessToken");

const apiGet = async (url: string, params?: any) => {
  const token = getToken();
  const res = await axios.get(`${baseUrl}${url}`, {
    params,
    timeout: 20000,
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const getPeriodRange = (period: Period): { start: string; end: string } => {
  const now = new Date();
  const end = fmt(now);
  if (period === "today") return { start: end, end };
  if (period === "week") {
    const s = new Date(now);
    s.setDate(s.getDate() - 6);
    return { start: fmt(s), end };
  }
  const s = new Date(now.getFullYear(), now.getMonth(), 1);
  return { start: fmt(s), end };
};

const daysBetween = (a: string, b: string) => {
  const d1 = new Date(a).getTime();
  const d2 = new Date(b).getTime();
  return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
};

// ─── Main Component ──────────────────────────────────────────

export default function LearningCenterInspection() {
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const [period, setPeriod] = useState<Period>("today");
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");
  const [report, setReport] = useState<InspectionData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startInspection = useCallback(async () => {
    if (!branchId) return;
    setIsRunning(true);
    setReport(null);
    setError(null);
    setProgress(0);

    try {
      const { start, end } = getPeriodRange(period);
      const monthStr = end.substring(0, 7);

      // ─── Step 1: Summary data ────────────────────────────
      setCurrentStep("Umumiy hisobotlar yuklanmoqda...");
      setProgress(10);

      let totalGroups = 0;
      let totalTeachers = 0;
      let totalStudents = 0;
      try {
        const reportRes = await apiGet(`/groups/report?branchId=${branchId}`);
        const r = reportRes?.data?._count;
        totalGroups = r?.group || 0;
        totalTeachers = r?.Teacher || 0;
        totalStudents = r?.student || 0;
      } catch {}

      // ─── Step 2: Coin rating (teachers + students) ───────
      setCurrentStep("Coin reytinglari hisoblanmoqda...");
      setProgress(25);

      let teacherRating: any[] = [];
      let studentRating: any[] = [];
      try {
        const tRes = await apiGet(`/coins/rating/${branchId}`, {
          type: "TEACHER",
          page: 1,
          limit: 100,
          startDate: start,
          endDate: end,
        });
        teacherRating = Array.isArray(tRes?.data) ? tRes.data : tRes?.data?.data || [];
      } catch {}

      try {
        const sRes = await apiGet(`/coins/rating/${branchId}`, {
          type: "STUDENT",
          page: 1,
          limit: 100,
          startDate: start,
          endDate: end,
        });
        studentRating = Array.isArray(sRes?.data) ? sRes.data : sRes?.data?.data || [];
      } catch {}

      // ─── Step 3: Coin history (giver-based teacher analysis) ──
      setCurrentStep("Coin tarixi tahlil qilinmoqda...");
      setProgress(45);

      let coinHistory: any[] = [];
      try {
        // Get last N pages — we limit to 5 pages (50 items each) for reasonable speed
        const allHistory: any[] = [];
        for (let p = 1; p <= 5; p++) {
          const hRes = await apiGet(`/coins/history/${branchId}`, {
            page: p,
            limit: 50,
          });
          const items = hRes?.data || [];
          if (!Array.isArray(items) || items.length === 0) break;
          allHistory.push(...items);
          if (items.length < 50) break;
        }
        // Filter by date range
        coinHistory = allHistory.filter((h: any) => {
          const d = (h.date || "").substring(0, 10);
          return d >= start && d <= end;
        });
      } catch {}

      // Aggregate: per teacher (giver), how many coin actions, last activity
      const teacherActivity: Record<
        string,
        { plusGiven: number; minusGiven: number; actions: number; lastDate: string }
      > = {};
      const adminGaveByTeacherName: Record<string, number> = {};

      for (const h of coinHistory) {
        const giverName = h?.giver?.name;
        const giverRole = h?.role || h?.giver?.role;
        const count = Number(h?.count || 0);
        const date = (h?.date || "").substring(0, 10);

        if (!giverName) continue;

        if (giverRole === "TEACHER") {
          if (!teacherActivity[giverName]) {
            teacherActivity[giverName] = { plusGiven: 0, minusGiven: 0, actions: 0, lastDate: date };
          }
          if (count > 0) teacherActivity[giverName].plusGiven += count;
          else teacherActivity[giverName].minusGiven += Math.abs(count);
          teacherActivity[giverName].actions += 1;
          if (date > teacherActivity[giverName].lastDate) {
            teacherActivity[giverName].lastDate = date;
          }
        } else if (giverRole === "ADMIN" || giverRole === "CREATOR") {
          // Track when admin/creator gave coins (proxy for "admin acts on teacher's behalf")
          // We'll attribute this later by mapping the receiver's group → teacher.
          // For now just count by giver.
        }
      }

      // ─── Step 4: All teachers ────────────────────────────
      setCurrentStep("Ustozlar ro'yxati yuklanmoqda...");
      setProgress(65);

      let allTeachers: any[] = [];
      try {
        const tListRes = await apiGet(`/teachers/all/${branchId}`, { page: 1, limit: 200 });
        allTeachers = tListRes?.data || [];
      } catch {}

      const teacherStats: TeacherStat[] = allTeachers.map((t: any) => {
        const fullname = t.fullname || t.user?.name || "Noma'lum";
        const activity = teacherActivity[fullname];
        const rating = teacherRating.find(
          (r: any) => r.fullName === fullname || r.id === t.id
        );

        const lastDate = activity?.lastDate || null;
        const daysInactive = lastDate ? daysBetween(lastDate, end) : null;

        return {
          id: t.id,
          fullname,
          photo: t.photo || null,
          totalPlusGiven: activity?.plusGiven || rating?.totalPlus || 0,
          totalMinusGiven: activity?.minusGiven || Math.abs(rating?.totalMinus || 0),
          totalCoinActions: activity?.actions || 0,
          attendanceMarkedCount: 0, // requires backend
          lastActivityDate: lastDate,
          daysInactive,
          groupsCount: Array.isArray(t.groups) ? t.groups.length : 0,
          attendanceMarkedByOthers: adminGaveByTeacherName[fullname] || 0,
        };
      });

      // ─── Step 5: Debtors (students with debt) ────────────
      setCurrentStep("Qarzdorlar tahlil qilinmoqda...");
      setProgress(80);

      let debtors: any[] = [];
      let totalDebt = 0;
      try {
        const dRes = await apiGet(`/payments/debts/${branchId}`, {
          page: 1,
          limit: 100,
        });
        // transformResponse already applied? we use raw axios so no.
        const raw = dRes?.data;
        if (raw?.data && Array.isArray(raw.data)) {
          debtors = raw.data;
        } else if (Array.isArray(raw)) {
          debtors = raw;
        }
        totalDebt = debtors.reduce(
          (sum, d: any) => sum + Number(d?.debt || d?.totalDebt || 0),
          0
        );
      } catch {}

      // ─── Build student stats ────────────────────────────
      setCurrentStep("O'quvchilar tahlili...");
      setProgress(92);

      const debtMap: Record<string, number> = {};
      for (const d of debtors) {
        const key = String(d?.studentId || d?.id || d?.student?.id || "");
        if (key) debtMap[key] = Number(d?.debt || d?.totalDebt || 0);
      }

      const studentStats: StudentStat[] = studentRating.map((s: any) => ({
        id: s.id,
        fullname: s.fullName || s.fullname || "Noma'lum",
        photo: s.photo || null,
        totalPlus: s.totalPlus || 0,
        totalMinus: Math.abs(s.totalMinus || 0),
        result: s.result || 0,
        debt: debtMap[String(s.id)] || 0,
        attendanceRate: null, // requires per-student attendance api
        presentCount: 0,
        absentCount: 0,
      }));

      // Add debtors who don't have coin activity
      for (const d of debtors) {
        const id = d?.studentId || d?.id || d?.student?.id;
        if (!id) continue;
        if (!studentStats.find((s) => String(s.id) === String(id))) {
          studentStats.push({
            id,
            fullname:
              d?.fullname ||
              d?.student?.fullname ||
              `${d?.firstName || ""} ${d?.lastName || ""}`.trim() ||
              "Noma'lum",
            photo: d?.photo || d?.student?.photo || null,
            totalPlus: 0,
            totalMinus: 0,
            result: 0,
            debt: Number(d?.debt || d?.totalDebt || 0),
            attendanceRate: null,
            presentCount: 0,
            absentCount: 0,
          });
        }
      }

      const totalCoinsPlus = studentStats.reduce((s, x) => s + x.totalPlus, 0);
      const totalCoinsMinus = studentStats.reduce((s, x) => s + x.totalMinus, 0);

      setProgress(100);
      setCurrentStep("Tekshiruv yakunlandi!");

      setReport({
        period,
        startDate: start,
        endDate: end,
        summary: {
          totalGroups,
          totalTeachers: totalTeachers || allTeachers.length,
          totalStudents,
          totalCoinsPlus,
          totalCoinsMinus,
          totalDebt,
          debtorsCount: debtors.length,
        },
        teacherStats,
        studentStats,
      });
    } catch (err: any) {
      setError(err?.message || "Tekshiruvda xatolik yuz berdi");
    } finally {
      setIsRunning(false);
    }
  }, [branchId, period]);

  // ─── Derived insights ────────────────────────────────────
  const insights = useMemo(() => {
    if (!report) return null;
    const t = report.teacherStats;
    const s = report.studentStats;

    const activeTeachers = [...t]
      .filter((x) => x.totalCoinActions > 0)
      .sort((a, b) => b.totalCoinActions - a.totalCoinActions);

    const topPlusTeachers = [...t]
      .filter((x) => x.totalPlusGiven > 0)
      .sort((a, b) => b.totalPlusGiven - a.totalPlusGiven)
      .slice(0, 5);

    const lowActivityTeachers = [...t]
      .filter((x) => x.totalCoinActions > 0 && x.totalCoinActions < 5)
      .sort((a, b) => a.totalCoinActions - b.totalCoinActions)
      .slice(0, 5);

    const inactiveTeachers = [...t]
      .filter((x) => x.daysInactive === null || (x.daysInactive ?? 0) >= 7)
      .sort((a, b) => (b.daysInactive ?? 999) - (a.daysInactive ?? 999))
      .slice(0, 8);

    const topDebtors = [...s]
      .filter((x) => x.debt > 0)
      .sort((a, b) => b.debt - a.debt)
      .slice(0, 8);

    const topPlusStudents = [...s]
      .filter((x) => x.totalPlus > 0)
      .sort((a, b) => b.totalPlus - a.totalPlus)
      .slice(0, 8);

    const topMinusStudents = [...s]
      .filter((x) => x.totalMinus > 0)
      .sort((a, b) => b.totalMinus - a.totalMinus)
      .slice(0, 8);

    // "Ketishga moyil" — qarzi ko'p + minus coin ko'p
    const leaveRisk = [...s]
      .map((x) => ({
        ...x,
        riskScore: (x.debt > 0 ? 50 : 0) + x.totalMinus * 2 - x.totalPlus,
      }))
      .filter((x) => x.riskScore > 20)
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 6);

    return {
      activeTeachers,
      topPlusTeachers,
      lowActivityTeachers,
      inactiveTeachers,
      topDebtors,
      topPlusStudents,
      topMinusStudents,
      leaveRisk,
    };
  }, [report]);

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-[600] text-[#1D2939] flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#7F56D9]" />
            Kunlik Tekshiruv — O'quv markaz
          </h1>
          <p className="text-[14px] text-[#667085] mt-1">
            Ustozlar va o'quvchilar bo'yicha to'liq tahlil
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Period selector */}
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <TabsList className="bg-[#F2F4F7]">
              <TabsTrigger value="today">Bugun</TabsTrigger>
              <TabsTrigger value="week">Hafta</TabsTrigger>
              <TabsTrigger value="month">Oy</TabsTrigger>
            </TabsList>
          </Tabs>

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

      {/* Empty state */}
      {!isRunning && !report && !error && (
        <div className="bg-white border border-[#EAECF0] rounded-[12px] p-12 text-center shadow-sm">
          <div className="h-16 w-16 rounded-full bg-[#F4EBFF] flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-[#7F56D9]" />
          </div>
          <h3 className="text-[16px] font-[600] text-[#344054] mb-2">
            Kunlik tekshiruvni boshlang
          </h3>
          <p className="text-[14px] text-[#667085] max-w-md mx-auto">
            Davrni va filialni tanlang, "Tekshiruv" tugmasini bosing.
            Ustozlar faolligi, o'quvchilar holati va to'lovlar tahlili avtomatik tayyorlanadi.
          </p>
        </div>
      )}

      {/* Report */}
      {report && !isRunning && insights && (
        <div className="space-y-6">
          {/* Date Header */}
          <div className="bg-white border border-[#EAECF0] rounded-[12px] p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-[#F4EBFF] flex items-center justify-center">
                <CalendarClock className="h-5 w-5 text-[#7F56D9]" />
              </div>
              <div>
                <p className="text-[16px] font-[600] text-[#101828]">
                  {report.period === "today"
                    ? "Bugungi hisobot"
                    : report.period === "week"
                    ? "Haftalik hisobot"
                    : "Oylik hisobot"}
                </p>
                <p className="text-[13px] text-[#667085]">
                  {report.startDate} — {report.endDate}
                </p>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
              <MiniCard icon={<Users className="h-4 w-4 text-[#7F56D9]" />} label="Guruhlar" value={report.summary.totalGroups} />
              <MiniCard icon={<GraduationCap className="h-4 w-4 text-[#7F56D9]" />} label="Ustozlar" value={report.summary.totalTeachers} />
              <MiniCard icon={<Users className="h-4 w-4 text-[#7F56D9]" />} label="O'quvchilar" value={report.summary.totalStudents} />
              <MiniCard icon={<Coins className="h-4 w-4 text-[#12B76A]" />} label="+ Coin" value={report.summary.totalCoinsPlus} valueClass="text-[#12B76A]" />
              <MiniCard icon={<Coins className="h-4 w-4 text-[#F04438]" />} label="− Coin" value={report.summary.totalCoinsMinus} valueClass="text-[#F04438]" />
              <MiniCard icon={<Wallet className="h-4 w-4 text-[#F79009]" />} label="Qarzdorlar" value={report.summary.debtorsCount} valueClass="text-[#F79009]" />
              <MiniCard icon={<Wallet className="h-4 w-4 text-[#B42318]" />} label="Jami qarz" value={report.summary.totalDebt} valueClass="text-[#B42318]" formatter={(v) => v.toLocaleString()} />
            </div>
          </div>

          {/* TEACHERS SECTION */}
          <SectionHeader icon={<GraduationCap className="h-5 w-5 text-[#7F56D9]" />} title="Ustozlar tahlili" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PersonListCard
              icon={<Activity className="h-5 w-5 text-[#12B76A]" />}
              title="Eng faol ustozlar"
              subtitle="Ko'p coin qo'shgan / harakat qilgan"
              items={insights.topPlusTeachers.map((t) => ({
                id: t.id,
                name: t.fullname,
                photo: t.photo,
                primaryValue: `+${t.totalPlusGiven}`,
                primaryColor: "text-[#12B76A]",
                meta: `${t.totalCoinActions} ta harakat · ${t.groupsCount} guruh`,
              }))}
              emptyText="Ushbu davrda hech kim coin bermagan"
              accent="green"
            />

            <PersonListCard
              icon={<TrendingDown className="h-5 w-5 text-[#F79009]" />}
              title="Kam coin qo'shgan ustozlar"
              subtitle="Faollik past bo'lgan ustozlar"
              items={insights.lowActivityTeachers.map((t) => ({
                id: t.id,
                name: t.fullname,
                photo: t.photo,
                primaryValue: `${t.totalCoinActions} ta`,
                primaryColor: "text-[#F79009]",
                meta: `+${t.totalPlusGiven} · −${t.totalMinusGiven}`,
              }))}
              emptyText="Hammasi yetarlicha faol"
              accent="orange"
            />
          </div>

          <PersonListCard
            icon={<UserX className="h-5 w-5 text-[#B42318]" />}
            title="Ancha vaqtdan beri faol bo'lmagan ustozlar"
            subtitle="So'nggi 7+ kun ichida coin/davomat qo'ymagan"
            items={insights.inactiveTeachers.map((t) => ({
              id: t.id,
              name: t.fullname,
              photo: t.photo,
              primaryValue:
                t.daysInactive === null
                  ? "Hech qachon"
                  : `${t.daysInactive} kun`,
              primaryColor: "text-[#B42318]",
              meta: t.lastActivityDate
                ? `Oxirgi: ${t.lastActivityDate}`
                : "Faollik yo'q",
            }))}
            emptyText="Barcha ustozlar faol 🎉"
            accent="red"
            fullWidth
          />

          {/* MISSING API placeholders for teachers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ApiNeededCard
              icon={<UserCheck className="h-5 w-5 text-[#7F56D9]" />}
              title="Doimiy ilovaga kiradigan ustozlar"
              description="Har bir ustozning oxirgi login vaqti, kunlik faollik trendi"
              endpoint="GET /reports/inspection/teachers/{branchId}?period=today|week|month"
              fields={[
                "lastLoginAt — oxirgi marta ilovaga kirgan vaqt",
                "loginCount — davrdagi login soni",
                "avgDailyActiveMinutes — kunlik o'rtacha faollik",
              ]}
            />

            <ApiNeededCard
              icon={<ShieldAlert className="h-5 w-5 text-[#F04438]" />}
              title="Ustoz o'rniga admin davomat qilmoqda"
              description="Qaysi ustozning guruhida admin/creator davomat qilgani statistikasi"
              endpoint="GET /reports/inspection/teachers/{branchId}?period=..."
              fields={[
                "attendanceMarkedByOthers — admin tomonidan qo'yilgan davomat soni",
                "attendanceMarkedBySelf — ustozning o'zi qo'yganlari",
                "attendanceMarkedRatio — foiz",
              ]}
            />
          </div>

          {/* STUDENTS SECTION */}
          <SectionHeader icon={<Users className="h-5 w-5 text-[#7F56D9]" />} title="O'quvchilar tahlili" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PersonListCard
              icon={<Wallet className="h-5 w-5 text-[#B42318]" />}
              title="Eng ko'p qarzi bor o'quvchilar"
              subtitle="Davrdagi qarzdorlik bo'yicha"
              items={insights.topDebtors.map((s) => ({
                id: s.id,
                name: s.fullname,
                photo: s.photo,
                primaryValue: `${s.debt.toLocaleString()} so'm`,
                primaryColor: "text-[#B42318]",
                meta: s.totalMinus > 0 ? `−${s.totalMinus} coin` : undefined,
              }))}
              emptyText="Qarzdor o'quvchilar yo'q 🎉"
              accent="red"
            />

            <PersonListCard
              icon={<LogOut className="h-5 w-5 text-[#F79009]" />}
              title="Ketishga moyilligi bor"
              subtitle="Qarzi ko'p + minus coin + faollik past"
              items={insights.leaveRisk.map((s: any) => ({
                id: s.id,
                name: s.fullname,
                photo: s.photo,
                primaryValue: `Risk: ${Math.round(s.riskScore)}`,
                primaryColor: "text-[#F79009]",
                meta: `Qarz: ${s.debt.toLocaleString()} · −${s.totalMinus}`,
              }))}
              emptyText="Yuqori risk yo'q"
              accent="orange"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PersonListCard
              icon={<TrendingUp className="h-5 w-5 text-[#12B76A]" />}
              title="Eng ko'p coin olgan o'quvchilar"
              subtitle="Davr bo'yicha"
              items={insights.topPlusStudents.map((s) => ({
                id: s.id,
                name: s.fullname,
                photo: s.photo,
                primaryValue: `+${s.totalPlus}`,
                primaryColor: "text-[#12B76A]",
                meta: s.totalMinus > 0 ? `−${s.totalMinus}` : undefined,
              }))}
              emptyText="Ma'lumot yo'q"
              accent="green"
            />

            <PersonListCard
              icon={<TrendingDown className="h-5 w-5 text-[#F04438]" />}
              title="Eng ko'p minus olgan o'quvchilar"
              subtitle="Davr bo'yicha"
              items={insights.topMinusStudents.map((s) => ({
                id: s.id,
                name: s.fullname,
                photo: s.photo,
                primaryValue: `−${s.totalMinus}`,
                primaryColor: "text-[#F04438]",
                meta: s.totalPlus > 0 ? `+${s.totalPlus}` : undefined,
              }))}
              emptyText="Minus coin yo'q"
              accent="red"
            />
          </div>

          {/* MISSING API placeholders for students */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ApiNeededCard
              icon={<Award className="h-5 w-5 text-[#12B76A]" />}
              title="Eng faol o'quvchilar"
              description="Davomat % + plus coin + harakatlar bo'yicha umumiy reyting"
              endpoint="GET /reports/inspection/students/{branchId}?period=..."
              fields={[
                "attendanceRate — davomat foizi",
                "engagementScore — umumiy faollik balli",
                "consecutivePresentDays — ketma-ket kelgan kunlar",
              ]}
            />

            <ApiNeededCard
              icon={<UserX className="h-5 w-5 text-[#B42318]" />}
              title="Eng qoloq o'quvchilar"
              description="Ko'p kelmagan + past coin + qarzli o'quvchilar"
              endpoint="GET /reports/inspection/students/{branchId}?period=..."
              fields={[
                "missedLessonsInRow — ketma-ket kelmagan darslar",
                "absenceRate — qatnashmaslik foizi",
                "lowEngagementScore — past faollik balli",
              ]}
            />
          </div>

          {/* RAHBAR UCHUN — to'liq summary placeholder */}
          <ApiNeededCard
            icon={<BookOpen className="h-5 w-5 text-[#7F56D9]" />}
            title="Rahbar uchun batafsil hisobot"
            description="Bir nechta katta ko'rsatkichlarni bir endpoint orqali tezda olish"
            endpoint="GET /reports/inspection/summary/{branchId}?period=..."
            fields={[
              "newStudents — davrda qo'shilgan o'quvchilar",
              "leftStudents — ketgan o'quvchilar",
              "totalLessonsScheduled — rejalashtirilgan darslar",
              "totalLessonsHeld — o'tkazilgan darslar",
              "totalAttendanceMarked — davomat qilingan",
              "totalAttendanceMissed — davomat qilinmagan",
              "totalPaymentsCollected — yig'ilgan to'lov",
              "newDebtsCreated — yangi paydo bo'lgan qarzlar",
              "lessonsWithoutTeacher — ustozsiz o'tgan darslar",
            ]}
            fullWidth
          />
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
  valueClass = "text-[#101828]",
  formatter,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  valueClass?: string;
  formatter?: (v: number) => string;
}) {
  return (
    <div className="bg-[#F9FAFB] border border-[#EAECF0] rounded-[10px] p-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-[#667085] mb-1">
        {icon}
        <span className="text-[11px] font-[500] truncate">{label}</span>
      </div>
      <p className={`text-[18px] font-[700] ${valueClass}`}>
        {formatter ? formatter(value) : value}
      </p>
    </div>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 pt-2">
      {icon}
      <h2 className="text-[16px] font-[700] text-[#101828]">{title}</h2>
      <div className="flex-1 h-px bg-[#EAECF0] ml-2" />
    </div>
  );
}

interface PersonItem {
  id: number | string;
  name: string;
  photo: string | null;
  primaryValue: string;
  primaryColor: string;
  meta?: string;
}

function PersonListCard({
  icon,
  title,
  subtitle,
  items,
  emptyText,
  accent,
  fullWidth = false,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  items: PersonItem[];
  emptyText: string;
  accent: "green" | "red" | "orange" | "purple";
  fullWidth?: boolean;
}) {
  const accentBg: Record<string, string> = {
    green: "bg-[#ECFDF3] text-[#067647]",
    red: "bg-[#FEF3F2] text-[#B42318]",
    orange: "bg-[#FFFAEB] text-[#B54708]",
    purple: "bg-[#F4EBFF] text-[#6941C6]",
  };

  return (
    <div className={`bg-white border border-[#EAECF0] rounded-[12px] p-5 shadow-sm ${fullWidth ? "lg:col-span-2" : ""}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-[15px] font-[600] text-[#101828] flex items-center gap-2">
            {icon}
            {title}
          </h3>
          {subtitle && <p className="text-[12px] text-[#667085] mt-1 ml-7">{subtitle}</p>}
        </div>
        <span className={`text-[12px] font-[600] px-2.5 py-0.5 rounded-full ${accentBg[accent]}`}>
          {items.length}
        </span>
      </div>

      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div
              key={`${item.id}-${i}`}
              className="flex items-center gap-3 bg-[#F9FAFB] rounded-[10px] p-3"
            >
              <div className="flex items-center justify-center h-7 w-7 rounded-full bg-white text-[#475467] font-[700] text-[12px] flex-shrink-0">
                {i + 1}
              </div>
              {item.photo ? (
                <img
                  src={`${BASE_URL_FILE}${item.photo}`}
                  alt={item.name}
                  className="h-9 w-9 rounded-full object-cover flex-shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-[#F4EBFF] flex items-center justify-center text-[#7F56D9] font-[600] text-[14px] flex-shrink-0">
                  {item.name?.charAt(0) || "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-[600] text-[#101828] truncate">
                  {item.name}
                </p>
                {item.meta && (
                  <p className="text-[11px] text-[#667085] truncate">{item.meta}</p>
                )}
              </div>
              <span className={`font-[700] text-[14px] ${item.primaryColor} flex-shrink-0`}>
                {item.primaryValue}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[13px] text-[#667085] text-center py-6">{emptyText}</p>
      )}
    </div>
  );
}

function ApiNeededCard({
  icon,
  title,
  description,
  endpoint,
  fields,
  fullWidth = false,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  endpoint: string;
  fields: string[];
  fullWidth?: boolean;
}) {
  return (
    <div
      className={`bg-gradient-to-br from-[#FAFAFC] to-[#F4F4F8] border-2 border-dashed border-[#D0D5DD] rounded-[12px] p-5 ${
        fullWidth ? "lg:col-span-2" : ""
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-[15px] font-[600] text-[#344054]">{title}</h3>
        </div>
        <span className="inline-flex items-center gap-1 bg-[#FEF0C7] text-[#B54708] text-[11px] font-[600] px-2.5 py-1 rounded-full">
          <Lock className="h-3 w-3" />
          API kerak
        </span>
      </div>

      <p className="text-[13px] text-[#667085] mb-3">{description}</p>

      <div className="bg-white border border-[#EAECF0] rounded-[8px] p-3 mb-3">
        <p className="text-[11px] font-[600] text-[#98A2B3] mb-1">Kutilayotgan endpoint:</p>
        <code className="text-[12px] font-mono text-[#7F56D9] break-all">{endpoint}</code>
      </div>

      <div>
        <p className="text-[11px] font-[600] text-[#98A2B3] mb-2">Kerakli maydonlar:</p>
        <ul className="space-y-1">
          {fields.map((f, i) => (
            <li key={i} className="text-[12px] text-[#475467] flex items-start gap-2">
              <AlertTriangle className="h-3 w-3 text-[#F79009] mt-0.5 flex-shrink-0" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
