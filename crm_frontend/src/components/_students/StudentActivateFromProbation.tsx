import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useActivateFromProbationMutation } from "@/features/student/studentApi";
import { useCounterStore } from "@/zustandStore/store";
import { toast } from "sonner";
import { CalendarDays, UserCheck } from "lucide-react";

interface Props {
    open: boolean;
    setOpen: (open: boolean) => void;
    studentId: number;
    studentName: string;
    groupId: number;
    branchId: number;
    onSuccess?: () => void;
}

export default function StudentActivateFromProbation({
    open,
    setOpen,
    studentId,
    studentName,
    groupId,
    branchId,
    onSuccess,
}: Props) {
    const today = new Date().toISOString().split("T")[0];
    const [paymentStartDate, setPaymentStartDate] = useState(today);

    const [activateFromProbation, { isLoading }] = useActivateFromProbationMutation();
    const { increment } = useCounterStore();

    const handleSubmit = async () => {
        if (!paymentStartDate) {
            toast.error("Iltimos, sana kiriting");
            return;
        }

        try {
            await activateFromProbation({
                studentId,
                branchId,
                groupId,
                paymentStartDate,
            }).unwrap();

            toast.success(`${studentName} sinov darsidan chiqarildi va faol holatga o'tdi`);
            increment();
            onSuccess?.();
            setOpen(false);
        } catch (err: any) {
            toast.error(err?.data?.message || "Xatolik yuz berdi");
        }
    };

    const handleClose = () => {
        if (!isLoading) {
            setPaymentStartDate(today);
            setOpen(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-[15px]">
                        <UserCheck className="w-5 h-5 text-purple-600" />
                        Sinov darsidan chiqarish
                    </DialogTitle>
                </DialogHeader>

                <div className="py-2 space-y-4">
                    <p className="text-[13px] text-gray-600">
                        <span className="font-semibold text-[#344054]">{studentName}</span>{" "}
                        sinov muddatidan chiqarilib, <span className="text-green-600 font-medium">Faol</span> holatga o'tkaziladi.
                    </p>

                    <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#344054] flex items-center gap-1.5">
                            <CalendarDays className="w-3.5 h-3.5 text-purple-500" />
                            To'lov boshlanish sanasi
                        </Label>
                        <Input
                            type="date"
                            value={paymentStartDate}
                            onChange={(e) => setPaymentStartDate(e.target.value)}
                            className="text-[13px] h-9"
                            disabled={isLoading}
                        />
                        <p className="text-[13px] text-red-500">
                            Bu sanadan boshlab talabaning oylik to'lovi hisoblanadi !
                        </p>
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClose}
                        disabled={isLoading}
                        className="text-[13px]"
                    >
                        Bekor qilish
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isLoading || !paymentStartDate}
                        className="text-[13px] bg-purple-600 hover:bg-purple-700 text-white"
                    >
                        {isLoading ? "Saqlanmoqda..." : "Tasdiqlash"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
