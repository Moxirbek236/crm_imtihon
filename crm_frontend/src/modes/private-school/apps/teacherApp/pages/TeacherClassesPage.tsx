import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState } from "react";
import ClassTableTeacher from "../_components/teacher-class/ClassTableTeacher";
import ClassMainInfo from "../_components/teacher-class/ClassMainInfo";
import { useTranslation } from "react-i18next";

export default function TeacherClassesPage() {
  const [activeTab, setActiveTab] = useState("active");
  const { t } = useTranslation();

  return (
    <div className="px-6 min-vh-100">
      <div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="w-full flex justify-between items-center">
            <div>
              <TabsTrigger value="active">{t("BizSchoolTeacher_Dashboard_Faol")}</TabsTrigger>
              <TabsTrigger value="archive">{t("BizSchoolTeacher_Dashboard_Arxiv")}</TabsTrigger>
            </div>
          </TabsList>

          <TabsContent value="active">
            {/* <ClassMainInfo/> */}
            <ClassTableTeacher />
          </TabsContent>

          <TabsContent value="archive">
            <div>
              <h3>{t("BizSchoolTeacher_Dashboard_Arxivedagi talabalar")}</h3>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
