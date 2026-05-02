import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RiSearch2Line } from "react-icons/ri";
import { Download } from "lucide-react";
import FilterBranch from "./FilterBranch";
import TeacherCreate from "./TeacherCreate";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { toast } from "sonner";
import { useExportTeachersMutation } from "@/features/teacher/teacherApi";
import TeacherCreateSchl from "@/modes/private-school/apps/_components/teachers/TeacherCreateSchl";
import TeacherExelUploadDrawerCenter from "./TeacherExelUploadDrawerCenter";
import { t } from "i18next";

export default function TeacherHeader({
  onTabChange,
  activeTab,
  onFilterChange,
}: {
  onTabChange: (tab: string) => void;
  activeTab: string;
  onFilterChange?: (filters: { search?: string }) => void;
}) {
  const user = useSelector((state: any) => state.user.profile);
  const [search, setSearch] = useState("");

  const [exportTeachers, { isLoading }] = useExportTeachersMutation();

  // Apply search filter with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFilterChange) {
        onFilterChange({ search: search.trim() });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search, onFilterChange]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const handleExport = async () => {
    try {
      // API chaqiruvi
      const blob = await exportTeachers({ }).unwrap();

      // Faylni yuklab olish
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `teachers.xlsx`);
      document.body.appendChild(link);
      link.click();

      // Tozalash
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Excel fayl yuklab olindi! ✅");
    } catch (error: any) {
      console.error("❌ Export error:", error);
      toast.error(error?.data?.message || "Yuklab olishda xatolik yuz berdi!");
    }
  };

  return (
    <div className="">
      {/* HEADER TITLE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-semibold text-xl sm:text-[30px] leading-[127%] text-[var(--colors-text-text-primary-900)]">
          {t("TeacherHeaderO'qituvchilar")}
        </h1>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={isLoading}
            className="flex items-center gap-1.5 border-gray-300 text-gray-700 rounded-[10px] px-2.5 sm:px-[14px] py-2 sm:py-[10px] h-9 sm:h-[40px] text-xs sm:text-sm"
          >
            <Download size={14} className="sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">
              {isLoading ? "Yuklanmoqda..." : "Export"}
            </span>
            <span className="sm:hidden">{isLoading ? "..." : "Export"}</span>
          </Button>
          {user?.status === "PRIVATE" ? (
            <TeacherCreateSchl />
          ) : (
            <TeacherCreate />
          )}
          <TeacherExelUploadDrawerCenter />
        </div>
      </div>

      {/* TABS & SEARCH */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 sm:mt-5">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <Tabs value={activeTab} onValueChange={onTabChange} className="">
            <TabsList className="bg-[#F9FAFB] border border-gray-200 p-1 h-9 sm:h-11 rounded-lg">
              <TabsTrigger
                value="active"
                className="rounded-md px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-main data-[state=active]:shadow-sm transition-all"
              >
                {t("TeacherHeaderFaol")}
              </TabsTrigger>
              <TabsTrigger
                value="archive"
                className="rounded-md px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-main data-[state=active]:shadow-sm transition-all"
              >
                {t("TeacherHeaderArxiv")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* SEARCH */}
        <div className="relative w-full sm:w-[280px]">
          <RiSearch2Line className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500" />
          <Input
            placeholder="Qidirish..."
            value={search}
            onChange={handleSearchChange}
            className="pl-9 text-sm rounded-lg border-gray-300 bg-white shadow-sm placeholder:text-gray-400"
          />
        </div>
      </div>
    </div>
  );
}
