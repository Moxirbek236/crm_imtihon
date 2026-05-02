import { Button } from "@/components/ui/button";
import { Archive, Download } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function GroupHeaderTeacher() {
  const { t } = useTranslation();

  return (
    <div className="">
      <div className="flex items-center justify-between">
        <h1
          className="
            font-semibold 
            md:text-[30px] 
            leading-[127%] 
            text-[24px]
            text-[var(--colors-text-text-primary-900)] 
          ">
          {t("CenterTeacher_Dashboard_Guruhlar")}
        </h1>
      </div>

      <div className="flex items-center justify-between ">
        <Link to="/groups/archive">
          <Button
            variant="ghost"
            className="flex hover: items-center gap-2 text-gray-600 hover:text-gray-900">
            <Archive size={16} />
            {t("CenterTeacher_Dashboard_Arxiv")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
