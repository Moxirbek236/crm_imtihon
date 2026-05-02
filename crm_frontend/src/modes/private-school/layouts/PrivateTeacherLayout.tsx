import type { RootState } from "@/app/store";
import NavbarTeacher from "@/modes/learning-center/apps/teachers/common/NavbarTeacher";
import SidebarTeacher from "@/modes/learning-center/apps/teachers/common/SidebarTeacher";
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import SidebarTeacherPrivate from "../apps/_components/common/SidebarPrivateSchool";
import { useAuth } from "@/contexts/AuthContext";

export default function PrivateTeachersLayout() {
  const [isActiveT, setIsActiveT] = useState(() => {
    const saved = localStorage.getItem("isActive");
    return saved ? JSON.parse(saved) : false;
  });
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  const { branchId } = useAuth();

  return (
    <div className="flex bg-[#f2f4f7] min-h-screen">
      <SidebarTeacherPrivate
        isActive={isActiveT}
        setIsActive={setIsActiveT}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <div
        className={`flex-1 min-h-screen transition-all duration-300 ${
          isActiveT ? "md:ml-[72px]" : "md:ml-[280px]"
        }`}>
        <div className="px-6 mt-4">
          <NavbarTeacher setIsMobileOpen={setIsMobileOpen} />
        </div>
        <Outlet />
      </div>
    </div>
  );
}
