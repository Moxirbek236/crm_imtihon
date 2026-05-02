"use client";

import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useToggleBranchStatusMutation } from "@/features/branchs/branchApi";

interface BranchActivateProps {
  branchId: number;
  branchName: string;
}

export default function BranchActivate({
  branchId,
  branchName,
}: BranchActivateProps) {
  const [toggleBranchStatus, { isLoading }] = useToggleBranchStatusMutation();

  const handleActivate = async () => {
    try {
      await toggleBranchStatus(branchId).unwrap();
      toast.success("Filial faollashtirildi!");
    } catch (error: any) {
      console.error("Branch activate error:", error);
      toast.error(error?.data?.message || "Xatolik! Faollashtirib bo'lmadi.");
    }
  };

  return (
    <Button
      onClick={handleActivate}
      disabled={isLoading}
      variant="ghost"
      size="sm"
      className="text-green-600 hover:text-green-700 hover:bg-green-50"
      title="Faollashtirish">
      <RotateCcw className="w-4 h-4" />
      {isLoading ? "..." : ""}
    </Button>
  );
}
