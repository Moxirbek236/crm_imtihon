import PaymentAddModal from "@/components/_dashboard/PaymentAddModal";
import { Button } from "@/components/ui/button";
import { Download, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Outlet, useLocation } from "react-router-dom";

export default function FinancePage() {
  const { t } = useTranslation();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const tabs = [
    { to: "payments", label: t("FinancePageTo'lovlar") },
    { to: "debtor", label: t("FinancePageQarzdorlar") },
    // { to: "salary", label: "Ish xaqi" },
    // { to: "takeoffmoney", label: "Yechib olishlar" },
    { to: "expenses", label: t("FinancePageXarajatlar") },
    { to: "paymentMethods", label: t("FinancePageTo'lovUsullari") },
  ];

  return (
    <div className="min-h-screen px-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 ">
        {/* <div className="flex-1"> */}
        <h1 className="text-3xl font-semibold text-[#101828]">Moliya</h1>
        {/* <p className="text-base text-[#475467] leading-relaxed">
            Ushbu sahifada siz moliyaviy operatsiyalarni boshqarish imkoniyatiga
            ega bo'lasiz. To'lovlar, qarzdorlar va xarajatlar haqida batafsil
            ma'lumot olishingiz mumkin.
          </p> */}
        {/* </div> */}

        {/* <div className="flex items-center gap-3 flex-shrink-0">
          <Button
            onClick={handleExport}
            variant="outline"
            className="flex items-center gap-2 border-[#D0D5DD] text-[#344054] 
            rounded-lg px-4 py-2.5 h-10 font-semibold hover:bg-gray-50 
            transition-colors shadow-sm">
            <Download size={18} />
            Export
          </Button>

          <Button
            onClick={handleOpenModal}
            className="flex items-center gap-2 bg-[#7F56D9] hover:bg-[#6941C6] 
            text-white px-4 py-2.5 h-10 rounded-lg font-semibold shadow-sm 
            transition-colors">
            <Plus size={18} />
            To'lov qo'shish
          </Button>
        </div> */}
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-[#EAECF0] mb-6">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = location.pathname.endsWith(`/${tab.to}`);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`
                  font-semibold text-sm whitespace-nowrap px-4 py-3
                  border-b-2 transition-all duration-200
                  ${
                    isActive
                      ? "text-[#7F56D9] border-[#7F56D9]"
                      : "text-[#667085] border-transparent hover:text-[#344054] hover:border-[#D0D5DD]"
                  }
                `}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className=" rounded-lg shadow-sm">
        <Outlet />
      </div>

      {/* Payment Modal */}
      <PaymentAddModal open={isModalOpen} onClose={handleCloseModal} />
    </div>
  );
}
