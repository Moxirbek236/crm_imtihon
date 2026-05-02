import Sidebar from "@/components/common/Sidebar";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "@/components/common/Navbar";

// branch slice ichida action

export default function CenterAdminLayout() {
  const [isActive, setIsActive] = useState(() => {
    const saved = localStorage.getItem("isActive");
    return saved ? JSON.parse(saved) : false;
  });
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex bg-[#f2f4f7] min-h-screen overflow-x-hidden">
      <Sidebar
        isActive={isActive}
        setIsActive={setIsActive}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />
      <div
        className={`flex-1 min-w-0 min-h-screen transition-all duration-200 ${isActive ? "md:ml-[72px]" : "md:ml-[280px]"
          }`}>
        <div className="p-4 md:p-6">
          <Navbar setIsMobileOpen={setIsMobileOpen} />
        </div>
        <Outlet />
      </div>
    </div>
  );
}
