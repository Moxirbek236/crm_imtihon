// HeaderSearch.tsx
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { PiCalendarBlankLight } from "react-icons/pi";
// import FilterBrach from "../_branches/FilterBrach";
import DashboardFilter from "./DashboardFilter";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function HeaderSearch() {
  const { user } = useAuth();
  const { t } = useTranslation();
  return (
    <div>
      {/* Greeting */}
      <div className="">
        <h1 className="text-[22px] sm:text-[30px] font-semibold leading-tight">
          {t("SchoolTeacher_Dashboard_Salom")}, {user?.name}!
        </h1>
        <p className="text-[#475467] text-[13px] sm:text-[16px] mt-1">
          {/* Bu erda siz asosli echimlar uchun asosiy ko'rsatkichlar va
          ma'lumotlarni topasiz. Strategiyalaringizni optimallashtirishni
          boshlang! */}
          {t("SchoolTeacher_Dashboard_EduCoin platformasiga xush kelibsiz!")}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-6 items-center mt-4">
          <div className="flex items-center gap-[12px]">
            {false && (
              <Button
                variant="outline"
                className="flex items-center gap-2 normal-case">
                <PiCalendarBlankLight size={15} />
                <span> {t("SchoolTeacher_Dashboard_Joriy oy")}</span>
              </Button>
            )}
            {false && <DashboardFilter />}
          </div>
        </div>
      </div>
    </div>
  );
}
