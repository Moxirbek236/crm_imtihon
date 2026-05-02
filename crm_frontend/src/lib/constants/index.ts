import type { Slide } from "../interfaces";
// import type { ChartData } from "../types";

export const baseUrl: string =
  import.meta.env.VITE_API_URL_DEV ||
  "/api/v1";
export const BASE_URL_FILE: string =
  import.meta.env.VITE_BASE_URL_FILE || "/files/";

export const ROLES = {
  SUPERADMIN: "SUPERADMIN",
  CREATOR: "CREATOR",
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
};

export const deniedRoles = ["TEACHER", "STUDENT", "SCHOOL_STUDENT"];

export const ROLESARRAY = ["SUPERADMIN", "CREATOR", "ADMIN", "TEACHER"];

// export const chartData: ChartData[] = [
export const chartData: any[] = [
  { month: "Jan", tolanganSumma: 0, qolganQarzi: 0 },
  { month: "Feb", tolanganSumma: 5, qolganQarzi: -8 },
  { month: "Mar", tolanganSumma: 12, qolganQarzi: -15 },
  { month: "Apr", tolanganSumma: 18, qolganQarzi: -22 },
  { month: "May", tolanganSumma: 22, qolganQarzi: -28 },
  { month: "Jun", tolanganSumma: 30, qolganQarzi: -25 },
  { month: "Jul", tolanganSumma: 45, qolganQarzi: -20 },
  { month: "Aug", tolanganSumma: 52, qolganQarzi: -15 },
  { month: "Sep", tolanganSumma: 48, qolganQarzi: -12 },
  { month: "Oct", tolanganSumma: 35, qolganQarzi: -30 },
  { month: "Nov", tolanganSumma: 25, qolganQarzi: -42 },
  { month: "Dec", tolanganSumma: 60, qolganQarzi: -48 },
];

export const days = [
  { label: "Dushanba", value: 1 },
  { label: "Seshanba", value: 2 },
  { label: "Chorshanba", value: 3 },
  { label: "Payshanba", value: 4 },
  { label: "Juma", value: 5 },
  { label: "Shanba", value: 6 },
  { label: "Yakshanba", value: 0 },
];

export const slides: Slide[] = [
  {
    title: "EduCoin tizimiga xush kelibsiz",
    text: "O'quv markazlari va xususiy maktablarni boshqarish uchun zamonaviy yakka markazlashgan platforma.",
  },
  {
    title: "Muvaffaqiyatni rag'batlantiring",
    text: "Ichki coin tizimi orqali o'quvchilar motivatsiyasini oshiring va davomat hamda reytinglarni oson kuzating.",
  },
  {
    title: "Barcha jarayonlar bir joyda",
    text: "To'lovlar, davomat, guruhlar nazorati va chuqur tahlillarni barcha-barchasini o'z ichiga olgan tizim.",
  },
];

// --- Ranglar ---
export const COLORS = [
  "#000000",
  "#B42318",
  "#B54708",
  "#067647",
  "#026AA2",
  "#0F766E",
  "#6B21A8",
  "#6D28D9",
  "#BE185D",
];

export const letters = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
];

// Sidebar uchun
