import { useState, useCallback, useRef } from "react";
import axios from "axios";
import { baseUrl } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Users,
  GraduationCap,
  Coins,
  Wallet,
  BarChart3,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Play,
  RefreshCw,
  CalendarDays,
  UserPlus,
  UserMinus,
  Award,
  Target,
  Activity,
  Shield,
  Gift,
  Eye,
  UserCheck,
  BookOpen,
  DoorOpen,
  PiggyBank,
  Calendar,
  History,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────
interface DeepInsight {
  type: "success" | "warning" | "danger" | "info";
  category: string;
  title: string;
  description: string;
  value?: string | number;
}

type TimePeriod = "today" | "yesterday" | "week" | "all";

interface BranchDeepReport {
  branchId: number;
  branchName: string;
  insights: DeepInsight[];
  coinAnalysis: {
    topReceivers: { name: string; total: number }[];
    topMinusReceivers: { name: string; total: number }[];
    teacherTopGivers: { name: string; total: number }[];
    inactiveTeachers: { name: string }[];
  };
  paymentAnalysis: {
    totalPaid: number;
    totalMustPay: number;
    remaining: number;
    totalDebt: number;
    debtorCount: number;
    paidStudentPercent: number;
    studentsWithoutDebt: number;
  };
  studentAnalysis: {
    total: number;
    frozen: number;
    left: number;
    frozenPercent: number;
    leftPercent: number;
  };
  teacherAnalysis: {
    total: number;
    avgStudentsPerTeacher: number;
    inactiveCount: number;
  };
  groupAnalysis: {
    total: number;
    avgStudentsPerGroup: number;
  };
  giftAnalysis: {
    purchasedCount: number;
    topBuyers: { name: string; count: number }[];
  };
  coinHistoryAnalysis: {
    totalTransactions: number;
    topGivers: { name: string; count: number }[];
    topReceivers: { name: string; count: number }[];
    recentActivity: boolean;
  };
  attendanceAnalysis: {
    groupsChecked: number;
    avgPresenceRate: number;
    lowAttendanceGroups: { name: string; rate: number }[];
  };
  // Yangi tahlillar
  costAnalysis: {
    totalCost: number;
    totalIncome: number;
    netProfit: number;
    costCategories: { name: string; amount: number }[];
  };
  roomAnalysis: {
    totalRooms: number;
    roomLoadPerGroup: number;
  };
  courseAnalysis: {
    totalCourses: number;
    courseNames: string[];
  };
  leaveReasons: { reason: string; count: number }[];
  yearlyFinance: {
    months: { month: string; income: number; expense: number }[];
  };
  dailyActivity: {
    todayCoins: { giver: string; receiver: string; count: number; category: string; date: string }[];
    todayMinusStudents: { name: string; count: number; category: string }[];
    teachersNoAttendance: string[];
    teachersNoCoin: string[];
  };
}

interface DeepAnalysisProps {
  branches: { id: number; name: string }[];
  status: string;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const apiFetch = async (url: string, params?: any) => {
  const token = localStorage.getItem("accessToken");
  try {
    const res = await axios.get(`${baseUrl}${url}`, {
      params,
      timeout: 20000,
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch {
    return null;
  }
};

const getDateStr = (d: Date) => d.toISOString().split("T")[0];
const getMonthStr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export default function DeepAnalysis({ branches, status }: DeepAnalysisProps) {
  const isSchool = status === "PRIVATE";
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");
  const [reports, setReports] = useState<BranchDeepReport[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("all");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef(false);

  const startAnalysis = useCallback(async () => {
    if (!branches?.length) return;
    abortRef.current = false;
    setIsRunning(true);
    setReports([]);
    setElapsedTime(0);
    setProgress(0);

    const startTime = Date.now();
    timerRef.current = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    const stepsPerBranch = 20;
    const total = branches.length * stepsPerBranch;
    let done = 0;

    const allReports: BranchDeepReport[] = [];

    // Vaqt davri hisoblash
    const now = new Date();
    const today = getDateStr(now);
    const yesterday = getDateStr(new Date(now.getTime() - 86400000));
    const weekAgo = getDateStr(new Date(now.getTime() - 7 * 86400000));
    const currentMonth = getMonthStr(now);
    const currentYear = now.getFullYear();

    let filterDateFrom = "";
    let filterDateTo = today;
    if (timePeriod === "today") { filterDateFrom = today; filterDateTo = today; }
    else if (timePeriod === "yesterday") { filterDateFrom = yesterday; filterDateTo = yesterday; }
    else if (timePeriod === "week") { filterDateFrom = weekAgo; filterDateTo = today; }

    for (const branch of branches) {
      if (abortRef.current) break;
      const bid = branch.id;

      const step = (msg: string) => {
        done++;
        setProgress(Math.round((done / total) * 100));
        setCurrentStep(`[${branch.name}] ${msg}`);
      };

      const insights: DeepInsight[] = [];
      const coinAnalysis = {
        topReceivers: [] as { name: string; total: number }[],
        topMinusReceivers: [] as { name: string; total: number }[],
        teacherTopGivers: [] as { name: string; total: number }[],
        inactiveTeachers: [] as { name: string }[],
      };
      const paymentAnalysis = {
        totalPaid: 0, totalMustPay: 0, remaining: 0,
        totalDebt: 0, debtorCount: 0, paidStudentPercent: 0,
        studentsWithoutDebt: 0,
      };
      const studentAnalysis = { total: 0, frozen: 0, left: 0, frozenPercent: 0, leftPercent: 0 };
      const teacherAnalysis = { total: 0, avgStudentsPerTeacher: 0, inactiveCount: 0 };
      const groupAnalysis = { total: 0, avgStudentsPerGroup: 0 };
      const giftAnalysis = { purchasedCount: 0, topBuyers: [] as { name: string; count: number }[] };
      const coinHistoryAnalysis = {
        totalTransactions: 0,
        topGivers: [] as { name: string; count: number }[],
        topReceivers: [] as { name: string; count: number }[],
        recentActivity: false,
      };
      const attendanceAnalysis = {
        groupsChecked: 0, avgPresenceRate: 0,
        lowAttendanceGroups: [] as { name: string; rate: number }[],
      };
      const costAnalysis = { totalCost: 0, totalIncome: 0, netProfit: 0, costCategories: [] as { name: string; amount: number }[] };
      const roomAnalysis = { totalRooms: 0, roomLoadPerGroup: 0 };
      const courseAnalysis = { totalCourses: 0, courseNames: [] as string[] };
      const leaveReasons: { reason: string; count: number }[] = [];
      const yearlyFinance = { months: [] as { month: string; income: number; expense: number }[] };
      const dailyActivity = {
        todayCoins: [] as any[],
        todayMinusStudents: [] as { name: string; count: number; category: string }[],
        teachersNoAttendance: [] as string[],
        teachersNoCoin: [] as string[],
      };

      // ═══════════════════════════════════════════════════
      // 1. Dashboard info
      // ═══════════════════════════════════════════════════
      step("Umumiy ma'lumotlar yuklanmoqda...");
      if (isSchool) {
        const dash = await apiFetch(`/branches/school/reports/${bid}`);
        if (dash?.data) {
          const d = dash.data;
          studentAnalysis.total = d.activeStudents || 0;
          studentAnalysis.frozen = 0; // school rejimda alohida
          studentAnalysis.left = d.arxiveStudents || 0;
          teacherAnalysis.total = d.teachers || 0;
          groupAnalysis.total = d.class || 0; // sinflar soni
          if (studentAnalysis.total > 0) {
            studentAnalysis.leftPercent = Math.round((studentAnalysis.left / (studentAnalysis.total + studentAnalysis.left)) * 100);
            if (teacherAnalysis.total > 0) teacherAnalysis.avgStudentsPerTeacher = Math.round(studentAnalysis.total / teacherAnalysis.total);
            if (groupAnalysis.total > 0) groupAnalysis.avgStudentsPerGroup = Math.round(studentAnalysis.total / groupAnalysis.total);
          }
        }
      } else {
        const dash = await apiFetch(`/branches/dashboard/info/${bid}`);
        if (dash?.data) {
          const d = dash.data;
          studentAnalysis.total = d.students || 0;
          studentAnalysis.frozen = d.freezeStudents || 0;
          studentAnalysis.left = d.leftStudents || 0;
          teacherAnalysis.total = d.teachers || 0;
          groupAnalysis.total = d.groups || 0;
          if (studentAnalysis.total > 0) {
            studentAnalysis.frozenPercent = Math.round((studentAnalysis.frozen / studentAnalysis.total) * 100);
            studentAnalysis.leftPercent = Math.round((studentAnalysis.left / studentAnalysis.total) * 100);
            if (teacherAnalysis.total > 0) teacherAnalysis.avgStudentsPerTeacher = Math.round(studentAnalysis.total / teacherAnalysis.total);
            if (groupAnalysis.total > 0) groupAnalysis.avgStudentsPerGroup = Math.round(studentAnalysis.total / groupAnalysis.total);
          }
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 2. Coin reyting - O'quvchilar (+ ko'proq minus olganlar)
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Coin reytingi tahlil qilinmoqda...");
      const coinStudentType = isSchool ? "SCHOOL_STUDENT" : "STUDENT";
      const coinStudents = await apiFetch(`/coins/rating/${bid}`, { type: coinStudentType, limit: 50 });
      if (coinStudents?.data && Array.isArray(coinStudents.data)) {
        const students = coinStudents.data;
        coinAnalysis.topReceivers = students
          .filter((s: any) => s.totalPlus > 0)
          .sort((a: any, b: any) => b.totalPlus - a.totalPlus)
          .slice(0, 5)
          .map((s: any) => ({ name: s.fullName || s.name, total: s.totalPlus }));

        // Eng ko'p minus olganlar — kengaytirilgan (10 taga)
        coinAnalysis.topMinusReceivers = students
          .filter((s: any) => s.totalMinus > 0)
          .sort((a: any, b: any) => b.totalMinus - a.totalMinus)
          .slice(0, 10)
          .map((s: any) => ({ name: s.fullName || s.name, total: s.totalMinus }));

        if (coinAnalysis.topMinusReceivers.length > 0) {
          const topMinus = coinAnalysis.topMinusReceivers[0];
          if (topMinus.total > 5) {
            insights.push({
              type: "danger", category: "Minus Coin",
              title: `"${topMinus.name}" eng ko'p minus olgan (${topMinus.total} ta)`,
              description: `Bu o'quvchi bilan alohida ishlash kerak. Jami ${coinAnalysis.topMinusReceivers.length} ta o'quvchi minus olgan: ${coinAnalysis.topMinusReceivers.slice(0, 5).map(m => `${m.name}(${m.total})`).join(", ")}`,
            });
          }
        }

        if (coinAnalysis.topReceivers.length > 0) {
          insights.push({
            type: "success", category: "Coin",
            title: `"${coinAnalysis.topReceivers[0].name}" eng faol o'quvchi (+${coinAnalysis.topReceivers[0].total})`,
            description: `Rag'batlantirish uchun yaxshi namuna.`,
          });
        }

        const zeroCoin = students.filter((s: any) => (s.totalPlus || 0) === 0 && (s.totalMinus || 0) === 0);
        if (zeroCoin.length > 5) {
          insights.push({
            type: "info", category: "Coin",
            title: `${zeroCoin.length} ta o'quvchiga umuman coin berilmagan`,
            description: `E'tiborga olinmagan: ${zeroCoin.slice(0, 3).map((s: any) => s.fullName || s.name).join(", ")}${zeroCoin.length > 3 ? ` va yana ${zeroCoin.length - 3} ta` : ""}`,
          });
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 3. O'qituvchilar coin faoliyati
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("O'qituvchilar coin faoliyati...");
      const coinTeachers = await apiFetch(`/coins/rating/${bid}`, { type: "TEACHER", limit: 50 });
      if (coinTeachers?.data && Array.isArray(coinTeachers.data)) {
        const teachers = coinTeachers.data;
        coinAnalysis.teacherTopGivers = teachers.sort((a: any, b: any) => (b.totalPlus || 0) - (a.totalPlus || 0)).slice(0, 5).map((t: any) => ({ name: t.fullName || t.name, total: t.totalPlus || 0 }));
        const inactive = teachers.filter((t: any) => (t.totalPlus || 0) === 0 && (t.totalMinus || 0) === 0);
        coinAnalysis.inactiveTeachers = inactive.map((t: any) => ({ name: t.fullName || t.name }));
        teacherAnalysis.inactiveCount = inactive.length;
        if (inactive.length > 0) {
          insights.push({
            type: "danger", category: "O'qituvchi",
            title: `${inactive.length} ta o'qituvchi umuman faol emas`,
            description: `Tizimga kirmagan bo'lishi mumkin: ${inactive.slice(0, 4).map((t: any) => t.fullName || t.name).join(", ")}`,
          });
        }
        const excessive = teachers.filter((t: any) => (t.totalPlus || 0) > 50);
        if (excessive.length > 0) {
          insights.push({
            type: "warning", category: "Coin",
            title: `${excessive.length} ta o'qituvchi 50+ coin bergan`,
            description: `${excessive.map((t: any) => `${t.fullName || t.name} (${t.totalPlus})`).join(", ")}`,
          });
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 4. To'lov statistikasi
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("To'lovlar tahlil qilinmoqda...");
      const monthPay = await apiFetch(`/payments/ThisMonthPayments/${bid}`);
      if (monthPay) {
        paymentAnalysis.totalPaid = monthPay.totalPaid || 0;
        paymentAnalysis.totalMustPay = monthPay.totalMustPay || 0;
        paymentAnalysis.remaining = monthPay.remaining || 0;
        if (paymentAnalysis.totalMustPay > 0) {
          const pct = Math.round((paymentAnalysis.totalPaid / paymentAnalysis.totalMustPay) * 100);
          insights.push({
            type: pct < 50 ? "danger" : pct < 80 ? "warning" : "success",
            category: "To'lov",
            title: `Bu oyda ${pct}% to'lov yig'ilgan`,
            description: `${paymentAnalysis.totalPaid.toLocaleString()} / ${paymentAnalysis.totalMustPay.toLocaleString()} so'm`,
          });
        }
      }
      const studentPayStats = await apiFetch(`/payments/ThisMonthStudentPaymentStats/${bid}`);
      if (studentPayStats) {
        const totalSt = studentPayStats.totalMustPayStudents || 0;
        const paidSt = studentPayStats.totalPaidStudents || 0;
        paymentAnalysis.paidStudentPercent = totalSt > 0 ? Math.round((paidSt / totalSt) * 100) : 0;
        if (studentAnalysis.total > 0 && totalSt < studentAnalysis.total) {
          paymentAnalysis.studentsWithoutDebt = studentAnalysis.total - totalSt;
          if (paymentAnalysis.studentsWithoutDebt > 0) {
            insights.push({
              type: "warning", category: "To'lov",
              title: `${paymentAnalysis.studentsWithoutDebt} ta o'quvchiga qarz yozilmagan`,
              description: `Jami ${studentAnalysis.total} tadan faqat ${totalSt} tasiga to'lov belgilangan.`,
            });
          }
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 5. Qarzdorlar
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Qarzdorlar tekshirilmoqda...");
      const totalDebts = await apiFetch(`/payments/total-debts/${bid}`);
      if (totalDebts?.data !== undefined) {
        paymentAnalysis.totalDebt = totalDebts.data || totalDebts.totalDebt || 0;
      }
      const debtors = await apiFetch(`/payments/debts/${bid}`, { limit: 50 });
      if (debtors?.data && Array.isArray(debtors.data)) {
        paymentAnalysis.debtorCount = debtors.pagination?.total || debtors.data.length;
        const sorted = [...debtors.data].sort((a: any, b: any) => (b.debt || 0) - (a.debt || 0));
        if (sorted.length > 0 && sorted[0].debt > 0) {
          insights.push({
            type: "danger", category: "Qarz",
            title: `Eng katta qarzdor: "${sorted[0].fullname || sorted[0].name}" (${(sorted[0].debt || 0).toLocaleString()} so'm)`,
            description: `Jami ${paymentAnalysis.debtorCount} ta qarzdor mavjud.`,
          });
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 6. 💰 XARAJATLAR (COSTS) — YANGI
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Xarajatlar tahlil qilinmoqda...");
      const costsData = await apiFetch(`/costs/${bid}`);
      if (costsData?.data && Array.isArray(costsData.data)) {
        const costs = costsData.data;
        costAnalysis.totalCost = costs.reduce((s: number, c: any) => s + (c.amount || c.sum || 0), 0);

        // Kategoriya bo'yicha guruhlash
        const catMap: Record<string, number> = {};
        costs.forEach((c: any) => {
          const cat = c.category?.name || c.categoryName || "Boshqa";
          catMap[cat] = (catMap[cat] || 0) + (c.amount || c.sum || 0);
        });
        costAnalysis.costCategories = Object.entries(catMap)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([name, amount]) => ({ name, amount }));

        if (costAnalysis.totalCost > 0) {
          insights.push({
            type: "info", category: "Xarajat",
            title: `Jami xarajat: ${costAnalysis.totalCost.toLocaleString()} so'm`,
            description: costAnalysis.costCategories.length > 0
              ? `Eng katta: ${costAnalysis.costCategories[0].name} (${costAnalysis.costCategories[0].amount.toLocaleString()})`
              : `Xarajatlar mavjud.`,
          });
        }
      }
      const totalCostRes = await apiFetch(`/costs/total-cost/${bid}`);
      if (totalCostRes?.data !== undefined) {
        costAnalysis.totalCost = totalCostRes.data || costAnalysis.totalCost;
      }
      // Daromad vs Xarajat
      if (paymentAnalysis.totalPaid > 0 && costAnalysis.totalCost > 0) {
        costAnalysis.totalIncome = paymentAnalysis.totalPaid;
        costAnalysis.netProfit = paymentAnalysis.totalPaid - costAnalysis.totalCost;
        if (costAnalysis.netProfit < 0) {
          insights.push({
            type: "danger", category: "Moliya",
            title: `Zarar! Daromad: ${paymentAnalysis.totalPaid.toLocaleString()}, Xarajat: ${costAnalysis.totalCost.toLocaleString()}`,
            description: `Sof zarar: ${Math.abs(costAnalysis.netProfit).toLocaleString()} so'm. Xarajatlarni qisqartiring!`,
          });
        } else {
          insights.push({
            type: "success", category: "Moliya",
            title: `Sof foyda: ${costAnalysis.netProfit.toLocaleString()} so'm`,
            description: `Daromad: ${paymentAnalysis.totalPaid.toLocaleString()}, Xarajat: ${costAnalysis.totalCost.toLocaleString()}`,
          });
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 7. 🏠 XONALAR (ROOMS) — YANGI
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Xonalar bandligi tekshirilmoqda...");
      const roomsRes = await apiFetch(`/rooms/${bid}`);
      if (roomsRes?.data && Array.isArray(roomsRes.data)) {
        roomAnalysis.totalRooms = roomsRes.data.length;
        if (groupAnalysis.total > 0 && roomAnalysis.totalRooms > 0) {
          roomAnalysis.roomLoadPerGroup = Math.round(groupAnalysis.total / roomAnalysis.totalRooms);
          if (roomAnalysis.roomLoadPerGroup > 5) {
            insights.push({
              type: "warning", category: "Xona",
              title: `Har bir xonaga ~${roomAnalysis.roomLoadPerGroup} ta guruh`,
              description: `${roomAnalysis.totalRooms} ta xona, ${groupAnalysis.total} ta guruh. Jadval to'qnashuvlari bo'lishi mumkin.`,
            });
          }
        }
        if (roomAnalysis.totalRooms === 0) {
          insights.push({ type: "warning", category: "Xona", title: "Hech qanday xona kiritilmagan", description: "Xonalar bo'limiga xona qo'shing." });
        }
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 8. 📚 KURSLAR (COURSES) — YANGI
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step(isSchool ? "Sinflar tahlil qilinmoqda..." : "Kurslar tahlil qilinmoqda...");
      if (isSchool) {
        const classesRes = await apiFetch(`/classes/all/${bid}`);
        if (classesRes?.data && Array.isArray(classesRes.data)) {
          courseAnalysis.totalCourses = classesRes.data.length;
          courseAnalysis.courseNames = classesRes.data.map((c: any) => c.className || c.name || c.title).filter(Boolean);
          if (courseAnalysis.totalCourses === 0) {
            insights.push({ type: "warning", category: "Sinf", title: "Hech qanday sinf kiritilmagan", description: "Kamida bir sinf yarating." });
          }
        }
      } else {
        const coursesRes = await apiFetch(`/course/all/${bid}`);
        if (coursesRes?.data && Array.isArray(coursesRes.data)) {
          courseAnalysis.totalCourses = coursesRes.data.length;
          courseAnalysis.courseNames = coursesRes.data.map((c: any) => c.name || c.title).filter(Boolean);
          if (courseAnalysis.totalCourses === 0) {
            insights.push({ type: "warning", category: "Kurs", title: "Hech qanday kurs kiritilmagan", description: "Kamida bir kurs yarating." });
          } else if (courseAnalysis.totalCourses === 1) {
            insights.push({ type: "info", category: "Kurs", title: `Faqat 1 ta kurs: "${courseAnalysis.courseNames[0]}"`, description: "Kurslar turini ko'paytirish tavsiya etiladi." });
          }
        }
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 9. 📊 YILLIK MOLIYA (YEARLY FINANCES) — YANGI
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Yillik moliyaviy tahlil...");
      const yearlyRes = await apiFetch(`/payments/YearlyFinances/${bid}`, { year: currentYear });
      if (yearlyRes?.data && Array.isArray(yearlyRes.data)) {
        yearlyFinance.months = yearlyRes.data.map((m: any) => ({
          month: m.month || m.name || "",
          income: m.income || m.totalIncome || 0,
          expense: m.expense || m.totalCosts || m.totalExpense || 0,
        }));
        // Trend tahlili
        const validMonths = yearlyFinance.months.filter(m => m.income > 0);
        if (validMonths.length >= 2) {
          const last = validMonths[validMonths.length - 1];
          const prev = validMonths[validMonths.length - 2];
          if (last.income < prev.income) {
            const drop = Math.round(((prev.income - last.income) / prev.income) * 100);
            if (drop > 15) {
              insights.push({
                type: "danger", category: "Moliya Trend",
                title: `Daromad ${drop}% ga tushgan`,
                description: `Oldingi oy: ${prev.income.toLocaleString()}, hozirgi: ${last.income.toLocaleString()}. Sabablarni tekshiring.`,
              });
            }
          } else if (last.income > prev.income) {
            const growth = Math.round(((last.income - prev.income) / prev.income) * 100);
            if (growth > 10) {
              insights.push({
                type: "success", category: "Moliya Trend",
                title: `Daromad ${growth}% ga o'sgan — zo'r!`,
                description: `Oldingi oy: ${prev.income.toLocaleString()}, hozirgi: ${last.income.toLocaleString()}`,
              });
            }
          }
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 10. 🚪 KETISH SABABLARI (LEAVE REASONS) — YANGI
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Ketish sabablari tekshirilmoqda...");
      const leaveRes = await apiFetch(`/reason/leave/${bid}`);
      if (leaveRes?.data && Array.isArray(leaveRes.data)) {
        const reasonMap: Record<string, number> = {};
        leaveRes.data.forEach((r: any) => {
          const reason = r.reason || r.name || "Noma'lum";
          reasonMap[reason] = (reasonMap[reason] || 0) + 1;
        });
        leaveReasons.push(...Object.entries(reasonMap)
          .sort(([, a], [, b]) => b - a)
          .map(([reason, count]) => ({ reason, count })));
        if (leaveReasons.length > 0) {
          insights.push({
            type: "info", category: "Ketish",
            title: `${leaveReasons.length} xil ketish sababi qayd etilgan`,
            description: `Eng keng tarqalgan: ${leaveReasons.slice(0, 3).map(r => `"${r.reason}"`).join(", ")}`,
          });
        }
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 11. 👥 XODIMLAR TAHLILI — YANGI
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Xodimlar tahlil qilinmoqda...");
      const usersRes = await apiFetch(`/users/all/${bid}`);
      if (usersRes?.data && Array.isArray(usersRes.data)) {
        const users = usersRes.data;
        const adminCount = users.filter((u: any) => u.role === "ADMIN").length;
        if (adminCount > 3) {
          insights.push({
            type: "warning", category: "Kadrlar",
            title: `${adminCount} ta ADMIN mavjud`,
            description: `Juda ko'p admin bo'lishi boshqaruvda chalkashlik keltirib chiqarishi mumkin.`,
          });
        }
        if (studentAnalysis.total > 50 && users.length < 3) {
          insights.push({
            type: "danger", category: "Kadrlar",
            title: `50+ o'quvchi bor, lekin faqat ${users.length} ta xodim`,
            description: `Boshqarish qiyinlashishi mumkin. Yangi kadr yollash tavsiya etiladi.`,
          });
        }
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 12. Coin tarixi + KUNLIK FAOLLIK
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Coin tarixi va kunlik faollik...");
      const coinHistory = await apiFetch(`/coins/history/${bid}`);
      if (coinHistory?.data && Array.isArray(coinHistory.data)) {
        const history = coinHistory.data;
        coinHistoryAnalysis.totalTransactions = history.length;

        const nowDate = new Date();
        const weekAgoDate = new Date(nowDate.getTime() - 7 * 86400000);
        const recentItems = history.filter((h: any) => new Date(h.date) >= weekAgoDate);
        coinHistoryAnalysis.recentActivity = recentItems.length > 0;

        if (!coinHistoryAnalysis.recentActivity && history.length > 0) {
          insights.push({
            type: "danger", category: "Coin",
            title: "So'nggi 7 kunda coin faoliyati yo'q!",
            description: `Tizimdan foydalanish to'xtagan.`,
          });
        }

        const giverMap: Record<string, number> = {};
        const receiverMap: Record<string, number> = {};
        history.forEach((h: any) => {
          giverMap[h.giver?.name || "N/A"] = (giverMap[h.giver?.name || "N/A"] || 0) + 1;
          receiverMap[h.reciver?.name || "N/A"] = (receiverMap[h.reciver?.name || "N/A"] || 0) + 1;
        });
        coinHistoryAnalysis.topGivers = Object.entries(giverMap).sort(([, a], [, b]) => b - a).slice(0, 5).map(([name, count]) => ({ name, count }));
        coinHistoryAnalysis.topReceivers = Object.entries(receiverMap).sort(([, a], [, b]) => b - a).slice(0, 5).map(([name, count]) => ({ name, count }));

        // === KUNLIK TAHLIL (Bugun/Kecha/Hafta) ===
        const periodItems = history.filter((h: any) => {
          const d = getDateStr(new Date(h.date));
          if (timePeriod === "today") return d === today;
          if (timePeriod === "yesterday") return d === yesterday;
          if (timePeriod === "week") return d >= weekAgo && d <= today;
          return true;
        });

        dailyActivity.todayCoins = periodItems.slice(0, 30).map((h: any) => ({
          giver: h.giver?.name || "N/A",
          receiver: h.reciver?.name || "N/A",
          count: h.count || 0,
          category: h.category || "",
          date: h.date,
        }));

        // Bugun minus olganlar
        const minusItems = periodItems.filter((h: any) => (h.count || 0) < 0 || h.role === "MINUS");
        const minusMap: Record<string, { count: number; category: string }> = {};
        minusItems.forEach((h: any) => {
          const name = h.reciver?.name || "N/A";
          if (!minusMap[name]) minusMap[name] = { count: 0, category: h.category || "" };
          minusMap[name].count += Math.abs(h.count || 1);
        });
        dailyActivity.todayMinusStudents = Object.entries(minusMap)
          .sort(([, a], [, b]) => b.count - a.count)
          .map(([name, v]) => ({ name, count: v.count, category: v.category }));

        if (dailyActivity.todayMinusStudents.length > 0 && (timePeriod === "today" || timePeriod === "yesterday")) {
          const label = timePeriod === "today" ? "Bugun" : "Kecha";
          insights.push({
            type: "warning", category: `${label}gi minus`,
            title: `${label} ${dailyActivity.todayMinusStudents.length} ta o'quvchi minus oldi`,
            description: dailyActivity.todayMinusStudents.slice(0, 5).map(m => `${m.name} (${m.count} ta)`).join(", "),
          });
        }

        // Bugun/kecha coin berMagan o'qituvchilar
        if (timePeriod !== "all") {
          const periodGivers = new Set(periodItems.map((h: any) => (h.giver?.name || "").toLowerCase()));
          const allTeacherNames = coinAnalysis.teacherTopGivers.map(t => t.name).concat(coinAnalysis.inactiveTeachers.map(t => t.name));
          dailyActivity.teachersNoCoin = allTeacherNames.filter(n => !periodGivers.has(n.toLowerCase()));
          if (dailyActivity.teachersNoCoin.length > 0) {
            const label = timePeriod === "today" ? "Bugun" : timePeriod === "yesterday" ? "Kecha" : "Bu hafta";
            insights.push({
              type: "info", category: `${label}gi coin`,
              title: `${label} ${dailyActivity.teachersNoCoin.length} ta ustoz coin bermadi`,
              description: dailyActivity.teachersNoCoin.slice(0, 6).join(", "),
            });
          }
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 13. Sovg'alar
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("Sovg'alar tahlil qilinmoqda...");
      const purchased = await apiFetch(`/product/purchased/${bid}`, { limit: 100 });
      if (purchased?.data && Array.isArray(purchased.data)) {
        giftAnalysis.purchasedCount = purchased.pagination?.total || purchased.data.length;
        const buyerMap: Record<string, number> = {};
        purchased.data.forEach((p: any) => {
          const name = p.student?.fullname || p.teacher?.fullname || p.user?.name || "N/A";
          buyerMap[name] = (buyerMap[name] || 0) + 1;
        });
        giftAnalysis.topBuyers = Object.entries(buyerMap).sort(([, a], [, b]) => b - a).slice(0, 5).map(([name, count]) => ({ name, count }));
        if (giftAnalysis.purchasedCount > 0) {
          insights.push({
            type: "info", category: "Sovg'a",
            title: `${giftAnalysis.purchasedCount} ta sovg'a sotib olingan`,
            description: giftAnalysis.topBuyers.length > 0
              ? `Eng ko'p: ${giftAnalysis.topBuyers.slice(0, 3).map(b => `${b.name} (${b.count})`).join(", ")}` : "",
          });
        }
        if (giftAnalysis.purchasedCount === 0 && studentAnalysis.total > 10) {
          insights.push({ type: "warning", category: "Sovg'a", title: "Hech kim sovg'a olmagan!", description: "Motivatsiya tizimini tekshiring." });
        }
      }
      await delay(400);

      // ═══════════════════════════════════════════════════
      // 14. Guruhlar va davomat (+ ustozlar davomat qilmagan)
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step(isSchool ? "Sinflar va davomat tekshirilmoqda..." : "Guruhlar va davomat tekshirilmoqda...");
      
      const teachersWithAttendance = new Set<string>();
      let totalPresence = 0;
      let checkedCount = 0;

      if (isSchool) {
        // PRIVATE: Sinflar bo'yicha davomat
        const classesRes = await apiFetch(`/classes/all/${bid}`);
        if (classesRes?.data && Array.isArray(classesRes.data)) {
          const classes = classesRes.data;
          const classesToCheck = classes.slice(0, 10);
          
          for (const cls of classesToCheck) {
            if (abortRef.current) break;
            const classId = cls.classId || cls.id;
            const targetDate = timePeriod === "today" ? today : timePeriod === "yesterday" ? yesterday : today;
            const attData = await apiFetch(`/school-attendance/${bid}`, { date: targetDate, classId });
            if (attData?.data) {
              checkedCount++;
              const students = Array.isArray(attData.data) ? attData.data : attData.data.students || [];
              if (students.length > 0) {
                let present = 0, total = 0;
                students.forEach((s: any) => {
                  total++;
                  if (s.isPresent || s.status === "PRESENT" || s.attended) present++;
                });
                const rate = total > 0 ? Math.round((present / total) * 100) : 0;
                totalPresence += rate;
                if (rate < 60 && total > 0) {
                  attendanceAnalysis.lowAttendanceGroups.push({ name: cls.className || cls.name || `Sinf #${classId}`, rate });
                }
              }
            }
            await delay(250);
          }

          // Bo'sh va kam o'quvchili sinflar
          const small = classes.filter((c: any) => (c.studentCount || 0) > 0 && (c.studentCount || 0) < 3);
          if (small.length > 0) {
            insights.push({ type: "warning", category: "Sinf", title: `${small.length} ta sinfda 3 tadan kam o'quvchi`, description: small.slice(0, 5).map((c: any) => c.className || c.name).join(", ") });
          }
          const empty = classes.filter((c: any) => (c.studentCount || 0) === 0);
          if (empty.length > 0) {
            insights.push({ type: "danger", category: "Sinf", title: `${empty.length} ta sinf butunlay bo'sh!`, description: empty.slice(0, 5).map((c: any) => c.className || c.name).join(", ") });
          }
        }
      } else {
        // CENTER: Guruhlar bo'yicha davomat
        const groupsRes = await apiFetch(`/groups/all/${bid}`, { status: "ACTIVE", limit: 100 });
        if (groupsRes?.data && Array.isArray(groupsRes.data)) {
          const groups = groupsRes.data;
          const groupsToCheck = groups.slice(0, 10);

          for (const group of groupsToCheck) {
            if (abortRef.current) break;
            const attData = await apiFetch(`/attendance/group/students/${group.id}`, { month: currentMonth });
            if (attData?.data) {
              checkedCount++;
              const students = attData.data.students || attData.data || [];
              if (Array.isArray(students) && students.length > 0) {
                let present = 0, total = 0;
                students.forEach((s: any) => {
                  (s.attendance || []).forEach((a: any) => {
                    total++;
                    if (a.isPresent || a.status === "PRESENT") present++;
                  });
                });
                const rate = total > 0 ? Math.round((present / total) * 100) : 0;
                totalPresence += rate;
                if (rate < 60 && total > 0) {
                  attendanceAnalysis.lowAttendanceGroups.push({ name: group.name, rate });
                }
              }
              if (timePeriod !== "all") {
                const targetDate = timePeriod === "today" ? today : timePeriod === "yesterday" ? yesterday : weekAgo;
                const students2 = attData.data.students || attData.data || [];
                const hasToday = Array.isArray(students2) && students2.some((s: any) =>
                  (s.attendance || []).some((a: any) => {
                    const d = getDateStr(new Date(a.date || a.attendDate || ""));
                    return timePeriod === "week" ? d >= weekAgo && d <= today : d === targetDate;
                  })
                );
                if (hasToday && group.teacher) {
                  teachersWithAttendance.add((group.teacher?.fullname || group.teacher?.name || "").toLowerCase());
                }
              }
            }
            await delay(250);
          }

          // Bo'sh va kam o'quvchili guruhlar
          const small = groups.filter((g: any) => (g.studentsCount || g.studentCount || g._count?.students || 0) > 0 && (g.studentsCount || g.studentCount || g._count?.students || 0) < 3);
          if (small.length > 0) {
            insights.push({ type: "warning", category: "Guruh", title: `${small.length} ta guruhda 3 tadan kam o'quvchi`, description: small.slice(0, 5).map((g: any) => g.name).join(", ") });
          }
          const empty = groups.filter((g: any) => (g.studentsCount || g.studentCount || g._count?.students || 0) === 0);
          if (empty.length > 0) {
            insights.push({ type: "danger", category: "Guruh", title: `${empty.length} ta guruh butunlay bo'sh!`, description: empty.slice(0, 5).map((g: any) => g.name).join(", ") });
          }
        }
      }

      attendanceAnalysis.groupsChecked = checkedCount;
      attendanceAnalysis.avgPresenceRate = checkedCount > 0 ? Math.round(totalPresence / checkedCount) : 0;

      if (attendanceAnalysis.lowAttendanceGroups.length > 0) {
        const label = isSchool ? "sinfda" : "guruhda";
        insights.push({
          type: "danger", category: "Davomat",
          title: `${attendanceAnalysis.lowAttendanceGroups.length} ta ${label} davomat 60% dan past`,
          description: attendanceAnalysis.lowAttendanceGroups.map(g => `${g.name} (${g.rate}%)`).join(", "),
        });
      }
      if (attendanceAnalysis.avgPresenceRate > 0) {
        insights.push({
          type: attendanceAnalysis.avgPresenceRate >= 85 ? "success" : attendanceAnalysis.avgPresenceRate < 70 ? "warning" : "info",
          category: "Davomat",
          title: `O'rtacha davomat: ${attendanceAnalysis.avgPresenceRate}%`,
          description: `${checkedCount} ta ${isSchool ? "sinfda" : "guruhda"} tekshirildi.`,
        });
      }

      // Bugun davomat qilmagan ustozlar
      if (timePeriod !== "all") {
        const allTeacherNames = coinAnalysis.teacherTopGivers.map(t => t.name).concat(coinAnalysis.inactiveTeachers.map(t => t.name));
        dailyActivity.teachersNoAttendance = allTeacherNames.filter(n => !teachersWithAttendance.has(n.toLowerCase()));
        if (dailyActivity.teachersNoAttendance.length > 0 && timePeriod !== "week") {
          const label = timePeriod === "today" ? "Bugun" : "Kecha";
          insights.push({
            type: "warning", category: `${label}gi davomat`,
            title: `${label} ${dailyActivity.teachersNoAttendance.length} ta ustoz davomat qilmagan`,
            description: dailyActivity.teachersNoAttendance.slice(0, 6).join(", "),
          });
        }
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 15. O'qituvchilar ro'yxati bilan cross-check
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("O'qituvchilar chuqur tahlili...");
      const teachersRes = await apiFetch(`/teachers/all/${bid}`);
      if (teachersRes?.data && Array.isArray(teachersRes.data)) {
        const allTeachers = teachersRes.data;
        const noGroup = allTeachers.filter((t: any) => (t.groups?.length || t._count?.groups || t.groupCount || 0) === 0);
        if (noGroup.length > 0) {
          insights.push({
            type: "warning", category: "O'qituvchi",
            title: `${noGroup.length} ta o'qituvchining guruhi yo'q`,
            description: noGroup.slice(0, 4).map((t: any) => t.fullname || t.name).join(", "),
          });
        }
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 16. O'quvchilar holati va retentsiya
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("O'quvchilar retentsiya tahlili...");
      if (studentAnalysis.frozenPercent > 15) {
        insights.push({ type: "warning", category: "O'quvchi", title: `${studentAnalysis.frozenPercent}% muzlatilgan`, description: `${studentAnalysis.frozen} ta muzlatilgan o'quvchi.` });
      }
      if (studentAnalysis.leftPercent > 10) {
        insights.push({ type: "danger", category: "O'quvchi", title: `${studentAnalysis.leftPercent}% o'quvchi ketgan`, description: `${studentAnalysis.left} ta o'quvchi ${isSchool ? "maktabni" : "markazni"} tark etgan.` });
      }
      if (teacherAnalysis.avgStudentsPerTeacher > 30) {
        insights.push({ type: "danger", category: "Kadrlar", title: `Har bir ustoz ${teacherAnalysis.avgStudentsPerTeacher} o'quvchi bilan ishlaydi`, description: "Juda yuqori. Yangi ustozlar kerak." });
      }

      if (isSchool) {
        // School: arxivdagi o'quvchilarni tekshirish
        const archiveStudents = await apiFetch(`/students/school-student-arxive/${bid}`, { limit: 50 });
        if (archiveStudents?.data && Array.isArray(archiveStudents.data)) {
          const leftCount = archiveStudents.pagination?.total || archiveStudents.data.length;
          if (leftCount > 5) {
            insights.push({ type: "danger", category: "Retentsiya", title: `${leftCount} ta o'quvchi arxivga o'tgan`, description: "Ketish sabablarini aniqlang." });
          }
        }
      } else {
        const leftStudents = await apiFetch(`/students/all/${bid}`, { status: "LEFT", limit: 50 });
        if (leftStudents?.data && Array.isArray(leftStudents.data)) {
          const leftCount = leftStudents.pagination?.total || leftStudents.data.length;
          if (leftCount > 5) {
            insights.push({ type: "danger", category: "Retentsiya", title: `${leftCount} ta o'quvchi ketgan (LEFT)`, description: "Ketish sabablarini aniqlang." });
          }
        }
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 17. 🔍 E'TIBORGA OLINMAGAN JIHATLAR — YANGI
      // ═══════════════════════════════════════════════════
      if (abortRef.current) break;
      step("E'tiborga olinmagan jihatlar aniqlanmoqda...");

      // Bot ulanganmi
      const botRes = await apiFetch(`/branches/dashboard/info/${bid}`);
      if (botRes?.data) {
        const hasBot = botRes.data.telegramBot || botRes.data.hasBot;
        if (!hasBot) {
          insights.push({ type: "warning", category: "E'tiborsiz", title: "Telegram bot ulanmagan", description: "Ota-onalar va o'quvchilar uchun bot ulash tavsiya etiladi." });
        }
      }

      // Arxivlangan o'qituvchilar
      const archivedTeachers = await apiFetch(`/teachers/history`, { branchId: bid, limit: 10 });
      if (archivedTeachers?.data && Array.isArray(archivedTeachers.data) && archivedTeachers.data.length > 0) {
        insights.push({
          type: "info", category: "E'tiborsiz",
          title: `${archivedTeachers.data.length} ta arxivlangan o'qituvchi`,
          description: `Arxivdagi ustozlar: ${archivedTeachers.data.slice(0, 3).map((t: any) => t.fullname || t.name).join(", ")}. Qayta faollashtirish mumkin.`,
        });
      }

      // E'tiborsizlik xulosaları
      const neglectedAreas: string[] = [];
      if (giftAnalysis.purchasedCount === 0) neglectedAreas.push("Sovg'a do'koni ishlatilmayapti");
      if (roomAnalysis.totalRooms === 0) neglectedAreas.push("Xonalar kiritilmagan");
      if (courseAnalysis.totalCourses <= 1 && !isSchool) neglectedAreas.push("Kurslar kam (faqat " + courseAnalysis.totalCourses + " ta)");
      if (teacherAnalysis.inactiveCount > 0) neglectedAreas.push(`${teacherAnalysis.inactiveCount} ta nofaol ustoz`);
      if (paymentAnalysis.studentsWithoutDebt > 0) neglectedAreas.push(`${paymentAnalysis.studentsWithoutDebt} ta o'quvchiga narx belgilanmagan`);
      if (!coinHistoryAnalysis.recentActivity) neglectedAreas.push("7 kunda coin faoliyati yo'q");

      if (neglectedAreas.length > 0) {
        insights.push({
          type: "danger", category: "🔍 E'tiborsiz sohalar",
          title: `${neglectedAreas.length} ta soha e'tibordan chetda qolgan`,
          description: neglectedAreas.join(" • "),
        });
      }
      await delay(300);

      // ═══════════════════════════════════════════════════
      // 18-20. Umumiy baho
      // ═══════════════════════════════════════════════════
      step("Yakuniy baho...");

      let score = 100;
      insights.forEach((i) => {
        if (i.type === "danger") score -= 10;
        if (i.type === "warning") score -= 4;
      });
      score = Math.max(0, Math.min(100, score));

      insights.unshift({
        type: score >= 80 ? "success" : score >= 60 ? "warning" : "danger",
        category: "Umumiy",
        title: `Filial holati: ${score >= 80 ? "A'lo" : score >= 60 ? "O'rtacha" : "Yomon"} (${score}/100)`,
        description: `"${branch.name}" — ${score >= 80 ? "Davom eting!" : score >= 60 ? "Ba'zi muammolar bor." : "Tezda chora ko'ring!"}`,
      });

      done = Math.min(done + 2, total); // Fill remaining steps
      setProgress(Math.round((done / total) * 100));
      await delay(200);

      allReports.push({
        branchId: bid, branchName: branch.name, insights,
        coinAnalysis, paymentAnalysis, studentAnalysis, teacherAnalysis, groupAnalysis,
        giftAnalysis, coinHistoryAnalysis, attendanceAnalysis,
        costAnalysis, roomAnalysis, courseAnalysis, leaveReasons, yearlyFinance, dailyActivity,
      });
    }

    setReports(allReports);
    setIsRunning(false);
    setCurrentStep("Chuqur tahlil yakunlandi!");
    if (timerRef.current) clearInterval(timerRef.current);
  }, [branches, timePeriod, isSchool]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const totalInsights = reports.reduce((s, r) => s + r.insights.length, 0);
  const dangerCount = reports.reduce((s, r) => s + r.insights.filter((i) => i.type === "danger").length, 0);
  const warningCount = reports.reduce((s, r) => s + r.insights.filter((i) => i.type === "warning").length, 0);
  const successCount = reports.reduce((s, r) => s + r.insights.filter((i) => i.type === "success").length, 0);

  const periodLabels: Record<TimePeriod, string> = {
    today: "📅 Bugun",
    yesterday: "📅 Kecha",
    week: "📅 Bu hafta",
    all: "📊 Umumiy",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-[600] text-[#1D2939]">Chuqur Tahlil</h2>
          <p className="text-[14px] text-[#667085] mt-1">
            {isSchool ? "Coin, davomat, sinflar, o'qituvchilar, sovg'a va kunlik faollik tahlili" : "Coin, to'lov, xarajat, davomat, sovg'a, kurslar, xonalar va kunlik faollik tahlili"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Vaqt davri tugmalari */}
          {(["today", "yesterday", "week", "all"] as TimePeriod[]).map((p) => (
            <button
              key={p}
              onClick={() => setTimePeriod(p)}
              disabled={isRunning}
              className={`px-3 py-1.5 text-[13px] font-[500] rounded-[8px] border transition-all ${
                timePeriod === p
                  ? "bg-[#0EA5E9] text-white border-[#0EA5E9]"
                  : "bg-white text-[#667085] border-[#D0D5DD] hover:bg-[#F9FAFB]"
              }`}
            >
              {periodLabels[p]}
            </button>
          ))}
          <Button
            onClick={startAnalysis}
            disabled={isRunning || !branches?.length}
            className="bg-[#0EA5E9] hover:bg-[#0284C7] h-10 px-6 text-white font-[600] rounded-[10px] text-[14px] gap-2"
          >
            {isRunning ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Tahlil...</>
            ) : reports.length > 0 ? (
              <><RefreshCw className="h-4 w-4" /> Qayta tahlil</>
            ) : (
              <><Activity className="h-4 w-4" /> Boshlash</>
            )}
          </Button>
        </div>
      </div>

      {/* Progress */}
      {isRunning && (
        <div className="bg-white border border-[#EAECF0] rounded-[12px] p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#E0F2FE] flex items-center justify-center">
                <Activity className="h-5 w-5 text-[#0EA5E9]" />
              </div>
              <div>
                <p className="text-[14px] font-[600] text-[#344054]">Chuqur tahlil — {periodLabels[timePeriod]}</p>
                <p className="text-[13px] text-[#667085]">{currentStep}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-[13px] text-[#667085]">
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {formatTime(elapsedTime)}</span>
              <span>{progress}%</span>
            </div>
          </div>
          <div className="w-full bg-[#F2F4F7] rounded-full h-3 overflow-hidden">
            <div className="bg-gradient-to-r from-[#0EA5E9] to-[#38BDF8] h-3 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Summary */}
      {reports.length > 0 && !isRunning && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MiniCard icon={<BarChart3 className="h-5 w-5 text-[#0EA5E9]" />} label="Jami topilmalar" count={totalInsights} bg="bg-[#E0F2FE]" />
            <MiniCard icon={<CheckCircle2 className="h-5 w-5 text-[#12B76A]" />} label="Yaxshi" count={successCount} bg="bg-[#ECFDF3]" />
            <MiniCard icon={<AlertTriangle className="h-5 w-5 text-[#F79009]" />} label="Ogohlantirishlar" count={warningCount} bg="bg-[#FFFAEB]" />
            <MiniCard icon={<XCircle className="h-5 w-5 text-[#F04438]" />} label="Jiddiy" count={dangerCount} bg="bg-[#FEF3F2]" />
          </div>

          {reports.map((report) => (
            <DeepBranchReport key={report.branchId} report={report} timePeriod={timePeriod} isSchool={isSchool} />
          ))}
        </>
      )}

      {/* Empty State */}
      {!isRunning && reports.length === 0 && (
        <div className="bg-white border border-[#EAECF0] rounded-[12px] p-12 text-center shadow-sm">
          <div className="h-16 w-16 rounded-full bg-[#E0F2FE] flex items-center justify-center mx-auto mb-4">
            <Activity className="h-8 w-8 text-[#0EA5E9]" />
          </div>
          <h3 className="text-[16px] font-[600] text-[#344054] mb-2">Chuqur tahlilni boshlang</h3>
          <p className="text-[14px] text-[#667085] max-w-lg mx-auto">
            Vaqt davrini tanlang (Bugun, Kecha, Hafta yoki Umumiy) va tahlilni boshlang.
            Barcha filiallar bo'yicha 20 ta API tekshiriladi.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Sub Components ──────────────────────────────────────────

function MiniCard({ icon, label, count, bg }: { icon: React.ReactNode; label: string; count: number; bg: string }) {
  return (
    <div className={`${bg} rounded-[10px] p-4 flex items-center gap-3`}>
      {icon}
      <div>
        <p className="text-[22px] font-[700] text-[#101828]">{count}</p>
        <p className="text-[12px] font-[500] text-[#475467]">{label}</p>
      </div>
    </div>
  );
}

function DeepBranchReport({ report, timePeriod, isSchool = false }: { report: BranchDeepReport; timePeriod: TimePeriod; isSchool?: boolean }) {
  const [expanded, setExpanded] = useState(false);

  const periodLabel = timePeriod === "today" ? "Bugun" : timePeriod === "yesterday" ? "Kecha" : timePeriod === "week" ? "Bu hafta" : "Umumiy";

  return (
    <div className="bg-white border border-[#EAECF0] rounded-[12px] overflow-hidden shadow-sm">
      <div
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-[#F9FAFB] transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-[#E0F2FE] flex items-center justify-center">
            <Target className="h-5 w-5 text-[#0EA5E9]" />
          </div>
          <div>
            <h3 className="text-[16px] font-[600] text-[#101828]">{report.branchName}</h3>
            <div className="flex items-center gap-3 text-[12px] mt-0.5">
              <span className="text-[#12B76A]">✅ {report.insights.filter((i) => i.type === "success").length}</span>
              <span className="text-[#F79009]">⚠️ {report.insights.filter((i) => i.type === "warning").length}</span>
              <span className="text-[#F04438]">🔴 {report.insights.filter((i) => i.type === "danger").length}</span>
              <span className="text-[#0EA5E9]">ℹ️ {report.insights.filter((i) => i.type === "info").length}</span>
            </div>
          </div>
        </div>
        <span className="text-[20px] text-[#98A2B3]">{expanded ? "−" : "+"}</span>
      </div>

      {expanded && (
        <div className="border-t border-[#EAECF0] p-5 space-y-5">
          {/* Basic Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard icon={<Users className="h-4 w-4" />} label="O'quvchilar" value={report.studentAnalysis.total} />
            <StatCard icon={<GraduationCap className="h-4 w-4" />} label="O'qituvchilar" value={report.teacherAnalysis.total} />
            <StatCard icon={<BarChart3 className="h-4 w-4" />} label={isSchool ? "Sinflar" : "Guruhlar"} value={report.groupAnalysis.total} />
            <StatCard icon={<DoorOpen className="h-4 w-4" />} label="Xonalar" value={report.roomAnalysis.totalRooms} />
            <StatCard icon={<BookOpen className="h-4 w-4" />} label={isSchool ? "Sinflar" : "Kurslar"} value={report.courseAnalysis.totalCourses} />
            <StatCard icon={<Wallet className="h-4 w-4" />} label="Qarzdorlar" value={report.paymentAnalysis.debtorCount} color={report.paymentAnalysis.debtorCount > 0 ? "text-[#F04438]" : undefined} />
          </div>

          {/* Extended Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard icon={<Eye className="h-4 w-4" />} label="Nofaol ustozlar" value={report.teacherAnalysis.inactiveCount} color={report.teacherAnalysis.inactiveCount > 0 ? "text-[#F04438]" : undefined} />
            <StatCard icon={<Gift className="h-4 w-4" />} label="Sovg'alar" value={report.giftAnalysis.purchasedCount} />
            <StatCard icon={<Coins className="h-4 w-4" />} label="Coin trx" value={report.coinHistoryAnalysis.totalTransactions} />
            <StatCard icon={<UserCheck className="h-4 w-4" />} label="Davomat %" value={report.attendanceAnalysis.avgPresenceRate} color={report.attendanceAnalysis.avgPresenceRate < 70 ? "text-[#F04438]" : report.attendanceAnalysis.avgPresenceRate >= 85 ? "text-[#12B76A]" : undefined} />
            <StatCard icon={<UserMinus className="h-4 w-4" />} label="Muzlatilgan" value={report.studentAnalysis.frozen} color={report.studentAnalysis.frozen > 0 ? "text-[#F79009]" : undefined} />
            <StatCard icon={<UserMinus className="h-4 w-4" />} label="Ketgan" value={report.studentAnalysis.left} color={report.studentAnalysis.left > 0 ? "text-[#F04438]" : undefined} />
          </div>

          {/* ═══ KUNLIK FAOLLIK PANELI ═══ */}
          {timePeriod !== "all" && (report.dailyActivity.todayCoins.length > 0 || report.dailyActivity.todayMinusStudents.length > 0 || report.dailyActivity.teachersNoAttendance.length > 0 || report.dailyActivity.teachersNoCoin.length > 0) && (
            <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-[10px] p-4">
              <p className="text-[13px] font-[600] text-[#9A3412] mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4" /> {periodLabel}gi faollik
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Minus olganlar */}
                {report.dailyActivity.todayMinusStudents.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#F04438] mb-2">⛔ {periodLabel} minus olganlar</p>
                    {report.dailyActivity.todayMinusStudents.slice(0, 8).map((m, i) => (
                      <div key={i} className="flex items-center justify-between py-0.5">
                        <span className="text-[12px] text-[#344054] truncate max-w-[140px]">{m.name}</span>
                        <span className="text-[12px] font-[600] text-[#F04438]">-{m.count}</span>
                      </div>
                    ))}
                  </div>
                )}
                {/* Davomat qilmagan ustozlar */}
                {report.dailyActivity.teachersNoAttendance.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#B54708] mb-2">📋 {periodLabel} davomat qilmaganlar</p>
                    <div className="flex flex-wrap gap-1.5">
                      {report.dailyActivity.teachersNoAttendance.slice(0, 10).map((t, i) => (
                        <span key={i} className="text-[11px] bg-[#FFFAEB] text-[#B54708] px-2 py-0.5 rounded-[4px] border border-[#FEDF89]">{t}</span>
                      ))}
                    </div>
                  </div>
                )}
                {/* Coin bermagan ustozlar */}
                {report.dailyActivity.teachersNoCoin.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#6B7280] mb-2">🪙 {periodLabel} coin bermaganlar</p>
                    <div className="flex flex-wrap gap-1.5">
                      {report.dailyActivity.teachersNoCoin.slice(0, 10).map((t, i) => (
                        <span key={i} className="text-[11px] bg-[#F3F4F6] text-[#4B5563] px-2 py-0.5 rounded-[4px] border border-[#D1D5DB]">{t}</span>
                      ))}
                    </div>
                  </div>
                )}
                {/* Bugungi coinlar */}
                {report.dailyActivity.todayCoins.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#0EA5E9] mb-2">🔄 {periodLabel}gi coin harakatlari ({report.dailyActivity.todayCoins.length} ta)</p>
                    {report.dailyActivity.todayCoins.slice(0, 6).map((c, i) => (
                      <div key={i} className="text-[11px] text-[#344054] py-0.5">
                        <span className="font-[500]">{c.giver}</span> → <span>{c.receiver}</span>{" "}
                        <span className={`font-[600] ${c.count < 0 ? "text-[#F04438]" : "text-[#12B76A]"}`}>{c.count > 0 ? `+${c.count}` : c.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment Summary */}
          {report.paymentAnalysis.totalMustPay > 0 && (
            <div className="bg-[#F9FAFB] rounded-[10px] p-4">
              <p className="text-[13px] font-[600] text-[#344054] mb-3 flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#0EA5E9]" /> To'lov holati
              </p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-[11px] text-[#667085]">Yig'ilishi kerak</p>
                  <p className="text-[16px] font-[700] text-[#101828]">{report.paymentAnalysis.totalMustPay.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#667085]">Yig'ilgan</p>
                  <p className="text-[16px] font-[700] text-[#12B76A]">{report.paymentAnalysis.totalPaid.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#667085]">Qolgan</p>
                  <p className="text-[16px] font-[700] text-[#F04438]">{report.paymentAnalysis.remaining.toLocaleString()}</p>
                </div>
              </div>
              <div className="mt-3 w-full bg-[#E5E7EB] rounded-full h-2.5 overflow-hidden">
                <div className="bg-[#12B76A] h-2.5 rounded-full transition-all" style={{ width: `${report.paymentAnalysis.totalMustPay > 0 ? Math.round((report.paymentAnalysis.totalPaid / report.paymentAnalysis.totalMustPay) * 100) : 0}%` }} />
              </div>
            </div>
          )}

          {/* Daromad vs Xarajat */}
          {(report.costAnalysis.totalCost > 0 || report.costAnalysis.totalIncome > 0) && (
            <div className="bg-[#F9FAFB] rounded-[10px] p-4">
              <p className="text-[13px] font-[600] text-[#344054] mb-3 flex items-center gap-2">
                <PiggyBank className="h-4 w-4 text-[#7F56D9]" /> Daromad vs Xarajat
              </p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-[11px] text-[#667085]">Daromad</p>
                  <p className="text-[16px] font-[700] text-[#12B76A]">{report.costAnalysis.totalIncome.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#667085]">Xarajat</p>
                  <p className="text-[16px] font-[700] text-[#F04438]">{report.costAnalysis.totalCost.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#667085]">Sof foyda</p>
                  <p className={`text-[16px] font-[700] ${report.costAnalysis.netProfit >= 0 ? "text-[#12B76A]" : "text-[#F04438]"}`}>
                    {report.costAnalysis.netProfit >= 0 ? "+" : ""}{report.costAnalysis.netProfit.toLocaleString()}
                  </p>
                </div>
              </div>
              {report.costAnalysis.costCategories.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#EAECF0]">
                  <p className="text-[11px] font-[600] text-[#667085] mb-2">Xarajat kategoriyalari</p>
                  {report.costAnalysis.costCategories.map((c, i) => (
                    <div key={i} className="flex items-center justify-between py-0.5">
                      <span className="text-[12px] text-[#344054]">{c.name}</span>
                      <span className="text-[12px] font-[600] text-[#F04438]">{c.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Coin Analysis */}
          {(report.coinAnalysis.topReceivers.length > 0 || report.coinAnalysis.topMinusReceivers.length > 0) && (
            <div className="bg-[#F9FAFB] rounded-[10px] p-4">
              <p className="text-[13px] font-[600] text-[#344054] mb-3 flex items-center gap-2">
                <Coins className="h-4 w-4 text-[#F59E0B]" /> Coin tahlili
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {report.coinAnalysis.topReceivers.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#12B76A] mb-2">🏆 Eng ko'p coin olganlar</p>
                    {report.coinAnalysis.topReceivers.map((r, i) => (
                      <div key={i} className="flex items-center justify-between py-0.5">
                        <span className="text-[12px] text-[#344054] truncate max-w-[120px]">{i + 1}. {r.name}</span>
                        <span className="text-[12px] font-[600] text-[#12B76A]">+{r.total}</span>
                      </div>
                    ))}
                  </div>
                )}
                {report.coinAnalysis.topMinusReceivers.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#F04438] mb-2">⛔ Eng ko'p minus olganlar (Top {report.coinAnalysis.topMinusReceivers.length})</p>
                    {report.coinAnalysis.topMinusReceivers.map((r, i) => (
                      <div key={i} className="flex items-center justify-between py-0.5">
                        <span className="text-[12px] text-[#344054] truncate max-w-[120px]">{i + 1}. {r.name}</span>
                        <span className="text-[12px] font-[600] text-[#F04438]">-{r.total}</span>
                      </div>
                    ))}
                  </div>
                )}
                {report.coinAnalysis.teacherTopGivers.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#7F56D9] mb-2">👨‍🏫 Faol o'qituvchilar</p>
                    {report.coinAnalysis.teacherTopGivers.map((r, i) => (
                      <div key={i} className="flex items-center justify-between py-0.5">
                        <span className="text-[12px] text-[#344054] truncate max-w-[120px]">{i + 1}. {r.name}</span>
                        <span className="text-[12px] font-[600] text-[#7F56D9]">{r.total}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {report.coinAnalysis.inactiveTeachers.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#EAECF0]">
                  <p className="text-[11px] font-[600] text-[#F04438] mb-2">🚫 Nofaol o'qituvchilar</p>
                  <div className="flex flex-wrap gap-2">
                    {report.coinAnalysis.inactiveTeachers.map((t, i) => (
                      <span key={i} className="text-[11px] bg-[#FEF3F2] text-[#B42318] px-2 py-1 rounded-[6px]">{t.name}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Leave Reasons */}
          {report.leaveReasons.length > 0 && (
            <div className="bg-[#F9FAFB] rounded-[10px] p-4">
              <p className="text-[13px] font-[600] text-[#344054] mb-3 flex items-center gap-2">
                <UserMinus className="h-4 w-4 text-[#F04438]" /> Ketish sabablari
              </p>
              {report.leaveReasons.slice(0, 5).map((r, i) => (
                <div key={i} className="flex items-center justify-between py-1">
                  <span className="text-[12px] text-[#344054]">{r.reason}</span>
                  <span className="text-[12px] font-[600] text-[#F04438]">{r.count} ta</span>
                </div>
              ))}
            </div>
          )}

          {/* Gift, Attendance, Coin History */}
          {report.giftAnalysis.purchasedCount > 0 && (
            <div className="bg-[#F9FAFB] rounded-[10px] p-4">
              <p className="text-[13px] font-[600] text-[#344054] mb-3 flex items-center gap-2">
                <Gift className="h-4 w-4 text-[#7F56D9]" /> Sovg'alar
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] text-[#667085]">Jami sotilgan</p>
                  <p className="text-[18px] font-[700] text-[#101828]">{report.giftAnalysis.purchasedCount} ta</p>
                </div>
                {report.giftAnalysis.topBuyers.length > 0 && (
                  <div>
                    <p className="text-[11px] font-[600] text-[#7F56D9] mb-2">🎁 Eng ko'p olganlar</p>
                    {report.giftAnalysis.topBuyers.map((b, i) => (
                      <div key={i} className="flex items-center justify-between py-0.5">
                        <span className="text-[12px] text-[#344054] truncate max-w-[150px]">{i + 1}. {b.name}</span>
                        <span className="text-[12px] font-[600] text-[#7F56D9]">{b.count} ta</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Attendance */}
          {report.attendanceAnalysis.groupsChecked > 0 && (
            <div className="bg-[#F9FAFB] rounded-[10px] p-4">
              <p className="text-[13px] font-[600] text-[#344054] mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#12B76A]" /> Davomat
              </p>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-[11px] text-[#667085]">Tekshirilgan guruhlar</p>
                  <p className="text-[18px] font-[700] text-[#101828]">{report.attendanceAnalysis.groupsChecked}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#667085]">O'rtacha davomat</p>
                  <p className={`text-[18px] font-[700] ${report.attendanceAnalysis.avgPresenceRate >= 85 ? "text-[#12B76A]" : report.attendanceAnalysis.avgPresenceRate < 70 ? "text-[#F04438]" : "text-[#F79009]"}`}>
                    {report.attendanceAnalysis.avgPresenceRate}%
                  </p>
                </div>
              </div>
              {report.attendanceAnalysis.lowAttendanceGroups.length > 0 && (
                <div>
                  <p className="text-[11px] font-[600] text-[#F04438] mb-2">⚠️ Past davomatli</p>
                  {report.attendanceAnalysis.lowAttendanceGroups.map((g, i) => (
                    <div key={i} className="flex items-center justify-between py-0.5">
                      <span className="text-[12px] text-[#344054]">{g.name}</span>
                      <span className="text-[12px] font-[600] text-[#F04438]">{g.rate}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All Insights */}
          <div>
            <p className="text-[13px] font-[600] text-[#344054] mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#0EA5E9]" /> Barcha topilmalar va tavsiyalar
            </p>
            <div className="space-y-2">
              {report.insights.map((insight, i) => (
                <InsightCard key={i} insight={insight} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InsightCard({ insight }: { insight: DeepInsight }) {
  const config = {
    success: { bg: "bg-[#ECFDF3]", border: "border-[#A6F4C5]", text: "text-[#067647]", icon: <CheckCircle2 className="h-4 w-4 text-[#12B76A] shrink-0" /> },
    warning: { bg: "bg-[#FFFAEB]", border: "border-[#FEDF89]", text: "text-[#B54708]", icon: <AlertTriangle className="h-4 w-4 text-[#F79009] shrink-0" /> },
    danger: { bg: "bg-[#FEF3F2]", border: "border-[#FECDCA]", text: "text-[#B42318]", icon: <XCircle className="h-4 w-4 text-[#F04438] shrink-0" /> },
    info: { bg: "bg-[#E0F2FE]", border: "border-[#BAE6FD]", text: "text-[#0369A1]", icon: <Activity className="h-4 w-4 text-[#0EA5E9] shrink-0" /> },
  };
  const c = config[insight.type];
  return (
    <div className={`${c.bg} border ${c.border} rounded-[8px] px-4 py-3 flex items-start gap-3`}>
      {c.icon}
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span className="text-[10px] font-[600] px-1.5 py-0.5 rounded bg-white/60 text-[#475467]">{insight.category}</span>
          <p className={`text-[13px] font-[600] ${c.text}`}>{insight.title}</p>
        </div>
        <p className={`text-[12px] ${c.text} opacity-80`}>{insight.description}</p>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color?: string }) {
  return (
    <div className="bg-white border border-[#EAECF0] rounded-[8px] p-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-[#667085] mb-1">
        {icon}
        <span className="text-[11px] font-[500]">{label}</span>
      </div>
      <p className={`text-[18px] font-[700] ${color || "text-[#101828]"}`}>{value}</p>
    </div>
  );
}
