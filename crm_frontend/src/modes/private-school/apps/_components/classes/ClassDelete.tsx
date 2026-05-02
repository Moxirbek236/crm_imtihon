import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useDeleteGroupMutation } from "@/features/group/groupApi";
import { toast } from "sonner";

export default function ClassDelete({
  open,
  onClose,
  classId,
  className,
}: {
  open: boolean;
  onClose: () => void;
  classId: number;
  className: string;
}) {
  const [deleteGroup, { isLoading }] = useDeleteGroupMutation();

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation(); // ⛔ dropdownni yopishdan to‘xtatadi

    try {
      await deleteGroup(classId).unwrap();
      toast.success("Guruh muvaffaqiyatli o‘chirildi ✅");
      onClose();
      window.location.href = "/groups";
    } catch (err) {
      console.error("Delete group error:", err);
      toast.error("Xatolik yuz berdi");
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
                Guruhni o‘chirish
              </h2>
              <p className="text-sm text-gray-500">
                Bu guruhni o‘chirishni istaysizmi?{" "}
                <span className="font-medium text-black underline">
                  {className}
                </span>{" "}
                Ishonchingiz komilmi? U arxivga tushadi.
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
            Bekor qilish
          </Button>

          <Button
            onClick={handleDelete}
            disabled={isLoading}
            className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow"
          >
            {isLoading ? "O‘chirilmoqda..." : "O‘chirish"}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
