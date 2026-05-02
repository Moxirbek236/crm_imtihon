import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronsLeft, ChevronsRight } from "lucide-react";

import CoinHistoryTableSchl from "./CoinHistoryTableSchl";
import AttandanceTableSchlCreator from "./AttandanceTableSchlCreator";
import CoinTableSchlCreator from "./CoinTableSchlCreator";
import { useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function ClassInfoRightCard({ classData }: { classData: any }) {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const { classId } = useParams();
  const [searchParams] = useSearchParams();
  const { role } = useAuth();
  const isTeacher = role === "TEACHER";

  const classNumber = searchParams.get("classNumber");

  // 🔹 Oy bo‘yicha yurish
  const handlePrevMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  // 🔹 O‘zbekcha oy nomlari
  const monthNames = [
    t("BizSchoolTeacher_Dashboard_Yanvar"),
    t("BizSchoolTeacher_Dashboard_Fevral"),
    t("BizSchoolTeacher_Dashboard_Mart"),
    t("BizSchoolTeacher_Dashboard_Aprel"),
    t("BizSchoolTeacher_Dashboard_May"),
    t("BizSchoolTeacher_Dashboard_Iyun"),
    t("BizSchoolTeacher_Dashboard_Iyul"),
    t("BizSchoolTeacher_Dashboard_Avgust"),
    t("BizSchoolTeacher_Dashboard_Sentyabr"),
    t("BizSchoolTeacher_Dashboard_Oktyabr"),
    t("BizSchoolTeacher_Dashboard_Noyabr"),
    t("BizSchoolTeacher_Dashboard_Dekabr"),
  ];

  // 🔥 UI format: Dekabr 2025
  const formattedDate = `${monthNames[currentDate.getMonth()]
    } ${currentDate.getFullYear()}`;

  // 🔥 API format: 2025-12
  const apiDateFormat = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}`;

  const memoizedDate = useMemo(() => apiDateFormat, [apiDateFormat]);

  return (
    <Card className="rounded-[12px] md:p-[24px] p-4  flex flex-col gap-[16px] w-full ">
      <Tabs defaultValue="davomat" className="w-full">
        <div className="flex md:flex-row flex-col items-center justify-between gap-3">
          {/* Tabs */}
          <TabsList className={`grid md:w-[220px] w-full ${isTeacher ? "grid-cols-2" : "grid-cols-3"} rounded-lg bg-gray-100 p-1 !max-[700px]:text-xs`}>
            <TabsTrigger value="davomat">{t("BizSchoolTeacher_Dashboard_Davomat")}</TabsTrigger>
            <TabsTrigger value="coin">{t("BizSchoolTeacher_Dashboard_Coin")}</TabsTrigger>
            {!isTeacher && <TabsTrigger value="tarix">{t("BizSchoolTeacher_Dashboard_Tarix")}</TabsTrigger>}
          </TabsList>

          {/* 🔥 Oy navigatsiyasi */}
          <div className="flex items-center gap-2 text-gray-700">
            <button
              onClick={handlePrevMonth}
              className="p-1 hover:bg-gray-100 rounded">
              <ChevronsLeft size={20} />
            </button>

            <span className="min-w-[140px] text-center font-semibold text-[#344054] !max-[700px]:text-xl">
              {formattedDate}
            </span>

            <button
              onClick={handleNextMonth}
              className="p-1 hover:bg-gray-100 rounded">
              <ChevronsRight size={20} />
            </button>
          </div>
        </div>

        {/* Tabs contents */}
        <TabsContent value="davomat" className="mt-4">
          <AttandanceTableSchlCreator
            currentDate={memoizedDate}
            classId={classId}
            classData={classData}
          />
        </TabsContent>

        <TabsContent value="coin" className="mt-4">
          <CoinTableSchlCreator
            currentDate={memoizedDate}
            classData={classData}
            classId={classId} // "2025-12"
          />
        </TabsContent>

        {!isTeacher && (
          <TabsContent value="tarix" className="mt-4">
            <CoinHistoryTableSchl classId={classId} />
          </TabsContent>
        )}
      </Tabs>
    </Card>
  );
}
