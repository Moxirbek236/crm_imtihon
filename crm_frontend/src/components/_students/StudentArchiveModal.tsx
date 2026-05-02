import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { useUpdateStudentsStatusMutation } from "@/features/student/studentApi";
import { toast } from "sonner";

interface StudentArchiveModalProps {
    studentId: number | null;
    studentName: string | null;
    open: boolean;
    setOpen: (open: boolean) => void;
    onSuccess?: () => void;
}

export default function StudentArchiveModal({
    studentId,
    studentName,
    open,
    setOpen,
    onSuccess,
}: StudentArchiveModalProps) {
    const [archiveStudent, { isLoading }] = useUpdateStudentsStatusMutation();

    const handleClose = () => {
        setOpen(false);
    };

    const handleArchive = async () => {
        if (!studentId) return;

        try {
            await archiveStudent(studentId).unwrap();
            setOpen(false);
            toast.success("Talaba muvaffaqiyatli arxivlandi");
            if (onSuccess) onSuccess();
        } catch (error: any) {
            console.error("Arxivlashda xato:", error);
            const message = error?.data?.message || "Xatolik yuz berdi";
            toast.error(message);
        }
    };

    useEffect(() => {
        const closeOnEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") handleClose();
        };
        if (open) {
            document.addEventListener("keydown", closeOnEsc);
        }
        return () => document.removeEventListener("keydown", closeOnEsc);
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                onClick={handleClose}
                className="absolute inset-0 bg-black/40 transition-opacity"
            />

            <div className="relative bg-white rounded-xl shadow-lg max-w-[352px] w-full p-6 z-50 transform transition-all">
                <img
                    className="absolute top-[5px] left-[5px] w-[200px]"
                    src={DeleteLogo}
                    alt="Delete"
                />

                <div className="flex justify-between items-start mb-4">
                    <div className="gap-3">
                        <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
                            <Trash2 size={24} className="text-red-600" />
                        </div>
                        <div>
                            <h2 className="text-lg text-black mb-[5px] font-semibold">
                                Talabani arxivlash
                            </h2>
                            <p className="text-sm text-gray-500">
                                <span className="font-medium">{studentName}</span> nomli
                                talabani o'chirishni istaysizmi?{" "}
                                <span>U arxivga tushadi.</span>
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <Button
                        onClick={handleClose}
                        variant="outline"
                        disabled={isLoading}
                        className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50"
                    >
                        Bekor qilish
                    </Button>

                    <Button
                        onClick={handleArchive}
                        disabled={isLoading}
                        className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow disabled:opacity-50"
                    >
                        {isLoading ? "Arxivlanmoqda..." : "Arxivlash"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
