import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { toast } from "sonner";
import { usePatchProductCategoryMutation } from "@/features/gift-category/gift-categoryApi";
import { useTranslation } from "react-i18next";

export default function DeleteGiftCategoryModal({ id, categoryName }: any) {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const { t } = useTranslation();

  const [patchProductCategory, { isLoading }] =
    usePatchProductCategoryMutation();

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => setShow(true), 10);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => setOpen(false), 300);
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  const handleDelete = async () => {
    try {
      await patchProductCategory(id).unwrap();
      handleClose();
      toast.success(t("DeleteGiftCategoryMuvaffaqiyatlio'chirildi"));
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(t("DeleteGiftCategoryXatolikYuzBerdi"));
    }
  };

  return (
    <>
      {/* Trigger button */}
      <div
        className="w-full cursor-pointer hover:bg-gray-50 rounded-md flex items-center gap-3 px-3 py-2"
        onClick={handleOpen}
      >
        <Trash2 className="w-5 h-5 text-red-600" />
        <span className="text-sm font-medium text-red-600">
          {t("DeleteGiftCategoryO'chirisharxivlash")}
        </span>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50  flex items-center justify-center">
          <div
            onClick={handleClose}
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${
              show ? "opacity-40" : "opacity-0"
            }`}
          />

          <div
            className={`relative bg-white rounded-xl shadow-lg max-w-[352px] w-full h-[260px] p-6 z-50 transform transition-all duration-300 ${
              show
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-95 -translate-y-4"
            }`}
          >
            <img
              className="absolute top-[5px] left-[5px] w-[200px]"
              src={DeleteLogo}
              alt="Foto"
            />
            <div className="flex justify-between items-start mb-4">
              <div className="gap-3">
                <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
                  <Trash2 size={24} className="text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg text-black mb-[5px] font-semibold">
                    {t("DeleteGiftCategorySovg'akategoriyasinio'chirish")}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {t("DeleteGiftCategoryRostdanhamshu")}
                    <span className="font-medium text-black underline">
                      "{categoryName}"
                    </span>{" "}
                    {t(
                      "DeleteGiftCategorysovg'akategoriyasinio'chirmoqchimisiz",
                    )}
                    ?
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
                {t("DeleteGiftCategoryBekorqilish")}
              </Button>

              <Button
                disabled={isLoading}
                onClick={handleDelete}
                className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow"
              >
                {isLoading
                  ? t("DeleteGiftCategoryO'chirilmoqda")
                  : t("DeleteGiftCategoryO'chirish")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
