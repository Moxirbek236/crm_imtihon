import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { DeleteLogo } from "@/assets";
import avatar from "../../assets/images/avatar.png";
export default function StudentPayment() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("oktabr");
  const [amount, setAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("naxt");
  const [autoDeduct, setAutoDeduct] = useState(false);
  const [isLoading] = useState(false);

  const handleOpen = (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(true);
    setTimeout(() => setShow(true), 10);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => setOpen(false), 300);
  };

  const handleConfirm = async () => {
    handleClose();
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
        className="flex items-center gap-[10px] px-[10px] py-[10px] text-[14px] bg-white rounded-[10px] shadow hover:bg-gray-50 transition">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none">
          <path
            d="M11.2747 6.95923C10.7976 7.29931 10.2139 7.49935 9.58342 7.49935C7.97258 7.49935 6.66675 6.19351 6.66675 4.58268C6.66675 2.97185 7.97258 1.66602 9.58342 1.66602C10.6276 1.66602 11.5436 2.2147 12.0588 3.03947M5.00008 16.7386H7.17532C7.45894 16.7386 7.74082 16.7724 8.01576 16.8399L10.3142 17.3984C10.8129 17.5199 11.3324 17.5317 11.8363 17.4339L14.3776 16.9394C15.0489 16.8087 15.6664 16.4872 16.1504 16.0164L17.9483 14.2674C18.4618 13.7688 18.4618 12.9597 17.9483 12.4602C17.486 12.0105 16.754 11.9599 16.231 12.3413L14.1356 13.8701C13.8355 14.0894 13.4703 14.2075 13.0948 14.2075H11.0713L12.3593 14.2075C13.0853 14.2075 13.6733 13.6355 13.6733 12.9293V12.6736C13.6733 12.0873 13.2631 11.576 12.6785 11.4342L10.6906 10.9508C10.3671 10.8723 10.0357 10.8327 9.7027 10.8327C8.89869 10.8327 7.44333 11.4984 7.44333 11.4984L5.00008 12.5201M16.6667 5.41602C16.6667 7.02685 15.3609 8.33268 13.7501 8.33268C12.1393 8.33268 10.8334 7.02685 10.8334 5.41602C10.8334 3.80519 12.1393 2.49935 13.7501 2.49935C15.3609 2.49935 16.6667 3.80519 16.6667 5.41602ZM1.66675 12.166L1.66675 16.9993C1.66675 17.4661 1.66675 17.6994 1.75758 17.8777C1.83747 18.0345 1.96495 18.162 2.12176 18.2419C2.30002 18.3327 2.53337 18.3327 3.00008 18.3327H3.66675C4.13346 18.3327 4.36681 18.3327 4.54507 18.2419C4.70188 18.162 4.82936 18.0345 4.90925 17.8777C5.00008 17.6994 5.00008 17.4661 5.00008 16.9993V12.166C5.00008 11.6993 5.00008 11.466 4.90925 11.2877C4.82936 11.1309 4.70188 11.0034 4.54507 10.9235C4.36681 10.8327 4.13346 10.8327 3.66675 10.8327L3.00008 10.8327C2.53337 10.8327 2.30002 10.8327 2.12176 10.9235C1.96495 11.0034 1.83747 11.1309 1.75758 11.2877C1.66675 11.466 1.66675 11.6993 1.66675 12.166Z"
            stroke="#344054"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        To‘lov qo‘shish
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <div
              onClick={handleClose}
              className={`absolute inset-0 bg-[#0C111D] transition-opacity duration-300 ${
                show ? "opacity-40" : "opacity-0"
              }`}
            />
            <div
              className={`relative bg-white  rounded-xl shadow-lg max-w-[520px] w-full max-h-[90vh] overflow-y-auto p-6 transform transition-all duration-300 ${
                show
                  ? "opacity-100 scale-100 translate-y-0"
                  : "opacity-0 scale-95 -translate-y-4"
              }`}>
              <img
                className="absolute top-[5px] left-[5px] w-[200px]"
                src={DeleteLogo}
                alt="Foto"
              />

              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-12 h-12 p-3 rounded-full border border-[#EAECF0] shadow-sm">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none">
                      <path
                        d="M8.5 14.6667C8.5 15.9553 9.54467 17 10.8333 17H13C14.3807 17 15.5 15.8807 15.5 14.5C15.5 13.1193 14.3807 12 13 12H11C9.61929 12 8.5 10.8807 8.5 9.5C8.5 8.11929 9.61929 7 11 7H13.1667C14.4553 7 15.5 8.04467 15.5 9.33333M12 5.5V7M12 17V18.5M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
                        stroke="#344054"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg text-[#101828] font-semibold">
                      To‘lov qo‘shish
                    </h2>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex items-center mb-[20px] pt-[20px]  p-[20px] gap-4 self-stretch rounded-[10px] bg-[#F9FAFB] justify-between">
                <div className="flex items-center gap-[16px]">
                  <img src={avatar} alt="" />
                  <div>
                    <h1 className="self-stretch overflow-hidden text-ellipsis text-[#344054] font-nunito text-[16px] font-semibold leading-[24px] line-clamp-1">
                      Muhammad Hudayberdiyev
                    </h1>

                    <p className="self-stretch overflow-hidden text-ellipsis text-[#344054] font-nunito text-[16px] font-semibold leading-[24px] line-clamp-1">
                      500 000
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-[5px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="13"
                    viewBox="0 0 12 13"
                    fill="none">
                    <path
                      d="M2.5 6.5H9.5"
                      stroke="url(#paint0_linear_26194_28009)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <defs>
                      <linearGradient
                        id="paint0_linear_26194_28009"
                        x1="2.49989"
                        y1="7.49999"
                        x2="2.77989"
                        y2="5.53999"
                        gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FF7A00" />
                        <stop offset="1" stopColor="#FFD439" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <p className="text-center font-nunito text-[18px] font-semibold leading-[28px] bg-gradient-to-tr from-[#FF7A00] to-[#FFD439] bg-clip-text text-transparent">
                    50%
                  </p>
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                {["Sentabr", "Oktabr", "Noyabr"].map((month) => (
                  <button
                    key={month}
                    onClick={() => setSelectedMonth(month.toLowerCase())}
                    className={`flex-1 h-[44px] rounded-[10px] border-2 text-sm font-medium transition-all flex items-center justify-center p-2 ${
                      selectedMonth === month.toLowerCase()
                        ? "border-[#7F56D9] bg-[#F9F5FF] text-[#7F56D9]"
                        : "border-[#D0D5DD] bg-white text-[#344054]"
                    }`}>
                    <div className="flex items-center gap-2">
                      {selectedMonth === month.toLowerCase() ? (
                        <div className="flex items-center justify-center w-5 h-5 border-2 border-[#7F56D9] rounded-[4px] bg-[#7F56D9]">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg">
                            <path
                              d="M16.6668 5L7.50016 14.1667L3.3335 10"
                              stroke="white"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-5 h-5 border-2 border-[#D0D5DD] rounded-[4px] bg-white"></div>
                      )}
                      <span>{month}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* AYRISH / QO‘SHISH */}
              <div className="flex gap-2 mb-4">
                <button className="flex items-center justify-center gap-[6px] px-4 py-[10px] rounded-[10px] border border-[#FDA29B] bg-white text-[#D92D20] font-semibold shadow-sm hover:bg-[#FFF5F5] transition-all">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M4.16699 10H15.8337"
                      stroke="#D92D20"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Ayrish
                </button>

                <div className="flex">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="flex-1 w-[150px] h-[44px] px-[14px] py-[10px] border border-[#D0D5DD] rounded-l-[8px] rounded-r-none text-[16px] text-[#475467] focus:outline-none focus:ring-2 focus:ring-[#7F56D9]"
                    placeholder="0"
                  />
                  <div className="flex items-center px-[12px] py-[10px] h-[44px] border border-l-0 border-[#D0D5DD] rounded-r-[8px] bg-white text-[12px] text-[#475467]">
                    so‘m
                  </div>
                </div>

                <button className="flex items-center justify-center gap-[6px] h-[44px] px-4 py-[10px] rounded-[10px] border border-[#D6BBFB] bg-white text-[#6941C6] font-semibold text-[16px] leading-6 shadow-sm hover:bg-[#F9F5FF] transition-colors">
                  Qo‘shish
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M10 4.16699V15.8337M4.16699 10H15.8337"
                      stroke="#6941C6"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* CHEGIRMA */}
              <label className="flex items-center gap-2 mb-6 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoDeduct}
                  onChange={(e) => setAutoDeduct(e.target.checked)}
                  className="w-4 h-4 rounded border-[#D0D5DD] text-[#7F56D9] focus:ring-2 focus:ring-purple-500"
                />
                <span className="text-sm text-[#344054]">
                  To‘lovdan ozod qilish
                </span>
              </label>

              {/* TO‘LOV USULLARI */}
              <div className="mb-4 gap-y-4 gap-x-8 p-4 px-6 rounded-lg bg-[#F9FAFB]">
                <h3 className="text-sm font-medium text-[#344054] mb-3">
                  To‘lov usuli
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { value: "naxt", label: "Naxt" },
                    { value: "ban", label: "Ban" },
                    { value: "payme", label: "Payme" },
                    { value: "uzum", label: "Uzum" },
                    { value: "card", label: "Card" },
                    { value: "hum", label: "Hum" },
                    { value: "click", label: "Click" },
                  ].map((method) => (
                    <label
                      key={method.value}
                      className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={paymentMethod === method.value}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="appearance-none w-4 h-4 rounded-full border border-[#D0D5DD] checked:bg-[#7F56D9] checked:border-[#7F56D9] cursor-pointer"
                      />
                      <span className="text-sm text-[#344054]">
                        {method.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* SUMMALAR */}
              <div className="space-y-3 p-5 rounded-lg bg-[#F9FAFB] w-full">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#667085]">
                    To‘lash kerak bo‘lgan summa
                  </span>
                  <span className="text-lg font-semibold text-[#101828]">
                    500 000 so‘m
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm text-[#667085]">
                  <span></span>
                  <span>1 000 000 so‘m</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#667085]">
                    To‘langan summa
                  </span>
                  <span className="text-lg font-semibold text-[#039855]">
                    300 000 so‘m
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#667085]">Qolgan qarzi</span>
                  <span className="text-lg font-semibold text-[#D92D20]">
                    200 000 so‘m
                  </span>
                </div>
              </div>

              {/* TARIX */}
              <div className="space-y-2 my-6 p-5 rounded-lg border-t bg-[#F9FAFB]">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#667085]">20 mart, 2025</span>
                  <span className="text-[#039855] font-medium">
                    + 200 000 so‘m
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#667085]">10 mart, 2025</span>
                  <span className="text-[#039855] font-medium">
                    + 100 000 so‘m
                  </span>
                </div>
              </div>

              {/* TUGMALAR */}
              <div className="flex gap-3">
                <Button
                  onClick={handleClose}
                  variant="outline"
                  className="flex-1 border border-[#D0D5DD] rounded-lg px-4 py-2.5 text-sm font-semibold text-[#344054] h-[44px] hover:bg-gray-50">
                  Bekor qilish
                </Button>

                <Button
                  onClick={handleConfirm}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-lg h-[44px] bg-[#7F56D9] hover:bg-[#6941C6] disabled:opacity-50">
                  {isLoading ? "Saqlanmoqda..." : "Tasdiqlash"}
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
