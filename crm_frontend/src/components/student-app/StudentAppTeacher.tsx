import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface StudentAppHeaderProps {
  hideGreeting?: boolean;
}

export default function StudentAppHeader({ hideGreeting = false }: StudentAppHeaderProps) {
  const { user } = useAuth();
  const { t } = useTranslation();

  if (hideGreeting) return null;

  return (
    <div>
      {/* Greeting */}
      <div className="mt-4 p-2">
        <h1 className="md:text-[30px] text-[24px] font-semibold ">
          {t("SchoolTeacher_Dashboard_Salom")}, {user?.name}!
        </h1>
        <p className="text-[#475467] text-[16px]">
          {t("SchoolTeacher_Dashboard_EduCoin platformasiga xush kelibsiz!")}
        </p>
      </div>
    </div>
  );
}
