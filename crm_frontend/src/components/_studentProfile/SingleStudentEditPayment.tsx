import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DollarSign, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useUpdatePaymentMutation } from "@/features/payment/paymentApi";

interface SingleStudentEditPaymentProps {
    open: boolean;
    onClose: () => void;
    refetch: () => void;
    branchId: number;
    studentName?: string;
    paymentData: {
        id: number;
        amount: number;
        description: string;
    };
}

export default function SingleStudentEditPayment({
    open,
    onClose,
    branchId,
    studentName,
    paymentData,
    refetch,
}: SingleStudentEditPaymentProps) {
    const [amount, setAmount] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const [updatePayment, { isLoading: isUpdatingPayment }] =
        useUpdatePaymentMutation();

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, "");
        if (value.startsWith("0")) value = value.replace(/^0+/, "");
        const formatted = value.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        setAmount(formatted);
    };

    const handleSubmit = async () => {
        if (!amount || parseInt(amount.replace(/\s/g, "")) <= 0) {
            toast.error("Iltimos, to'g'ri summa kiriting");
            return;
        }

        setIsSubmitting(true);

        try {
            const numericAmount = parseInt(amount.replace(/\s/g, ""));

            const payload = {
                id: paymentData.id,
                branchId: Number(branchId),
                amount: numericAmount,
                description: description.trim() || undefined,
            };

            await updatePayment(payload).unwrap();

            toast.success("To'lov muvaffaqiyatli tahrirlandi!", {
                icon: <CheckCircle className="h-5 w-5 text-green-500" />,
                position: "top-right",
            });
            refetch();
            onClose();
        } catch (error: any) {
            console.error("Payment update error:", error);
            toast.error(
                error?.data?.message || "To'lovni tahrirlashda xatolik yuz berdi",
                {
                    position: "top-right",
                }
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (open && paymentData) {
            setAmount(
                paymentData.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")
            );
            setDescription(paymentData.description || "");
        }
    }, [open, paymentData]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100">
                                <DollarSign className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-semibold">
                                    To'lovni tahrirlash
                                </DialogTitle>
                                <DialogDescription className="text-sm text-gray-500">
                                    {studentName}
                                </DialogDescription>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-5 py-2">
                    <div className="space-y-2">
                        <Label htmlFor="amount">Summa</Label>
                        <div className="relative">
                            <Input
                                id="amount"
                                type="text"
                                value={amount}
                                onChange={handleAmountChange}
                                placeholder="Masalan: 1 000 000"
                                className="pl-12 text-lg"
                                disabled={isSubmitting || isUpdatingPayment}
                            />
                            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                <DollarSign className="h-5 w-5 text-gray-400" />
                            </div>
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                so'm
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Izoh (ixtiyoriy)</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="To'lov haqida qo'shimcha ma'lumot..."
                            rows={3}
                            disabled={isSubmitting || isUpdatingPayment}
                        />
                    </div>
                </div>

                <div className="flex gap-3 pt-4 border-t">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="flex-1"
                        disabled={isSubmitting || isUpdatingPayment}>
                        Bekor qilish
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="flex-1 bg-purple-600 hover:bg-purple-700"
                        disabled={
                            isSubmitting ||
                            isUpdatingPayment ||
                            !amount ||
                            parseInt(amount.replace(/\s/g, "")) <= 0
                        }>
                        {isSubmitting || isUpdatingPayment ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saqlanmoqda...
                            </>
                        ) : (
                            "Saqlash"
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
