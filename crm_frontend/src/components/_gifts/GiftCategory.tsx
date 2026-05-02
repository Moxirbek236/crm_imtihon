import { useState, useRef, useEffect } from "react";
import { MoreVertical, Pencil, RefreshCw } from "lucide-react";
import CreateCategoryModal from "./CreateCategoryModal";
import CategoryEditModal from "./CategoryEditModal";
import DeleteGiftCategoryModal from "./DeleteGiftCategoryModal";
import { useAuth } from "@/contexts/AuthContext";
import { deniedRoles } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

interface GiftCategoryProps {
  setSelectedCategoryId: (id: number | null) => void;
  categories: any[];
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  refetch: () => void;
}

function CategorySkeleton() {
  return (
    <div className="space-y-2">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex items-center gap-2 px-3 py-2">
          <Skeleton className="h-5 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function GiftCategory({
  setSelectedCategoryId,
  categories,
  isLoading,
  isError,
  isFetching,
  refetch,
}: GiftCategoryProps) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");
  const { role } = useAuth();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = (categoryName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenDropdownId(openDropdownId === categoryName ? null : categoryName);
  };

  const handleEdit = (category: any) => {
    setSelectedCategory(category);
    setEditModalOpen(true);
    setOpenDropdownId(null);
  };

  const isDenied = role ? deniedRoles.includes(role) : false;

  return (
    <div className="w-full lg:w-auto">
      <div className="lg:w-[280px] flex flex-col items-start p-3 rounded-lg bg-white border-r h-auto">
        {/* Header */}
        <div className="w-full flex items-center justify-between mb-2 px-2">
          <span className="text-sm font-medium">{t("Kategoriyalar")}</span>
        </div>

        {/* Barchasi - doimo ko'rsatiladi */}
        <div
          onClick={() => {
            setSelectedCategoryId(null);
            setActiveTab("all");
          }}
          className={`w-full flex items-center justify-between gap-2 h-[44px] px-3 py-2 rounded-[6px] transition cursor-pointer ${activeTab === "all"
            ? "bg-[#F9F5FF] text-purple-600"
            : "text-gray-700 hover:bg-gray-50"
            }`}
        >
          <button className="flex-1 flex items-center gap-2">
            <span className="text-sm font-medium">{t("Barchasi")}</span>
          </button>
        </div>

        {/* Content area */}
        {isLoading ? (
          <CategorySkeleton />
        ) : isError ? (
          <div className="py-4 px-3">
            <div className="text-center">
              <p className="text-sm text-blue-600 mb-2">
                ℹ️ {t("Kategoriyalar mavjud emas")}
              </p>

              <div className="flex justify-center">
                {!isDenied && role !== "SCHOOL_STUDENT" && (
                  <CreateCategoryModal onSuccess={() => refetch()} />
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Kategoriyalar */}
            {categories.map((category) => (
              <div
                key={category.id}
                onClick={() => {
                  setSelectedCategoryId(category.id);
                  setActiveTab(category.name_uz);
                }}
                className={`w-full flex items-center justify-between gap-2 h-[44px] px-3 py-2 rounded-[6px] transition cursor-pointer ${activeTab === category.name_uz
                  ? "bg-[#F9F5FF] text-purple-600"
                  : "text-gray-700 hover:bg-gray-50"
                  }`}
              >
                <button className="flex-1 flex items-center gap-2">
                  <span className="text-sm font-medium">
                    {category[`name_${i18n.language}`] || category.name_uz}
                  </span>
                </button>

                {!isDenied && role !== "SCHOOL_STUDENT" && (
                  <div
                    className="relative flex-shrink-0"
                    ref={
                      openDropdownId === category.name_uz ? dropdownRef : null
                    }
                  >
                    <button
                      onClick={(e) => toggleDropdown(category.name_uz, e)}
                      className="p-1 hover:bg-gray-100 rounded transition"
                    >
                      <MoreVertical className="w-5 h-5 text-gray-600" />
                    </button>

                    {openDropdownId === category.name_uz && (
                      <div className="absolute right-0 top-full mt-1 w-[220px] rounded-lg border border-gray-200 bg-white shadow-lg p-2 z-50">
                        <div
                          className="w-full cursor-pointer hover:bg-gray-50 rounded-md flex items-center gap-3 px-3 py-2"
                          onClick={() => handleEdit(category)}
                        >
                          <Pencil className="w-5 h-5 text-gray-600" />
                          <span className="text-sm font-medium text-gray-600">
                            {t("Tahrirlash")}
                          </span>
                        </div>

                        <DeleteGiftCategoryModal
                          id={category.id}
                          categoryName={category.name_uz}
                          onSuccess={() => {
                            refetch();
                            setOpenDropdownId(null);
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Kategoriya yaratish tugmasi - SCHOOL_STUDENT uchun yashirish */}
            {!isDenied && role !== "SCHOOL_STUDENT" && (
              <div className="relative ml-6 mt-3">
                <CreateCategoryModal onSuccess={() => refetch()} />
              </div>
            )}
          </>
        )}
      </div>

      <CategoryEditModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        category={selectedCategory}
      />
    </div>
  );
}
