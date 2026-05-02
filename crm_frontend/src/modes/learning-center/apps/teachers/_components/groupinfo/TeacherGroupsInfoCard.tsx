import { BsFillPauseFill } from "react-icons/bs";
import { PiHandCoinsDuotone } from "react-icons/pi";
import { RiUserUnfollowLine } from "react-icons/ri";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Setting from "@/components/svg/Setting";
import { BASE_URL_FILE } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDate } from "@/lib/helpers/ui";
import { EyeIcon, Pencil } from "lucide-react";
import { FaSnowflake, FaFire } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import Eye from "@/components/svg/Eye";
import { useTranslation } from "react-i18next";

interface Course {
  name: string;
  price?: number;
  days?: number[];
  duration?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
}

interface Person {
  id: number;
  fullname: string;
  phone: string;
  photo: string;
  status?: string;
  hasDebt?: boolean;
}

interface GroupData {
  id: number;
  name: string;
  course?: Course;
  teachers?: Person[];
  students?: Person[];
}

export default function TeacherGroupsInfoCard({
  groupData,
  refetch,
}: {
  groupData: GroupData;
  refetch: () => void;
}) {
  const { t } = useTranslation();
  const { course, teachers = [], students: rawStudents = [] } = groupData;

  const getStatusPriority = (status?: string) => {
    const s = status?.toUpperCase();
    switch (s) {
      case "ACTIVE": return 1;
      case "FREEZ":
      case "FROZEN": return 2;
      case "PROBATION": return 3;
      case "INACTIVE": return 4;
      case "LEFT":
      case "DELETE": return 5;
      default: return 99;
    }
  };

  const sortedStudents = useMemo(() => {
    return [...rawStudents].sort((a: any, b: any) => {
      const priorityA = getStatusPriority(a.status);
      const priorityB = getStatusPriority(b.status);
      if (priorityA === priorityB) return (a.fullname || "").localeCompare(b.fullname || "");
      return priorityA - priorityB;
    });
  }, [rawStudents]);

  // Faol: DELETE/LEFT emas, studentStatus INACTIVE emas, status INACTIVE emas
  const activeStudents = useMemo(() =>
    sortedStudents.filter((s: any) => {
      const st = s.status?.toUpperCase();
      const ss = s.studentStatus?.toUpperCase();
      // studentStatus=INACTIVE bo'lsa umuman ko'rinmasin
      if (ss === "INACTIVE") return false;
      // DELETE / LEFT ko'rinmasin
      if (st === "DELETE" || st === "LEFT") return false;
      // status=INACTIVE bo'lsa faqat Accordionda
      if (st === "INACTIVE") return false;
      return true;
    }), [sortedStudents]);

  // Nofaol: faqat status=INACTIVE, lekin studentStatus INACTIVE emas
  const inactiveStudents = useMemo(() =>
    sortedStudents.filter((s: any) => {
      const st = s.status?.toUpperCase();
      const ss = s.studentStatus?.toUpperCase();
      // studentStatus=INACTIVE bo'lsa umuman ko'rinmasin
      if (ss === "INACTIVE") return false;
      return st === "INACTIVE";
    }), [sortedStudents]);

  // Kunlarni tarjima qilish
  const dayLabels: Record<number, string> = {
    1: t("CenterTeacher_Dashboard_Dushanba"),
    2: t("CenterTeacher_Dashboard_Seshanba"),
    3: t("CenterTeacher_Dashboard_Chorshanba"),
    4: t("CenterTeacher_Dashboard_Payshanba"),
    5: t("CenterTeacher_Dashboard_Juma"),
    6: t("CenterTeacher_Dashboard_Shanba"),
    7: t("CenterTeacher_Dashboard_Yakshanba"),
  };

  const formattedDays =
    course?.days?.map((d) => dayLabels[d]).join(", ") || "-";
  const formattedStartDate = course?.startDate
    ? formatDate(course.startDate)
    : "-";
  const formattedEndDate = course?.endDate ? formatDate(course.endDate) : "-";
  const formattedStartTime = course?.startTime
    ? course.startTime.split("T")[1]?.substring(0, 5) ?? "-"
    : "-";

  // Status render qilish funksiyasi
  const renderStatus = (status?: string) => {
    const s = status?.toUpperCase();
    switch (s) {
      case "ACTIVE":
        return (
          <span className="flex items-center px-2 py-[2px] rounded-[4px] border text-xs font-medium border-green-500 text-green-600 bg-green-50">
            {t("CenterTeacher_Dashboard_Faol")}
          </span>
        );
      case "FROZEN":
      case "FREEZ":
        return (
          <span className="flex items-center px-2 py-[2px] rounded-full border text-xs font-medium border-blue-500 text-blue-600 bg-blue-50">
            {t("CenterTeacher_Dashboard_Muzlatilgan")}
          </span>
        );
      case "PROBATION":
        return (
          <span className="flex items-center px-2 py-[2px] rounded-[4px] border text-[11px] font-medium border-[#E9D7FE] text-[#6941C6] bg-[#F9F5FF] ">
            Sinov muddati
          </span>
        );
      case "INACTIVE":
        return (
          <span className="flex items-center px-2 py-[2px] rounded-[4px] border text-xs font-medium border-yellow-500 text-yellow-600 bg-yellow-50">
            {t("CenterTeacher_Dashboard_Nofaol")}
          </span>
        );
      case "LEFT":
      case "DELETE":
        return (
          <span className="flex items-center px-2 py-[2px] rounded-full border text-xs font-medium border-red-500 text-red-600 bg-red-50">
            {t("CenterTeacher_Dashboard_O'chirilgan")}
          </span>
        );
      default:
        return (
          <span className="flex items-center px-2 py-[2px] rounded-[4px] border text-xs font-medium border-gray-300 text-gray-500 bg-gray-50">
            {status || t("CenterTeacher_Dashboard_Noma'lum")}
          </span>
        );
    }
  };

  return (
    <>
      <Card className=" rounded-[12px] md:p-[24px] p-4 flex flex-col gap-[10px]">
        {/* Kurs haqida ma'lumot */}
        <div className="bg-[#F9FAFB] rounded-[10px] px-[20px]">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="course-info">
              <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline">
                {t("CenterTeacher_Dashboard_Ma'lumotlar")}
              </AccordionTrigger>
              <AccordionContent className="text-[14px] text-gray-600">
                <div className="w-full h-[1px] bg-[#EAECF0] mb-2"></div>
                <InfoRow label={t("CenterTeacher_Dashboard_Kurs nomi")} value={course?.name || "-"} badge />
                <InfoRow
                  label={t("CenterTeacher_Dashboard_Kurs to'lovi")}
                  value={
                    course?.price
                      ? `${course.price.toLocaleString()} ${t("CenterTeacher_Dashboard_so'm")}`
                      : "-"
                  }
                />
                <InfoRow label={t("CenterTeacher_Dashboard_O'qish kunlari")} value={formattedDays} />
                <InfoRow
                  label={t("CenterTeacher_Dashboard_O'qish vaqti")}
                  value={`90 ${t("CenterTeacher_Dashboard_daqiqa")} / ${formattedStartTime}`}
                />
                <InfoRow
                  label={t("CenterTeacher_Dashboard_O'qish davomiyligi")}
                  value={`${formattedStartDate} - ${formattedEndDate}`}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* O'qituvchilar */}
        {/* <div className="bg-[#F9FAFB] rounded-[10px] px-[20px]">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="teachers">
              <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline">
                O'qituvchilar
              </AccordionTrigger>
              <AccordionContent className="text-[14px] text-gray-600">
                <div className="w-full h-[1px] bg-[#EAECF0] mb-2"></div>
                {teachers.length > 0 ? (
                  teachers.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between mt-[10px]"
                    >
                      <div className="flex items-center gap-[10px]">
                        <Avatar>
                          <AvatarImage src={`${BASE_URL_FILE}/${t.photo}`} />
                          <AvatarFallback>
                            {t.fullname.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col gap-[2px]">
                          <span className="text-[14px] text-[#344054]">
                            {t.fullname}
                          </span>
                          <span className="text-[12px] text-[#344054]">
                            +{t.phone}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 mt-2">
                    O'qituvchilar yo'q
                  </p>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div> */}

        {/* Talabalar */}
        <div className="bg-[#F9FAFB] rounded-[10px] px-3 py-2 flex flex-col gap-1">

          {/* Faol talabalar — doim ko'rinadi */}
          <div>
            <div className="flex items-center gap-2 py-1.5">
              <span className="text-[14px] font-medium">{t("CenterTeacher_Dashboard_Talabalar")}</span>
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-green-100 text-green-700">
                {activeStudents.length}
              </span>
            </div>
            <div className="w-full h-[1px] bg-[#EAECF0] mb-1.5" />
            {activeStudents.length > 0 ? (
              activeStudents.map((s: any, index: number) => (
                <div key={s.id} className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="text-[10px] text-gray-400 w-4 flex-shrink-0">{index + 1}</span>
                    <div className="flex items-center justify-center w-2 flex-shrink-0">
                      {s.hasDebt ? (
                        <div className="relative flex h-2.5 w-2.5" title="Qarzi bor">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
                        </div>
                      ) : (
                        <div className="relative flex h-2.5 w-2.5" title="Qarzi yo'q">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                        </div>
                      )}
                    </div>
                    <Avatar className="w-7 h-7">
                      <AvatarImage src={`${BASE_URL_FILE}/${s.photo}`} />
                      <AvatarFallback className="text-[10px]">{s.fullname.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[12px] font-medium text-[#344054] truncate">{s.fullname}</span>
                      <span className="text-[10px] text-[#667085]">+{s.phone}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 ml-2">
                    {renderStatus(s.status)}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">{t("CenterTeacher_Dashboard_Talabalar mavjud emas")}</p>
            )}
          </div>

          {/* Nofaol talabalar — Accordion */}
          {inactiveStudents.length > 0 && (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="inactive-students" className="border-0">
                <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline py-2">
                  <div className="flex items-center gap-2">
                    <span>Nofaol talabalar</span>
                    <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                      {inactiveStudents.length}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="w-full h-[1px] bg-[#EAECF0] mb-2" />
                  {inactiveStudents.map((s: any, index: number) => (
                    <div key={s.id} className="flex items-center justify-between mt-2 opacity-70">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-[10px] text-gray-400 w-4 flex-shrink-0">{index + 1}</span>
                        <Avatar className="w-7 h-7">
                          <AvatarImage src={`${BASE_URL_FILE}/${s.photo}`} />
                          <AvatarFallback className="text-[10px]">{s.fullname.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[12px] font-medium text-[#344054] truncate">{s.fullname}</span>
                          <span className="text-[10px] text-[#667085]">+{s.phone}</span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 ml-2">
                        {renderStatus(s.status)}
                      </div>
                    </div>
                  ))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}

        </div>
      </Card>
    </>
  );
}

// 🔹 Kichik yordamchi komponent (malumot qatorlari uchun)
function InfoRow({
  label,
  value,
  badge = false,
}: {
  label: string;
  value: string;
  badge?: boolean;
}) {
  return (
    <div className="flex items-center justify-between mt-[8px]">
      <span className="text-[12px] text-[#344054]">{label}</span>
      {badge ? (
        <span className="flex items-center px-2 py-[2px] rounded-full border text-xs font-medium border-[#E9D7FE] bg-[#F9F5FF] text-purple-700">
          {value}
        </span>
      ) : (
        <span className="text-[12px] text-[#344054]">{value}</span>
      )}
    </div>
  );
}
