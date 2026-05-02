import { useState } from "react";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Calculator, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useAdjustDebtMutation } from "@/features/payment/paymentApi";

interface DebtAdjustModalProps {
    open: boolean;
    onClose: () => void;
    refetch: () => void;
    branchId: number;
    studentId: number;
    groupId: number;
    studentName?: string;
    monthData: {
        monthId: number;
        year: number;
        monthName: { uz: string; ru: string; en: string };
        debtMoney?: number;
        mustPaymentMoney?: number;
        paidMoney?: number;
    };
}

export default function DebtAdjustModal({
    open,
    onClose,
    branchId,
    studentId,
    groupId,
    studentName,
    monthData,
    refetch,
}: DebtAdjustModalProps) {
    const formatNumber = (val: string | number) => {
        if (typeof val === "undefined" || val === null) return "";
        let value = String(val).replace(/\D/g, "");
        return value.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    };

    const currentMustPayment = monthData?.mustPaymentMoney || 0;
    const paidAmount = monthData?.paidMoney || 0;
    const currentDebt = monthData?.debtMoney || 0;

    const [amount, setAmount] = useState<string>(
        monthData?.mustPaymentMoney !== undefined ? formatNumber(monthData.mustPaymentMoney) : ""
    );
    const [description, setDescription] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const [adjustDebt, { isLoading: isAdjusting }] = useAdjustDebtMutation();

    const numericNewMustPayment = amount !== "" ? parseInt(amount.replace(/\s/g, "")) || 0 : -1;
    // To'lanishi kerak bo'lgan yangi summaga qarab, yangi qarz kelib chiqadi (bunda to'langan summa kamaytiriladi)
    const calculatedNewDebt = numericNewMustPayment >= 0 ? numericNewMustPayment - paidAmount : currentDebt;

    // Farq qancha ekanini aniqlaymiz, qarzni xuddi shu farqqa ko'tarib/tushiramiz
    const difference = calculatedNewDebt - currentDebt;
    const adjustType: "INCREASE" | "DECREASE" = difference >= 0 ? "INCREASE" : "DECREASE";
    const adjustAmount = Math.abs(difference);
    const isUnchanged = numericNewMustPayment >= 0 && numericNewMustPayment === currentMustPayment;

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/\D/g, "");
        // allow '0' explicitly
        const formatted = raw === "" ? "" : parseInt(raw, 10).toLocaleString("us-US").replace(/,/g, " ");
        setAmount(formatted);
    };

    const handleSubmit = async () => {
        if (numericNewMustPayment < 0) {
            toast.error("Iltimos, yangi summani kiriting");
            return;
        }

        if (isUnchanged) {
            toast.info("Summa o'zgartirilmadi");
            onClose();
            return;
        }

        setIsSubmitting(true);

        try {
            const payload = {
                branchId: Number(branchId),
                studentId: Number(studentId),
                groupId: Number(groupId),
                monthId: Number(monthData.monthId),
                year: Number(monthData.year),
                amount: adjustAmount,
                type: adjustType,
                description: description.trim() || undefined,
            };

            await adjustDebt(payload).unwrap();

            toast.success(
                adjustType === "INCREASE"
                    ? `Qarz ${adjustAmount.toLocaleString()} so'mga oshirildi!`
                    : `Qarz ${adjustAmount.toLocaleString()} so'mga kamaytirildi!`,
                { icon: <CheckCircle className="h-5 w-5 text-green-500" />, position: "top-right" }
            );
            refetch();
            onClose();
        } catch (error: any) {
            console.error("Debt adjust error:", error);
            toast.error(
                error?.data?.message || "Qarzni o'zgartirishda xatolik yuz berdi",
                { position: "top-right" }
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100">
                            <Calculator className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                            <DialogTitle>Qarzni tahrirlash</DialogTitle>
                            <DialogDescription>
                                {studentName} • {monthData?.monthName?.uz} {monthData?.year}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    {/* Current info */}
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-200">
                        <span className="text-sm text-gray-600">Jami to'lanishi kerak bo'lgan summa:</span>
                        <span className="text-sm font-bold text-gray-800">
                            {currentMustPayment.toLocaleString()} so'm
                        </span>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="amount">Yangi to'lanishi kerak bo'lgan summa (Jami)</Label>
                        <div className="relative">
                            <Input
                                id="amount"
                                type="text"
                                value={amount}
                                onChange={handleAmountChange}
                                placeholder="0 — bepul, boshqa son — yangi summa"
                                className="pl-3 pr-12 text-lg"
                                disabled={isSubmitting || isAdjusting}
                            />
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                                so'm
                            </div>
                        </div>
                    </div>

                    {/* Live preview of the change */}
                    {numericNewMustPayment >= 0 && !isUnchanged && (
                        <div className={`flex flex-col gap-1.5 px-3 py-2.5 rounded-lg border ${adjustType === "DECREASE"
                            ? "bg-green-50 border-green-200"
                            : "bg-orange-50 border-orange-200"
                            }`}>
                            <span className={`text-[13px] font-medium ${adjustType === "DECREASE" ? "text-green-700" : "text-orange-700"
                                }`}>
                                {adjustType === "DECREASE"
                                    ? `↓ Qarz summasi ${adjustAmount.toLocaleString()} so'mga kamayadi`
                                    : `↑ Qarz summasi ${adjustAmount.toLocaleString()} so'mga oshadi`
                                }
                            </span>
                            <span className={`text-[14px] font-bold ${calculatedNewDebt <= 0 ? "text-green-700" : "text-red-600"
                                }`}>
                                Natija: Qarz {calculatedNewDebt.toLocaleString()} so'm bo'ladi
                            </span>
                        </div>
                    )}
                    {isUnchanged && (
                        <div className="flex items-center px-3 py-2 rounded-lg bg-gray-50 border border-gray-200">
                            <span className="text-sm text-gray-500">O'zgartirilmadi</span>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="description">Izoh</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Nima sababdan qarz o'zgartirilmoqda?"
                            rows={3}
                            disabled={isSubmitting || isAdjusting}
                        />
                    </div>
                </div>

                <div className="flex gap-3 pt-4 justify-end border-t">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isSubmitting || isAdjusting}>
                        Bekor qilish
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="bg-blue-600 hover:bg-blue-700"
                        disabled={
                            isSubmitting ||
                            isAdjusting ||
                            numericNewMustPayment < 0 ||
                            isUnchanged
                        }>
                        {isSubmitting || isAdjusting ? (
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
