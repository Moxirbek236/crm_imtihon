import { useGetStudentByIdQuery } from "@/features/student/studentApi";
import { Calendar, Mail, User, MapPin } from "lucide-react";
import Phone from "../svg/Phone";
import { BiMessage } from "react-icons/bi";
import { RiPassportFill } from "react-icons/ri";
import { formatDate } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";


export default function StudentProfileLeftContentInfoStudentApp() {
  const { t } = useTranslation();
  const { userId, branchId } = useAuth();

  let studentId = userId;
  const { data, isLoading, isError } = useGetStudentByIdQuery(
    {
      id: +studentId,
      branchId,
    },
    { skip: !branchId }
  );

  if (isLoading) return <p>{t("Yuklanmoqda...")}</p>;
  if (isError || !data?.data) return <p>{t("Xatolik yuz berdi")}</p>;


  const student = data.data;
  let otherDetails: any = {};
  
  try {
    if (typeof student?.otherDetails === "string") {
      otherDetails = JSON.parse(student.otherDetails);
    } else if (typeof student?.otherDetails === "object" && student?.otherDetails !== null) {
      otherDetails = student.otherDetails;
    }
  } catch (e) {
    console.warn("otherDetails parse error:", e);
    otherDetails = {};
  }
  const vasiyList = Array.isArray(otherDetails?.Vasiy)
    ? otherDetails?.Vasiy
    : [];

  return (
    <div className="flex items-center w-full flex-col gap-[20px]">
      <InfoCard title={t("Talaba")}>

        <InfoRow
          icon={<Calendar size={12} color="#98A2B3" />}
          text={formatDate(student?.birthdate)}
        />
        <InfoRow icon={<Phone color="#98A2B3" />} text={student?.phone} />
        <InfoRow icon={<BiMessage color="#98A2B3" />} text={student?.email} />
        {otherDetails?.Telegram && (
          <InfoRow
            icon={<Mail size={12} color="#98A2B3" />}
            text={otherDetails?.Telegram}
          />
        )}
        {otherDetails?.instagram && (
          <InfoRow
            icon={<Mail size={12} color="#98A2B3" />}
            text={otherDetails?.instagram}
          />
        )}
        {otherDetails?.passport && (
          <InfoRow
            icon={<RiPassportFill size={12} color="#98A2B3" />}
            text={otherDetails?.passport}
          />
        )}
        {otherDetails?.location && (
          <InfoRow
            icon={<MapPin size={12} color="#98A2B3" />}
            text={otherDetails?.location}
          />
        )}
      </InfoCard>

      {/* ================== VASIYLAR BLOKI ================== */}
      {vasiyList.length > 0 &&
        vasiyList.map((vasiy: any, index: number) => (
          <InfoCard
            key={index}
            title={vasiy.type ? vasiy.type.toUpperCase() : t("Vasiy")}>

            <InfoRow
              icon={<User size={12} color="#98A2B3" />}
              text={vasiy.name}
            />
            <InfoRow icon={<Phone color="#98A2B3" />} text={vasiy.phone} />
            {vasiy.email && (
              <InfoRow
                icon={<BiMessage color="#98A2B3" />}
                text={vasiy.email}
              />
            )}
            {vasiy.passport && (
              <InfoRow
                icon={<RiPassportFill size={12} color="#98A2B3" />}
                text={vasiy.passport}
              />
            )}
            {vasiy.location && (
              <InfoRow
                icon={<MapPin size={12} color="#98A2B3" />}
                text={vasiy.location}
              />
            )}
          </InfoCard>
        ))}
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
    <div className="bg-[#F9FAFB] p-[20px] w-full rounded-[10px]">
      <h2 className="text-[14px] font-medium capitalize">{title}</h2>
      <div className="w-full h-[1px] bg-[#EAECF0] my-[12px]" />
      {children}
    </div>
  );
}

// --- Har bir info qatori uchun ---
function InfoRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  if (!text) return null;
  return (
    <div className="w-full flex items-center gap-[6px] text-[14px] text-[#475467] mb-[12px]">
      {icon}
      <span className="text-[#475467]">{text}</span>
    </div>
  );
}
