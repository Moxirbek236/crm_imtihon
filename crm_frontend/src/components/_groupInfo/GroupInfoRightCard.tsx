import { useMemo, useState } from "react";
import { Card } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import AttendanceTable from "./AttendanceTable";
import CoinTable from "./CoinTable";
import HistoryTable from "./HistoryTable";

export default function GroupInfoRightCard({ groupData, students }: { groupData: any, students: any[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // 🔹 Oyni oldinga / orqaga o'tkazish funksiyalari
  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1));
  };

  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1));
  };

  const handleNextYear = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear() + 1, prev.getMonth()));
  };

  const handlePrevYear = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear() - 1, prev.getMonth()));
  };

  // 🔹 Oy nomini ko'rsatish uchun (UI da)
  const monthNames = [
    "Yanvar",
    "Fevral",
    "Mart",
    "Aprel",
    "May",
    "Iyun",
    "Iyul",
    "Avgust",
    "Sentyabr",
    "Oktyabr",
    "Noyabr",
    "Dekabr",
  ];

  const monthName = `${currentDate.getFullYear()} ${monthNames[currentDate.getMonth()]
    }`;

  // ✅ API uchun format: "2025-9", "2025-10", "2025-11"
  const apiMonthFormat = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}`;

  const memoizedDate = useMemo(() => apiMonthFormat, [apiMonthFormat]);

  return (
    <div className="md:col-span-5">
      <Card className=" rounded-[12px] md:p-[24px] p-4 flex flex-col gap-[16px]">
        <Tabs defaultValue="davomat" className="w-full">
          <div className="flex md:flex-row flex-col items-center justify-between">
            {/* 🔹 Tablar */}
            <TabsList className="grid md:w-[220px] w-full grid-cols-3 rounded-lg bg-gray-100 p-1">
              <TabsTrigger
                value="davomat"
                className="text-[14px] font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Davomat
              </TabsTrigger>
              <TabsTrigger
                value="coin"
                className="text-[14px] font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Coin
              </TabsTrigger>
              <TabsTrigger
                value="tarix"
                className="text-[14px] font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Tarix
              </TabsTrigger>
            </TabsList>

            {/* 🔹 Oy navigatsiyasi */}
            <div className="flex items-start md:items-center gap-2 text-gray-700 md:mt-0 mt-3">
              <button
                onClick={handlePrevYear}
                className="p-1 hover:bg-gray-100 rounded"
                title="Oldingi yil">
                <ChevronsLeft size={20} />
              </button>

              <button
                onClick={handlePrevMonth}
                className="p-1 hover:bg-gray-100 rounded"
                title="Oldingi oy">
                <ChevronLeft size={20} />
              </button>

              <span className="min-w-[140px] text-[#344054] text-center font-nunito text-[16px] font-semibold leading-[24px] capitalize">
                {monthName}
              </span>

              <button
                onClick={handleNextMonth}
                className="p-1 hover:bg-gray-100 rounded"
                title="Keyingi oy">
                <ChevronRight size={20} />
              </button>

              <button
                onClick={handleNextYear}
                className="p-1 hover:bg-gray-100 rounded"
                title="Keyingi yil">
                <ChevronsRight size={20} />
              </button>
            </div>
          </div>

          {/* 🔹 Tab contents */}
          <TabsContent
            value="davomat"
            className="mt-4 data-[state=inactive]:hidden transition-opacity duration-500 
                     data-[state=active]:opacity-100 data-[state=inactive]:opacity-0">
            <AttendanceTable currentDate={memoizedDate} groupStudents={students} groupDays={groupData?.course?.days || []} />
          </TabsContent>

          <TabsContent
            value="coin"
            className="mt-4 data-[state=inactive]:hidden transition-opacity duration-500 
                     data-[state=active]:opacity-100 data-[state=inactive]:opacity-0">
            <CoinTable currentDate={apiMonthFormat} groupStudents={students} />
          </TabsContent>

          <TabsContent
            value="tarix"
            className="mt-4 data-[state=inactive]:hidden transition-opacity duration-500 
                     data-[state=active]:opacity-100 data-[state=inactive]:opacity-0">
            <HistoryTable currentDate={apiMonthFormat} />
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
