import StudentSubjectAttendanceSchl from "./StudentSubjectAttendanceSchl";
import SingleStudentHistoryTableSchl from "./SingleStudentHistoryTableSchl";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import EmptyData from "@/components/ui/EmptyData";

interface StudentRightCardProps {
  classId?: number;
  studentId?: number;
  classInfo?: string;
}

export default function StudentRightCard({ classId, studentId, classInfo }: StudentRightCardProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // 🔹 Oy bo'yicha yurish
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

  // 🔹 O'zbekcha oy nomlari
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

  // 🔥 UI format: Dekabr 2025
  const formattedDate = `${monthNames[currentDate.getMonth()]
    } ${currentDate.getFullYear()}`;

  // 🔥 API format: 2025-12
  const apiDateFormat = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}`;

  const memoizedDate = useMemo(() => apiDateFormat, [apiDateFormat]);

  return (
    <div className="col-span-5">
      <Card className="rounded-[12px] md:p-[24px] p-4 flex flex-col gap-[16px]">
        <Tabs defaultValue="davomat" className="w-full">
          <div className="flex md:flex-row flex-col items-center justify-between gap-3">
            {/* Tabs */}
            <TabsList className="grid md:w-[320px] w-full grid-cols-3 rounded-lg bg-gray-100 p-1">
              <TabsTrigger value="davomat">Davomat</TabsTrigger>
              <TabsTrigger value="coin">Statistika</TabsTrigger>
              <TabsTrigger value="tarix">Tarix</TabsTrigger>
            </TabsList>

            {/* 🔥 Oy navigatsiyasi */}
            <div className="flex items-center gap-2 text-gray-700">
              <button
                onClick={handlePrevMonth}
                className="p-1 hover:bg-gray-100 rounded">
                <ChevronsLeft size={20} />
              </button>

              <span className="min-w-[140px] text-center font-semibold text-[#344054]">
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
            {studentId ? (
              <StudentSubjectAttendanceSchl
                studentId={studentId}
                classId={classId}
                classInfo={classInfo}
                currentDate={memoizedDate}
              />
            ) : (
              <div className="flex items-center justify-center py-10 text-gray-400 text-sm">
                O'quvchi ma'lumotlari yuklanmoqda...
              </div>
            )}
          </TabsContent>

          <TabsContent value="coin" className="mt-4">
            <EmptyData />
          </TabsContent>

          <TabsContent value="tarix" className="mt-4">
            {studentId ? (
              <SingleStudentHistoryTableSchl studentId={studentId} />
            ) : (
              <div className="flex items-center justify-center py-10 text-gray-400 text-sm">
                O'quvchi ma'lumotlari yuklanmoqda...
              </div>
            )}
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
