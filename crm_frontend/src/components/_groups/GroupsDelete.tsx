import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useUpdateGroupStatusMutation } from "@/features/group/groupApi";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function GroupsDelete({
  open,
  onClose,
  groupId,
  groupName,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  groupId: number;
  groupName: string;
  onSuccess?: () => void;
}) {
  const [updateGroupStatus, { isLoading }] = useUpdateGroupStatusMutation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation(); // ⛔ dropdownni yopishdan to‘xtatadi

    try {
      await updateGroupStatus({ id: groupId, status: "INACTIVE" }).unwrap();
      toast.success(t("Guruh muvaffaqiyatli arxivlandi ✅"));
      onClose();
      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/groups");
      }
    } catch (err) {
      console.error("Archive group error:", err);
      toast.error(t("Xatolik yuz berdi"));
    }
  };

  const handleClose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onClose();
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && onClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 !z-[9999] flex items-center justify-center"
      onClick={handleClose}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-[#0C111D]/40 backdrop-blur-sm" />

      {/* Modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-xl shadow-lg max-w-[420px] w-full h-[260px] p-6 transform transition-all duration-300"
      >
        <img
          className="absolute top-[5px] left-[5px] w-[200px]"
          src={DeleteLogo}
          alt="Delete Logo"
        />

        <div className="flex justify-between items-start mb-4">
          <div className="gap-3">
            <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
              <Trash2 size={24} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-lg text-black mb-[5px] font-semibold">
                {t("Guruhni arxivlash")}
              </h2>
              <p className="text-sm text-gray-500">
                {t("Bu guruhni o‘chirishni istaysizmi?")}{" "}
                <span className="font-medium text-black underline">
                  {groupName}
                </span>{" "}
                {t("Ishonchingiz komilmi? U arxivga tushadi.")}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex justify-between gap-3 mt-6">
          <Button
            onClick={handleClose}
            variant="outline"
            className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50"
          >
            {t("Bekor qilish")}
          </Button>

          <Button
            onClick={handleDelete}
            disabled={isLoading}
            className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow"
          >
            {isLoading ? t("Arxivlanmoqda...") : t("Arxivlash")}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
