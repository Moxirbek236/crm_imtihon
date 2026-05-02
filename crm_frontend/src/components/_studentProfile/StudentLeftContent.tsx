import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import StudentProfileLeftContentInfo from "./StudentProfileLeftContentInfo";
import StudentDetailLeftContentCoin from "../student-app/StudentDetailLeftContentCoin";
import { useTranslation } from "react-i18next";

export default function StudentLeftContent() {
  return (
    <div className="col-span-1 lg:col-span-2 bg-white p-4 md:p-6 rounded-xl shadow-sm h-fit">
      <StudentProfileLeftContentInfo />
    </div>
  );
}
