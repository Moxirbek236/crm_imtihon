import SidebarStudent from "@/components/common/SidebarStudent";
import { useAuth } from "@/contexts/AuthContext";
import NavbarTeacher from "@/modes/learning-center/apps/teachers/common/NavbarStudent";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import SidebarStudentPrivate from "../apps/_components/common/SidebarStudentPrivate";

export default function PrivateParentLayout() {
  const [isActive, setIsActive] = useState(() => {
    const saved = localStorage.getItem("isActive");
    return saved ? JSON.parse(saved) : false;
  });
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  const { branchId } = useAuth();

  return (
    <div className="flex bg-[#f2f4f7] min-h-screen">
      <SidebarStudentPrivate
        isActive={isActive}
        setIsActive={setIsActive}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />
      <div
        className={`flex-1 min-h-screen transition-all duration-300 ${
          isActive ? "md:ml-[72px]" : "md:ml-[280px]"
        }`}>
        <div className="px-6 mt-4">
          <NavbarTeacher setIsMobileOpen={setIsMobileOpen} />
        </div>
        <Outlet />
      </div>
    </div>
  );
}
