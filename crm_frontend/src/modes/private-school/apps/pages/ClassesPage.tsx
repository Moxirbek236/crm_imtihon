import ClassHeader from "../_components/classes/ClassHeader";
import ClassTable from "../_components/classes/ClassTable";
import ArchivedClasses from "../_components/classes/ArchivedClasses";
import ClassFilters from "../_components/classes/ClassFilters";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState } from "react";
import ClassMainInfo from "../_components/classes/ClassMainInfo";

export default function ClassesPage() {
  const [activeTab, setActiveTab] = useState("active");

  return (
    <div className="px-3 sm:px-6 min-h-screen">
      <ClassHeader />

      <div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="w-full flex flex-wrap h-auto items-center justify-between gap-y-2 bg-transparent p-0">
            <div className="flex bg-[#F2F4F7] p-1 rounded-lg">
              <TabsTrigger value="active" className="px-4 py-2">
                Faol
              </TabsTrigger>
              <TabsTrigger value="archive" className="px-4 py-2">
                Arxiv
              </TabsTrigger>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ClassFilters />
            </div>
          </TabsList>

          <TabsContent value="active" className="mt-6">
            <ClassMainInfo />
            <ClassTable />
          </TabsContent>

          <TabsContent value="archive" className="mt-6">
            <ArchivedClasses />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
