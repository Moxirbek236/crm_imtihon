import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import EmployeeTable from "../../../components/management-pages/_employees/EmployeeTable";
import EmployeeArchiveTable from "../../../components/management-pages/_employees/EmployeeArchiveTable";
import EmployeeCreate from "../../../components/management-pages/_employees/EmployeeCreate";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useLocation } from "react-router-dom";

export default function Employee() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isActivePath = location.pathname.endsWith("/employee");

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const [activeTab, setActiveTab] = useState<string>("active");

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  return (
    <div className="bg-white rounded-[10px] p-[24px] shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-[18px]">
        <div className="flex items-center gap-3">
          <h2 className="text-[18px] text-[#101828] font-[600]">Xodimlar</h2>
        </div>
        {branchId && <EmployeeCreate />}
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="flex justify-start gap-2 border-b border-gray-200 overflow-x-auto">
          <TabsTrigger
            value="active"
            className="data-[state=active]:text-main rounded-[10px] px-3 pb-2 text-[#667085] font-[600] text-[14px] whitespace-nowrap"
          >
            Faol xodimlar
          </TabsTrigger>
          <TabsTrigger
            value="archive"
            className="data-[state=active]:text-main rounded-[10px] px-3 pb-2 text-[#667085] font-[600] text-[14px] whitespace-nowrap"
          >
            Arxiv
          </TabsTrigger>
        </TabsList>

        <div className="mt-4">
          <TabsContent value="active">
            <EmployeeTable branchId={branchId!} />
          </TabsContent>

          <TabsContent value="archive">
            <EmployeeArchiveTable branchId={branchId!} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}