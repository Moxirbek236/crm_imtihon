import { useGetTeacherByIdQuery } from "@/features/teacher/teacherApi";
import { Calendar } from "lucide-react";
import Phone from "../svg/Phone";
import { formatDate } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BiMessage } from "react-icons/bi";

export default function TeacherProfileLeftContentInfo() {
  const { t } = useTranslation();
  const { branchId } = useAuth();
  const { teacherId } = useParams();

  const { data: teacher, isLoading, isError } = useGetTeacherByIdQuery({
    id: Number(teacherId),
    branchId: Number(branchId),
  }, {
    skip: !teacherId
  });

  if (isLoading) return <p className="text-gray-500 text-sm">{t("Yuklanmoqda...")}</p>;
  if (isError || !teacher) return <p className="text-red-500 text-sm">{t("Xatolik yuz berdi")}</p>;

  return (
    <div className="flex items-center w-full flex-col gap-[20px]">
      <InfoCard title={t("Ustoz")}>
        <InfoRow
          icon={<Calendar size={12} color="#98A2B3" />}
          text={formatDate(teacher.birthday)}
          
        />
        <InfoRow 
          icon={<Phone color="#98A2B3" />} 
          text={teacher.phone} 
        />
        {teacher.email && (
          <InfoRow 
            icon={<BiMessage size={12} color="#98A2B3" />} 
            text={teacher.email} 
          />
        )}
      </InfoCard>
    </div>
  );
}

// --- Har bir info kartasi uchun ---
function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#F9FAFB] p-[20px] w-full rounded-[10px] border border-[#EAECF0]">
      <h2 className="text-[14px] font-medium capitalize text-gray-900">{title}</h2>
      <div className="w-full h-[1px] bg-[#EAECF0] my-[12px]" />
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}

// --- Har bir info qatori uchun ---
function InfoRow({ 
  icon, 
  text, 
  label 
}: { 
  icon: React.ReactNode; 
  text?: string;
  label?: string;
}) {
  if (!text) return null;
  return (
    <div className="w-full flex items-start gap-3 text-[14px]">
      <div className="mt-1 shrink-0">
        {icon}
      </div>
      <div className="flex flex-col">
        {label && <span className="text-[11px] text-gray-400 uppercase tracking-wider">{label}</span>}
        <span className="text-[#475467] font-medium">{text}</span>
      </div>
    </div>
  );
}
