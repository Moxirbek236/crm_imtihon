import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function TeacherAppHeader() {
  const { role, branchId, user } = useAuth();
  const { t } = useTranslation();
  return (
    <div>
      {/* Greeting */}
      <div className="mt-4  p-2">
        <h1 className="md:text-[30px] text-[24px] font-semibold ">
          {t("CenterTeacher_Dashboard_Xush kelibsiz_ustoz", { name: user?.name })}
        </h1>
        <p className="text-[#475467] text-[16px]">
          {/* Bu erda siz asosli echimlar uchun asosiy ko'rsatkichlar va
          ma'lumotlarni topasiz. Strategiyalaringizni optimallashtirishni
          boshlang! */}
          {t("CenterTeacher_Dashboard_Teacher_subtitle")}
        </p>
      </div>
    </div>
  );
}
