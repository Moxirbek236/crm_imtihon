import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LuCoins } from "react-icons/lu";
import { TbUserX, TbUserCheck } from "react-icons/tb";
import { PiHandCoinsLight } from "react-icons/pi";
import Finance from "../svg/Finance";

interface SidebarModalProps {
  open: boolean;
  onClose: () => void;
  isActive: boolean;
}

const FinanceModal: React.FC<SidebarModalProps> = ({
  open,
  onClose,
  isActive,
}) => {
  const sidebarWidth = 288;
  const navigate = useNavigate();
  const location = useLocation();

  // 🔹 Finance route’lar bilan bir xil bo‘lgan pathlar:
  const modalMenuItems = [
    { icon: LuCoins, label: "To'lovlar", path: "/finance/payments" },
    { icon: TbUserX, label: "Qarzdorlar", path: "/finance/debtor" },
    // { icon: PiHandCoinsLight, label: "Ish xaqi", path: "/finance/salary" },
    // { icon: Finance, label: "Yechib olishlar", path: "/finance/takeoffmoney" },
    { icon: TbUserCheck, label: "Xarajatlar", path: "/finance/expenses" },
    {
      icon: LuCoins,
      label: "To'lov usullari ",
      path: "/finance/paymentMethods",
    },
  ];

  return (
    <>
      {/* Overlay */}
      {open && <div className="fixed inset-0 z-20" onClick={onClose} />}

      {/* Sidebar Modal */}
      <div
        className={`fixed top-0 h-screen w-[260px] bg-white shadow-lg border-l rounded-r-2xl 
        transition-transform duration-500 ease-in-out z-30`}
        style={{
          left: `${sidebarWidth}px`,
          transform:
            isActive && open
              ? "translateX(-220px)"
              : open
              ? "translateX(-10px)"
              : "translateX(-560px)",
        }}
        onClick={(e) => e.stopPropagation()}>
        <div className="p-4 flex flex-col h-full">
          <h2 className="text-lg font-semibold mb-4">Moliya bo'limi</h2>

          <nav className="flex-1 w-full py-4 overflow-y-auto">
            <ul className="flex flex-col gap-1">
              {modalMenuItems.map((item, index) => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={index}
                    onClick={() => {
                      navigate(item.path);
                      onClose();
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer w-full text-left transition-all duration-200 ${
                      isActive
                        ? "bg-main text-white font-semibold"
                        : "text-gray-700 hover:bg-gray-100 hover:text-black"
                    }`}>
                    <item.icon />
                    <span className="font-medium text-sm">{item.label}</span>
                  </button>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
};

export default FinanceModal;
