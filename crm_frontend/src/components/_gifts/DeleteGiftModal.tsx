import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { toast } from "sonner";
import { useToggleProductStatusMutation } from "@/features/gifts/giftApi";
import { useTranslation } from "react-i18next";

export default function DeleteGiftModal({
  id,
  productName,
  open,
  setOpen,
}: any) {
  const [toggleProductStatus, { isLoading }] = useToggleProductStatusMutation();

  const { t } = useTranslation();
  const handleClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  const handleDelete = async () => {
    try {
      await toggleProductStatus(id).unwrap();
      handleClose();
      toast.success(t("DeleteGiftModalMuvaffaqiyatliarxivlandi"));
    } catch (error) {
      console.error("Archive error:", error);
      toast.error(t("DeleteGiftModalArxivlashdaXatoYuzBerdi"));
    }
  };

  return (
    <>
      {/* Trigger button */}

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50  flex items-center justify-center">
          <div onClick={() => setOpen(false)} />

          <div
            className={`relative bg-white rounded-xl shadow-lg max-w-[352px] w-full h-[260px] p-6 z-50 transform transition-all duration-300 `}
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
                    {t("DeleteGiftModalSovg'anio'chirish")}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {t("DeleteGiftModalRostdanhamshu")}
                    <span className="font-medium text-black underline">
                      "{productName}"
                    </span>{" "}
                    {t("DeleteGiftModalsovg'anio'chirmoqchimisiz")}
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
                {t("DeleteGiftModalBekorqilish")}
              </Button>

              <Button
                disabled={isLoading}
                onClick={handleDelete}
                className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow"
              >
                {isLoading
                  ? t("DeleteGiftModalO'chirilmoqda")
                  : t("DeleteGiftModalO'chirish(arxivlash)")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
