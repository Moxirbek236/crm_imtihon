import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";

export default function GiftStopMove() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);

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

  return (
    <>
      <button
        onClick={handleOpen}
        className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
      >
        <Trash2 size={18} className="text-red-600" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50  flex items-center justify-center">
          <div
            onClick={handleClose}
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${
              show ? "opacity-40" : "opacity-0"
            }`}
          />

          <div
            className={`relative bg-white rounded-xl shadow-lg max-w-[480px] w-full h-[260px] p-6 z-50 transform transition-all duration-300 ${
              show
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-95 -translate-y-4"
            }`}
          >
           <img className="absolute top-[5px] left-[5px] w-[200px]" src={DeleteLogo} alt="Foto" />
              <div className="flex justify-between items-start mb-4">
                <div className="gap-3">
                  <div className="w-12 h-12 mb-[20px] rounded-full  bg-[#FEF0C7] flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
  <path d="M2 12C2 8.68629 4.68629 6 8 6H16C19.3137 6 22 8.68629 22 12C22 15.3137 19.3137 18 16 18H8C4.68629 18 2 15.3137 2 12Z" stroke="#DC6803" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 14.5C17.3807 14.5 18.5 13.3807 18.5 12C18.5 10.6193 17.3807 9.5 16 9.5C14.6193 9.5 13.5 10.6193 13.5 12C13.5 13.3807 14.6193 14.5 16 14.5Z" stroke="#DC6803" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
                  </div>
                  <div>
                    <h2 className="text-lg text-black mb-[5px] font-semibold">
                     Faoliyatini toxtatish
                    </h2>
                    <p className="text-sm text-gray-500 ">
                   Agar siz bu Sovg‘ani faoliyatini toxtatish istaysizmi ishonchingiz komilmi?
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
          <div className="flex justify-end gap-3">
              <Button
                onClick={handleClose}
                variant="outline"
                className="rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[210px] h-[44px] hover:bg-gray-50"
              >
                Bekor qilish
              </Button>

              <Button
                onClick={() => alert("Berildi!")}
                className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[210px] h-[44px] bg-[#7F56D9] shadow-[0_1px_2px_0_rgba(16,24,40,0.05)]"
              >
                Ha, toxtatish
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
