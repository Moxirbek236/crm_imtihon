import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useToggleEmployeeStatusMutation } from "@/features/employees/employeesApi";

export default function EmployeeRestore({ employeeId }: { employeeId: number }) {
    const [open, setOpen] = useState(false);
    const [show, setShow] = useState(false);
    const [toggleEmployeeStatus, { isLoading }] = useToggleEmployeeStatusMutation();

    const handleOpen = () => {
        setOpen(true);
        setTimeout(() => setShow(true), 10);
    };

    const handleClose = () => {
        setShow(false);
        setTimeout(() => setOpen(false), 300);
    };

    const handleRestore = async () => {
        try {
            await toggleEmployeeStatus(employeeId).unwrap();
            handleClose();
            toast.success("Muvaffaqiyatli tiklandi");
        } catch (error) {
            console.error("Restore error:", error);
            toast.error("Tiklashda xato yuz berdi");
        }
    };

    useEffect(() => {
        const closeOnEsc = (e: KeyboardEvent) =>
            e.key === "Escape" && handleClose();
        if (open) document.addEventListener("keydown", closeOnEsc);
        return () => document.removeEventListener("keydown", closeOnEsc);
    }, [open]);

    return (
        <>
            <button
                onClick={handleOpen}
                title="Arxivdan chiqarish"
                className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                <RefreshCw size={18} className="text-green-600" />
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div
                        onClick={handleClose}
                        className={`absolute inset-0 bg-black transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
                            }`}
                    />

                    <div
                        className={`relative bg-white rounded-xl shadow-lg max-w-[352px] w-full p-6 z-50 transform transition-all duration-300 ${show
                                ? "opacity-100 scale-100 translate-y-0"
                                : "opacity-0 scale-95 -translate-y-4"
                            }`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="gap-3">
                                <div className="w-12 h-12 mb-[20px] rounded-full bg-green-100 flex items-center justify-center">
                                    <RefreshCw size={24} className="text-green-600" />
                                </div>
                                <div>
                                    <h2 className="text-lg text-black mb-[5px] font-semibold">
                                        Xodimni tiklash
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Bu xodimni arxivdan chiqarib faollashtirishni istaysizmi?
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={handleClose}
                                className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button
                                onClick={handleClose}
                                variant="outline"
                                className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50">
                                Bekor qilish
                            </Button>

                            <Button
                                onClick={handleRestore}
                                disabled={isLoading}
                                className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-green-600 hover:bg-green-700 shadow">
                                {isLoading ? "Tiklanmoqda..." : "Tiklash"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
