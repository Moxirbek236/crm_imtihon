import { useEffect, type JSX } from "react";
import { useTranslation } from "react-i18next";
import PaymentsCard from "@/components/_dashboard/PaymentCard";
import Aos from "aos";
import Chart from "@/components/_dashboard/Charts";
import PaymentsCard2 from "@/components/_dashboard/PaymentCard2";
import CardsSchl from "../classes/CardsSchl";
import ManageSchedule from "./ManageSchedule";
import ManageScheduleDashboard from "./ManageScheduleDashbaord";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useState } from "react";

export default function MainInfoSchl(): JSX.Element {
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    Aos.init({
      duration: 1000,
      once: true,
    });
  }, []);

  return (
    <div className="flex flex-col gap-3 mt-3">
      <CardsSchl />
      {/* <div
        className="grid middle:grid-cols-2 grid-cols-1 gap-3"
      >
        <div className="col-span-1">
          <PaymentsCard />
          <PaymentsCard2 />
        </div>
        <div className="col-span-1">
          <Chart />
        </div>
      </div> */}
      {/* <div>
          <Schedule />
        </div> */}
      <div className="bg-white rounded-lg p-2 shadow-sm">
        <Accordion
          type="single"
          collapsible
          className="w-full"
          onValueChange={(value) => setIsScheduleOpen(value === "item-1")}>
          <AccordionItem value="item-1" className="border-none">
            <AccordionTrigger className="hover:no-underline py-2 px-4 bg-gray-50 rounded-lg">
              <span className="text-lg font-semibold text-gray-800">
                {t("SchoolTeacher_Dashboard_Dars Jadvali")}
              </span>
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <ManageScheduleDashboard
                type="dashboard"
                isOpen={isScheduleOpen}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
