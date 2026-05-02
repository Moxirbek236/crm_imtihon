import { useMemo, useState, useRef, useCallback, memo } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import TeacherAttendanceTable from "./TeacherAttendanceTable";
import TeacherCoinTable from "./TeacherCoinTable";
import { useTranslation } from "react-i18next";

interface TeacherGroupInfoRightCardProps {
  students: any[];
}

const TeacherGroupInfoRightCard = memo(function TeacherGroupInfoRightCard({ students }: TeacherGroupInfoRightCardProps) {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<"davomat" | "coin">("davomat");

  // Qaysi tablar yuklangan - faqat bir marta yuklansin
  const loadedTabs = useRef<Set<string>>(new Set(["davomat"]));

  // Tab o'zgarganda
  const handleTabChange = useCallback((tab: "davomat" | "coin") => {
    setActiveTab(tab);
    loadedTabs.current.add(tab);
  }, []);

  // 🔹 Oyni oldinga / orqaga o'tkazish funksiyalari
  const handleNextMonth = useCallback(() => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1));
  }, []);

  const handlePrevMonth = useCallback(() => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1));
  }, []);

  const handleNextYear = useCallback(() => {
    setCurrentDate((prev) => new Date(prev.getFullYear() + 1, prev.getMonth()));
  }, []);

  const handlePrevYear = useCallback(() => {
    setCurrentDate((prev) => new Date(prev.getFullYear() - 1, prev.getMonth()));
  }, []);

  // 🔹 Oy nomini ko'rsatish uchun (UI da)
  const monthNames = [
    t("CenterTeacher_Dashboard_Yanvar"),
    t("CenterTeacher_Dashboard_Fevral"),
    t("CenterTeacher_Dashboard_Mart"),
    t("CenterTeacher_Dashboard_Aprel"),
    t("CenterTeacher_Dashboard_May"),
    t("CenterTeacher_Dashboard_Iyun"),
    t("CenterTeacher_Dashboard_Iyul"),
    t("CenterTeacher_Dashboard_Avgust"),
    t("CenterTeacher_Dashboard_Sentabr"),
    t("CenterTeacher_Dashboard_Oktabr"),
    t("CenterTeacher_Dashboard_Noyabr"),
    t("CenterTeacher_Dashboard_Dekabr"),
  ];

  const monthName = `${currentDate.getFullYear()} ${monthNames[currentDate.getMonth()]}`;

  const apiMonthFormat = useMemo(() => {
    return `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}`;
  }, [currentDate]);

  return (
    <div className="">
      <Card className="rounded-[12px] md:p-[24px] sm:p-4 p-2 flex flex-col gap-[16px] h-full w-full">
        <Tabs value={activeTab} onValueChange={(v) => handleTabChange(v as "davomat" | "coin")} className="w-full h-full">
          <div className="flex md:flex-row flex-col items-center justify-between">
            {/* 🔹 Tablar */}
            <TabsList className="flex md:w-[180px] w-full justify-between rounded-lg bg-gray-100 p-1">
              <TabsTrigger
                value="davomat"
                className="text-[14px] font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm w-full">
                {t("CenterTeacher_Dashboard_Davomat")}
              </TabsTrigger>
              <TabsTrigger
                value="coin"
                className="text-[14px] font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm w-full">
                {t("CenterTeacher_Dashboard_Coin")}
              </TabsTrigger>
            </TabsList>

            {/* 🔹 Oy navigatsiyasi */}
            <div className="flex items-start md:items-center gap-2 text-gray-700 md:mt-0 mt-3">
              <button
                onClick={handlePrevYear}
                className="p-1 hover:bg-gray-100 rounded"
                title={t("CenterTeacher_Dashboard_Oldingi yil")}>
                <ChevronsLeft size={20} />
              </button>

              <button
                onClick={handlePrevMonth}
                className="p-1 hover:bg-gray-100 rounded"
                title={t("CenterTeacher_Dashboard_Oldingi oy")}>
                <ChevronLeft size={20} />
              </button>

              <span className="min-w-[140px] text-[#344054] text-center font-nunito text-[16px] font-semibold leading-[24px] capitalize">
                {monthName}
              </span>

              <button
                onClick={handleNextMonth}
                className="p-1 hover:bg-gray-100 rounded"
                title={t("CenterTeacher_Dashboard_Keyingi oy")}>
                <ChevronRight size={20} />
              </button>

              <button
                onClick={handleNextYear}
                className="p-1 hover:bg-gray-100 rounded"
                title={t("CenterTeacher_Dashboard_Keyingi yil")}>
                <ChevronsRight size={20} />
              </button>
            </div>
          </div>

          {/* 🔹 Tab contents - Lazy Loading bilan */}
          {/* Davomat tab - har doim yuklangan */}
          <TabsContent
            value="davomat"
            className="mt-4 data-[state=inactive]:hidden">
            <TeacherAttendanceTable currentDate={apiMonthFormat} groupStudents={students} />
          </TabsContent>

          {/* Coin tab - faqat ochilganda yuklanadi */}
          <TabsContent
            value="coin"
            className="mt-4 data-[state=inactive]:hidden">
            {loadedTabs.current.has("coin") && (
              <TeacherCoinTable currentDate={apiMonthFormat} groupStudents={students} />
            )}
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
});

export default TeacherGroupInfoRightCard;