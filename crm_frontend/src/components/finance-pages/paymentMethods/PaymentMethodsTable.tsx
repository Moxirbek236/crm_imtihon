"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Trash2, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  useGetPaymentMethodsQuery,
  useDeletePaymentMethodMutation,
  useUpdatePaymentMethodMutation,
  useTogglePaymentMethodStatusMutation, // Import the new toggle mutation
} from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import type { PaymentMethodData } from "@/features/payment/payment.types";
import { toast } from "sonner";
import { PaymentMethodUpdate } from "./PaymentMethodUpdate";
import { PaymentMethodDelete } from "./PaymentMethodDelete";
import { useTranslation } from "react-i18next";

export function PaymentMethodsTable() {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const [editingMethod, setEditingMethod] = useState<PaymentMethodData | null>(
    null,
  );
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [deletingMethod, setDeletingMethod] =
    useState<PaymentMethodData | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Fetch payment methods
  const { data, isLoading, error, refetch } = useGetPaymentMethodsQuery({
    branchId,
  });

  // Delete mutation
  const [deletePaymentMethod, { isLoading: isDeleting }] =
    useDeletePaymentMethodMutation();

  // Update mutation for editing payment method
  const [updatePaymentMethod, { isLoading: isUpdating }] =
    useUpdatePaymentMethodMutation();

  // Toggle mutation for status toggle
  const [togglePaymentMethodStatus, { isLoading: isToggling }] =
    useTogglePaymentMethodStatusMutation();

  const paymentMethods = data?.data || [];

  const handleStatusToggle = async (method: PaymentMethodData) => {
    try {
      // Call the toggle mutation with only the ID
      await togglePaymentMethodStatus({
        id: method.id,
      }).unwrap();

      // Determine the new status for the success message
      const newStatus = method.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

      toast.success(
        `${t("PaymentMethodsTableTo'lovusuli")} ${
          newStatus === "ACTIVE"
            ? t("PaymentMethodsTableFaollashtirildi")
            : t("PaymentMethodsTableNofaollashtirildi")
        }`,
      );

      // Refetch to get updated data
      refetch();
    } catch (error: any) {
      console.error("Toggle error:", error);
      toast.error(
        error?.data?.message ||
          error?.message ||
          `${t("PaymentMethodsTableHolatniO'zgartirishdaXatolikYuzBerdi")}`,
      );
    }
  };

  const handleDeleteClick = (method: PaymentMethodData) => {
    setDeletingMethod(method);
    setIsDeleteModalOpen(true);
  };

  // Loading state
  if (isLoading) {
    return (
      <Card className="bg-white border border-border">
        <CardContent className="p-8">
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            <span className="text-gray-600">
              {t("PaymentMethodsTableTo'lovUsullariYuklanmoqda")}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="bg-white border border-border">
        <CardContent className="p-8">
          <div className="text-center text-red-600">
            {t("PaymentMethodsTableXatolikYuzBerdi")}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (paymentMethods.length === 0) {
    return (
      <Card className="bg-white border border-border">
        <CardContent className="p-8">
          <div className="text-center text-gray-500">
            {t("PaymentMethodsTableTo'lovUsullariTopilmadi")}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Payment methods grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {paymentMethods.map((method: PaymentMethodData) => (
          <Card
            key={method.id}
            className="bg-white border border-border shadow-sm hover:shadow-md transition-shadow"
          >
            <CardContent className="px-4 flex items-start w-full justify-between gap-2">
              {/* Payment method name */}
              <div className="">
                <p className="text-base font-semibold text-gray-800 truncate">
                  {method.name}
                </p>
              </div>

              {/* Status and controls */}
              <div className="flex items-center justify-between gap-1 border-gray-100">
                {/* Edit button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingMethod(method);
                    setIsUpdateModalOpen(true);
                  }}
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 p-2 h-8 w-8"
                  disabled={isUpdating || method.status !== "ACTIVE"}
                  title="Tahrirlash"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                {/* Status toggle */}
                <div className="flex items-center gap-2">
                  <Switch
                    checked={method.status === "ACTIVE"}
                    onCheckedChange={() => handleStatusToggle(method)}
                    disabled={isToggling}
                    className="data-[state=checked]:bg-purple-600 data-[state=unchecked]:bg-gray-200"
                  />
                  {/* Delete button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteClick(method)}
                    className="text-gray-600 hover:text-red-600 hover:bg-red-50 p-2 h-8 w-8"
                    title="O'chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      method.status === "ACTIVE"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {method.status === "ACTIVE"
                      ? t("PaymentMethodsTableFaol")
                      : t("PaymentMethodsTableNofaol")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {/* Delete Modal */}
      <PaymentMethodDelete
        open={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingMethod(null);
        }}
        paymentMethodId={deletingMethod?.id || null}
        paymentMethodName={deletingMethod?.name || ""}
        onSuccess={() => {
          refetch();
          setDeletingMethod(null);
        }}
      />

      {/* Update Modal */}
      <PaymentMethodUpdate
        open={isUpdateModalOpen}
        onOpenChange={setIsUpdateModalOpen}
        paymentMethod={editingMethod}
        onSuccess={() => {
          refetch();
          setEditingMethod(null);
        }}
      />

      {/* Delete Modal */}
    </>
  );
}
