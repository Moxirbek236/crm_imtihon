import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { toast } from "sonner";
import {
  useUnArchiveClassMutation,
  useDeleteClassMutation,
} from "@/features/classes/classApi";

export default function ClassDeleteModal({
  open,
  onClose,
  classId,
  className,
  type,
}: {
  open: boolean;
  onClose: () => void;
  classId: number | undefined;
  className: string | undefined;
  type: string;
}) {
  const [unArchiveClass, { isLoading: isArchiving }] =
    useUnArchiveClassMutation();
  const [deleteClass, { isLoading: isDeleting }] = useDeleteClassMutation();

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();

    try {
      if (type === "archive") {
        // If already archived, permanently delete
        await deleteClass(classId).unwrap();
        toast.success("Sinf muvaffaqiyatli o'chirildi ✅");
      } else {
        // If active, archive it
        await unArchiveClass(classId).unwrap();
        toast.success("Sinf muvaffaqiyatli o'chirildi ✅");
      }
      onClose();
    } catch (err) {
      console.error("Class action error:", err);
      toast.error("Xatolik yuz berdi");
    }
  };

  const handleClose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onClose();
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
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
                Sinfni o'chirish
              </h2>
              <p className="text-sm text-gray-500">
                Ushbu sinfni o'chirishni istaysizmi?{" "}
                <span className="font-medium text-black underline">
                  {className}
                </span>{" "}
                {type !== "archive"
                  ? "Arxivga tushadi."
                  : "Butunlay o'chiriladi. Keyin uni qayta tiklab bo'lmaydi."}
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
            disabled={isArchiving || isDeleting}
            className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow"
          >
            {isArchiving || isDeleting ? "O'chirilmoqda..." : "O'chirish"}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
