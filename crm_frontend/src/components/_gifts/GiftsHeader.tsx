import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import GiftCreate from "./GiftCreate";
import { useAuth } from "@/contexts/AuthContext";
import { deniedRoles } from "@/lib/constants";
import { useTranslation } from "react-i18next";

export default function GiftsHeader() {
  const { user } = useAuth();
  let role = user?.role;
  const { t } = useTranslation();

  // true = yashirish kerak
  const isDenied = role ? deniedRoles.includes(role) : false;
  return (
    <div className="">
      <div className="flex items-center justify-between">
        <h1
          className="
          font-semibold 
          md:text-[30px] text-[24px]
          leading-[127%] 
          text-[var(--colors-text-text-primary-900)] 
          ">
          {t("CenterTeacher_Dashboard_Sovg'alar")}
        </h1>
        <div className="flex items-center gap-3">
          {/* {!isDenied && (
            <Button
              variant="outline"
              className="flex items-center gap-2 border-gray-300 text-gray-700 rounded-[10px] px-[14px] py-[10px] w-[99px] h-[40px] bg-[var(--component-colors-components-buttons-secondary-button-secondary-bg)]">
              <Download size={16} />
              Export
            </Button>
          )} */}
          {!isDenied && <GiftCreate />}
        </div>
      </div>
      <p
        className="
        max-w-[800px]
        font-[var(--font-family)]  
        mt-[5px]
        text-[16px] 
        leading-[150%] 
        text-[#475467] 
        "></p>
    </div>
  );
}
