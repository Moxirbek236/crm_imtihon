import { useState, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { formatDate } from "@/lib/helpers/ui";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useGetArchivedGroupsStudentQuery } from "@/features/student/studentApi";
import { ArrowRight, RefreshCw } from "lucide-react";
import StudentProfileRightHistory from "../_studentProfile/StudentProfileRightHistory";
import StudentDetailLeftContentCoin from "./StudentDetailLeftContentCoin";
import { useTranslation } from "react-i18next";

interface Course {
  id: number;
  name: string;
  durationMinut: number;
}

interface Group {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  days: number[];
  course: Course;
}

interface StudentGroup {
  group: Group;
}

interface StudentData {
  id: number;
  photo: string;
  fullname: string;
  birthdate: string;
  email: string;
  gender: string;
  phone: string;
  otherDetails: string;
  studentGroup: StudentGroup[];
}

interface StudentDetailRightProps {
  data: StudentData | null;
  isLoading: boolean;
  error: any;
  studentId: number;
}

export default function StudentDetailRight({
  data,
  isLoading,
  error,
  studentId,
}: any) {
  const { t } = useTranslation();
  const student = data?.data;
  const { branchId } = useAuth();
  const [activeTab, setActiveTab] = useState("active");

  const dayLabels: Record<number, string> = {
    0: t("Yakshanba"),
    1: t("Dushanba"),
    2: t("Seshanba"),
    3: t("Chorshanba"),
    4: t("Payshanba"),
    5: t("Juma"),
    6: t("Shanba"),
  };

  // Fetch archived groups - faqat birinchi marta archive tab ochilganda
  const [hasLoadedArchive, setHasLoadedArchive] = useState(false);
  const { data: archivedData, isLoading: archivedLoading, refetch: refetchArchived } = useGetArchivedGroupsStudentQuery(
    { studentId: Number(studentId) },
    { skip: !hasLoadedArchive }
  );

  // Archive tab ochilganda birinchi marta yuklash
  useEffect(() => {
    if (activeTab === "archive" && !hasLoadedArchive) {
      setHasLoadedArchive(true);
    }
  }, [activeTab, hasLoadedArchive]);

  const formatDays = (days: number[]) => {
    return days.map((d) => dayLabels[d]).join(", ");
  };

  const formatDateRange = (startDate: string, endDate: string) => {
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  };

  if (isLoading) {
    return (
      <div className="lg:col-span-5 w-full flex items-center justify-center py-12">
        <div className="text-gray-500">{t("Yuklanmoqda...")}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="lg:col-span-5 w-full flex items-center justify-center py-12">
        <div className="text-gray-600">{t("Ma'lumotlar topilmadi")}</div>
      </div>
    );
  }

  return (
    <div className="lg:col-span-5 w-full">
      {/* Tab Navigation */}
      <div className="flex items-center justify-between w-full mb-4">
        <div className="flex items-center gap-3 md:gap-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("active")}
            className={`text-sm md:text-base pb-2 whitespace-nowrap ${activeTab === "active"
              ? "text-main border-b-2 border-b-main"
              : "text-[#667085]"
              }`}>
            {t("Guruhlar")}
          </button>
          <button
            onClick={() => setActiveTab("coin")}
            className={`text-sm md:text-base pb-2 whitespace-nowrap ${activeTab === "coin"
              ? "text-main border-b-2 border-b-main"
              : "text-[#667085]"
              }`}>
            {t("Coinlar tarixi")}
          </button>
          <button
            onClick={() => setActiveTab("archive")}
            className={`text-sm md:text-base pb-2 whitespace-nowrap ${activeTab === "archive"
              ? "text-main border-b-2 border-b-main"
              : "text-[#667085]"
              }`}>
            {t("Guruh Arxivi")}
          </button>
        </div>

        {/* Refresh button - faqat archive tabda */}
        {activeTab === "archive" && hasLoadedArchive && (
          <button
            onClick={() => refetchArchived()}
            disabled={archivedLoading}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors">
            <RefreshCw size={16} className={archivedLoading ? "animate-spin" : ""} />
          </button>
        )}
      </div>

      {/* Active Groups */}
      {activeTab === "active" && student?.groups?.map((studentGroup, index) => {
        const formattedDays = formatDays(studentGroup.days);
        const dateRange = formatDateRange(
          studentGroup.startDate,
          studentGroup.endDate
        );

        return (
          <div
            key={studentGroup.id}
            className="w-full bg-white rounded-xl p-4 md:p-6 shadow-sm relative mb-3 md:mb-4">
            {/* Group Link - Mobile: Below, Desktop: Top Right */}

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value={`item-${studentGroup.id}`}>
                <AccordionTrigger className="no-underline hover:no-underline [&[data-state=open]>div]:mb-4">
                  <div className="w-full pr-8 md:pr-0">
                    {/* Group Header */}
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
                      <h2 className="text-base md:text-lg font-semibold">
                        {studentGroup.name}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full border text-xs font-medium border-[#E9D7FE] bg-[#F9F5FF] text-purple-700">
                          {studentGroup.course.name}
                        </span>
                        <div className="border-2 border-[#D0D5DD] text-xs px-2 py-0.5 rounded-md">
                          {dateRange}
                        </div>
                      </div>
                    </div>

                    {/* Schedule Info */}
                    <span className="block mt-2 md:mt-3 text-main font-semibold text-xs md:text-sm">
                      {formattedDays} • {studentGroup.course.durationMinut}{" "}
                      {t("daqiqa")}
                    </span>
                  </div>
                </AccordionTrigger>

                <AccordionContent className="mt-4">
                  <StudentProfileRightHistory
                    groupId={studentGroup?.id}
                    studentId={studentId}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        );
      })}

      {/* Coin History */}
      {activeTab === "coin" && (
        <div className="w-full bg-white rounded-xl p-4 md:p-6 shadow-sm mb-4">
          <StudentDetailLeftContentCoin />
        </div>
      )}

      {/* Archived Groups */}
      {activeTab === "archive" && (
        <>
          {archivedLoading ? (
            <div className="text-center py-8 text-gray-500">{t("Yuklanmoqda...")}</div>
          ) : archivedData?.data?.length > 0 ? (
            archivedData.data.map((student, index) => {
              // Student obyektidan groups arrayini olish
              const archivedGroups = student.groups || [];

              return archivedGroups.map((group) => (
                <div
                  key={group.id}
                  className="w-full bg-white rounded-xl p-4 md:p-6 shadow-sm relative mb-3 md:mb-4">
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value={`archived-item-${group.id}`}>
                      <AccordionTrigger className="no-underline hover:no-underline [&[data-state=open]>div]:mb-4">
                        <div className="w-full pr-8 md:pr-0">
                          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
                            <h2 className="text-base md:text-lg font-semibold">
                              {t("Guruh")} #{group.groupId}
                            </h2>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center px-2 py-1 rounded-full border text-xs font-medium border-gray-300 bg-gray-100 text-gray-700">
                                {student.fullname}
                              </span>
                              <div className="border-2 border-[#D0D5DD] text-xs px-2 py-0.5 rounded-md">
                                {new Date(group.createdAt).toLocaleDateString()}
                              </div>
                              <span className="text-xs text-red-600 font-medium">{t("Arxivlangan")}</span>
                            </div>
                          </div>
                          <span className="block mt-2 md:mt-3 text-gray-600 font-semibold text-xs md:text-sm">
                            {t("Status")}: {group.status}
                          </span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="mt-4">
                        <StudentProfileRightHistory
                          groupId={group.groupId}
                          studentId={studentId}
                        />
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              ));
            })
          ) : (
            <div className="text-center py-8 text-gray-500">
              {t("Arxivlangan guruhlar yo'q")}
            </div>
          )}
        </>
      )}
    </div>
  );
}