import { Button } from "@/components/ui/button";
import { Archive, Download } from "lucide-react";
import GroupFilter from "@/components/_groups/GroupFilter";
import GroupsCreate from "@/components/_groups/GroupsCreate";
import ClassCreate from "./ClassCreate";
import { deniedRoles } from "@/lib/constants";
import { useExportClassesMutation } from "@/features/classes/classApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function ClassHeader() {
  const role = localStorage.getItem("role");
  // true = yashirish kerak
  const isDenied = role ? deniedRoles.includes(role) : false;
  const { branchId } = useAuth();

  const [exportClasses, { isLoading }] = useExportClassesMutation();

  const handleExport = async () => {
    if (!branchId) {
      toast.error("Filial tanlanmagan!");
      return;
    }

    try {
      // API chaqiruvi
      const blob = await exportClasses({ branchId }).unwrap();

      // Faylni yuklab olish
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `sinflar-${branchId}.xlsx`);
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
    <div className="py-2">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1
          className="
            font-semibold 
            text-[24px]
            sm:text-[30px] 
            leading-tight
            text-[var(--colors-text-text-primary-900)] 
          "
        >
          Sinflar
        </h1>

        {/* ❗ Faqat ruxsat berilganlarga ko'rsat */}
        {!isDenied && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isLoading}
              className="flex items-center gap-2 border-gray-300 text-gray-700 rounded-[10px] px-3 sm:px-[14px] py-2 h-[40px] bg-[var(--component-colors-components-buttons-secondary-button-secondary-bg)] text-xs sm:text-sm"
            >
              <Download size={16} />
              <span className="hidden sm:inline">
                {isLoading ? "Yuklanmoqda..." : "Export"}
              </span>
              <span className="sm:hidden">{isLoading ? "..." : "Export"}</span>
            </Button>

            <ClassCreate />
          </div>
        )}
      </div>

      <p
        className="
        max-w-[800px]
        font-normal 
        mt-[5px]
        text-[16px] 
        leading-[150%] 
        text-[#475467] 
        "
      ></p>
    </div>
  );
}
