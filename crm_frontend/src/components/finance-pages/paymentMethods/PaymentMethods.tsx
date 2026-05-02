"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { PaymentMethodsTable } from "./PaymentMethodsTable";
import { PaymentMethodsCreate } from "./PaymentMethodsCreate";
import { useTranslation } from "react-i18next";

export default function PaymentMethods() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("PaymentMethodsTo'lovusullari")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("PaymentMethodsTo'lovusullariniboshqarishvaqo'shish")}
          </p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {t("PaymentMethodsYangiqo'shish")}
        </Button>
      </div>

      {/* Table */}
      <PaymentMethodsTable />

      {/* Create Modal */}
      <PaymentMethodsCreate
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />
    </div>
  );
}
