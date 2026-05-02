import { Link, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Management() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("courses");

  const tabs = [
    { to: "courses", label: "Kurslar" },
    { to: "rooms", label: "Xonalar" },
    { to: "employee", label: "Xodimlar" },
    { to: "send-message", label: "Xabar yuborish" },
  ];

  return (
    <div className="px-6">
      <h1 className="text-[30px] text-[#101828] font-[600] mb-[5px]">
        Boshqarish
      </h1>

      <div className="flex items-center gap-[12px] overflow-x-auto whitespace-nowrap pb-2 scrollbar-hide">
        {tabs.map((tab) => {
          const isActive = location.pathname.endsWith(`/${tab.to}`);
          return (
            <Link
              onClick={() => setActiveTab(tab.to)}
              key={tab.to}
              to={tab.to}
              className={`font-[600] text-[14px] cursor-pointer pb-[10px] border-b-[2px] transition-colors ${
                isActive
                  ? "text-main border-b-main"
                  : "text-[#667085] border-b-transparent"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-[20px]">
        <Outlet />
      </div>
    </div>
  );
}
