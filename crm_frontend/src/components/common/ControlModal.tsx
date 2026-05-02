import React from "react";
import Courses from "../svg/Courses";
import RoomsSwg from "../svg/RoomsSwg";
import FilialSwg from "../svg/FilialSwg";
import UsersSwg from "../svg/UsersSwg";
import TestSwg from "../svg/TestSwg";
import SendMessageSwg from "../svg/SendMessageSwg";
import FAQSWG from "../svg/FAQ";
import { Link, useNavigate } from "react-router-dom";
import ReasonSvg from "../svg/ReasonSvg";
import { TbUsersGroup } from "react-icons/tb";
import { CoinsIcon } from "lucide-react";
import { GrSchedules } from "react-icons/gr";
import { ShieldCheck } from "lucide-react";
import { useSelector } from "react-redux";

interface SidebarModalProps {
  open: boolean;
  onClose: () => void;
  isActive: boolean;
}

const ControlModal: React.FC<SidebarModalProps> = ({
  open,
  onClose,
  isActive,
}) => {
  const sidebarWidth = 288;
  const navigate = useNavigate();
  const user = useSelector((state: any) => state.user.profile);

  const modalMenuItems = [
    {
      icon: Courses,
      label: user?.status === "PRIVATE" ? "Fanlar" : "Kurslar", // ⭐ CHANGE TITLE
      path:
        user?.status === "PRIVATE"
          ? "/management/subjects" // ⭐ SUBJECT PATH
          : "/management/courses",
    },
    { icon: RoomsSwg, label: "Xonalar", path: "/management/rooms" },
    { icon: FilialSwg, label: "Filial", path: "/management/branch" },
    { icon: UsersSwg, label: "Hodimlar", path: "/management/employee" },
    { icon: ReasonSvg, label: "Sabablar", path: "/management/reasons" },
    // ⭐ Faqat private-school bo'lsa chiqar
    ...(user?.status === "PRIVATE"
      ? [
          {
            icon: GrSchedules,
            label: "Dars Jadvali",
            path: "/management/manage-schedule",
          },
        ]
      : []),
    { icon: TbUsersGroup, label: "Rollar", path: "/management/role" },
    { icon: CoinsIcon, label: "Coin", path: "/management/coin" },
    // { icon: TestSwg, label: "Test", path: "/management/test" },
    {
      icon: SendMessageSwg,
      label: "Xabar Yuborish",
      path: "/management/send-message",
    },
    { icon: FAQSWG, label: "FAQ", path: "/management/faq" },
    { icon: ShieldCheck, label: "Tekshiruv", path: "/management/inspection" },
  ];

  return (
    <>
      {open && <div className="fixed inset-0 z-20" onClick={onClose} />}

      <div
        className={`fixed top-0 h-screen w-[260px] bg-white shadow-lg border-l rounded-r-2xl transition-transform duration-500 ease-in-out z-30`}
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
          <h2 className="text-lg font-semibold mb-4">Menu</h2>
          <nav className="flex-1 w-full py-4 overflow-y-auto">
            <ul className="flex flex-col gap-1">
              {modalMenuItems.map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    if (item.path) navigate(item.path);
                    onClose();
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer 
                     text-gray-700 hover:bg-gray-100 hover:text-black 
                     transition-all duration-200 w-full text-left">
                  <item.icon className="text-gray-600" />
                  <span className="font-medium text-sm">{item.label}</span>
                </button>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
};

export default ControlModal;
