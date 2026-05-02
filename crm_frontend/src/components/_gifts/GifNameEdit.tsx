import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";

export default function GifNameEdit() {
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
                  <div className="w-12 h-12 mb-[20px] rounded-full  flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" fill="none">
  <path d="M6.5 3.5C6.5 2.11929 7.61929 1 9 1C10.3807 1 11.5 2.11929 11.5 3.5V5H12.5C13.8978 5 14.5967 5 15.1481 5.22836C15.8831 5.53284 16.4672 6.11687 16.7716 6.85195C17 7.40326 17 8.10218 17 9.5H18.5C19.8807 9.5 21 10.6193 21 12C21 13.3807 19.8807 14.5 18.5 14.5H17V16.2C17 17.8802 17 18.7202 16.673 19.362C16.3854 19.9265 15.9265 20.3854 15.362 20.673C14.7202 21 13.8802 21 12.2 21H11.5V19.25C11.5 18.0074 10.4926 17 9.25 17C8.00736 17 7 18.0074 7 19.25V21H5.8C4.11984 21 3.27976 21 2.63803 20.673C2.07354 20.3854 1.6146 19.9265 1.32698 19.362C1 18.7202 1 17.8802 1 16.2V14.5H2.5C3.88071 14.5 5 13.3807 5 12C5 10.6193 3.88071 9.5 2.5 9.5H1C1 8.10218 1 7.40326 1.22836 6.85195C1.53284 6.11687 2.11687 5.53284 2.85195 5.22836C3.40326 5 4.10218 5 5.5 5H6.5V3.5Z" stroke="#344054" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
                  </div>
                  <div>
                    <h2 className="text-lg text-black mb-[5px] font-semibold">
                     Katrgoriya nomini o‘zgartirish
                    </h2>
                    <p className="text-sm text-gray-500 h-[50px]">
                   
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
                Berish
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
