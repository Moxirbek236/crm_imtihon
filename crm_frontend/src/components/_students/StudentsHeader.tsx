// StudentHeader.tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RiSearch2Line } from "react-icons/ri";
import { Download, Plus } from "lucide-react";
import StudentCreate from "./StudentCreate";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { toast } from "sonner";
import FilterBranch from "../_teachers/FilterBranch";
import StudentCreateSchl from "@/modes/private-school/apps/_components/students/StudentCreateSchl";
import StudentExcelUploadDrawerCenter from "./StudentExelUploadCenter";
import StudentFilters from "./StudentFilters";
import { useState } from "react";
import { set } from "zod";
import StudentExcelUploadPrivate from "@/modes/private-school/apps/_components/students/StudentExcelUploadPrivate";
import { useTranslation } from "react-i18next";

export default function StudentHeader({
  onTabChange,
  activeTab,
  onFilterChange,
  sort,
  onSortChange,
}: {
  onTabChange: (tab: string) => void;
  activeTab: string;
  onFilterChange?: (filters: {
    phone?: string;
    birthdate?: string;
    groupId?: number;
    search?: string;
  }) => void;
  sort?: { fullnameSort: string; classNumberSort: string; coinSort: string };
  onSortChange?: (sort: {
    fullnameSort: string;
    classNumberSort: string;
    coinSort: string;
  }) => void;
}) {
  const { t } = useTranslation();
  const user = useSelector((state: any) => state.user.profile);
  const [open, setOpen] = useState<boolean>(false);
  // const [exportStudents, { isLoading }] = useExportStudentsMutation();

  const isLoading = false;

  const handleExport = async () => {
    try {
      // const blob = await exportStudents({ }).unwrap();

      // const url = window.URL.createObjectURL(blob);
      // const link = document.createElement("a");
      // link.href = url;
      // link.setAttribute("download", `students.xlsx`);
      // document.body.appendChild(link);
      // link.click();
      // link.remove();
      // window.URL.revokeObjectURL(url);

      toast.success("Excel fayl yuklab olindi! ✅");
    } catch (error: any) {
      toast.error(error?.data?.message || "Yuklab olishda xatolik!");
    }
  };

  return (
    <div>
      {/* TITLE */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h1 className="font-semibold text-[24px] md:text-[30px] text-[var(--colors-text-text-primary-900)]">
          {t("STUDENTHEADERTITLE")}
        </h1>

        <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full md:w-auto">
          {false && (
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isLoading}
              className="flex items-center gap-2 border-gray-300 text-gray-700 rounded-[10px] px-[14px] h-[40px]"
            >
              <Download size={16} />
              {isLoading ? t("Exporting") : t("Export")}
            </Button>
          )}

          {user.status === "PRIVATE" ? (
            <div className="flex items-center gap-3">
              <StudentCreateSchl />
              <StudentExcelUploadPrivate />
            </div>
          ) : (
            <>
              <Button
                onClick={() => setOpen(true)}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg"
              >
                <Plus size={16} />
                {t("StudentHeaderTalabaQo'shish")}
              </Button>
              <StudentCreate open={open} setOpen={setOpen} />
              <StudentExcelUploadDrawerCenter />
            </>
          )}
        </div>
      </div>

      {/* FILTERS + TABS + SEARCH */}
      <div className="flex items-center justify-between mt-4 md:mt-5 gap-3">
        {/* TABS */}
        <div className="flex-shrink-0">
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-md p-1 shadow-xs">
            {[
              { value: "active", label: t("StudentHeaderActive") },
              { value: "archive", label: t("StudentHeaderArchive") },
              { value: "history", label: t("StudentHeaderHistory") },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => onTabChange(tab.value)}
                className={`px-5 py-1 text-sm font-medium rounded-md transition-all duration-150 ${
                  activeTab === tab.value
                    ? "bg-gray-100 text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Only show filters for active tab */}
        {activeTab === "active" && onFilterChange && (
          <div className="overflow-x-auto flex-shrink-0 max-w-full">
            <StudentFilters
              onFilterChange={onFilterChange || (() => {})}
              sort={sort}
              onSortChange={onSortChange}
            />
          </div>
        )}
      </div>
    </div>
  );
}
