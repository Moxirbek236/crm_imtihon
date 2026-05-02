import { useState, useEffect } from "react";
import { Calendar1 } from "lucide-react";
import Schedule from "./Schedule";
import { Button } from "../ui/button";

export default function ScheduleModal() {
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

  // Scroll blokini manage qilish
  useEffect(() => {
    if (open) {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
    } else {
      document.body.style.overflow = "auto";
      document.body.style.paddingRight = "0";
      document.body.style.position = "";
      document.body.style.width = "";
    }

    return () => {
      document.body.style.overflow = "auto";
      document.body.style.paddingRight = "0";
      document.body.style.position = "";
      document.body.style.width = "";
    };
  }, [open]);

  // Escape tugmasi bilan yopish
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        handleClose();
      }
    };

    if (open) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <Button
        onClick={handleOpen}
        variant="outline"
        size="icon"
        className="bg-white hover:bg-gray-50 cursor-pointer w-[40px] h-[40px] shadow-none border-none">
        <Calendar1 className="w-6 h-6 text-gray-700" />
      </Button>

      {open && (
        <div
          onClick={handleClose}
          className={`fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm transition-all duration-300 ${
            show ? "opacity-100" : "opacity-0"
          }`}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`rounded-t-2xl shadow-lg w-full mx-auto transform transition-all duration-300 ${
              show ? "translate-y-0" : "translate-y-full"
            }`}
            style={{
              height: "500px",
            }}>
            <div className="h-full overflow-y-auto p-2 bg-white">
              <Schedule />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
