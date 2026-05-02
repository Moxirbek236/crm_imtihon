import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";

export default function GroupDeleteConfirmModal({
    open,
    onClose,
    onConfirm,
    groupName,
    isLoading,
}: {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    groupName: string;
    isLoading?: boolean;
}) {
    useEffect(() => {
        const closeOnEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        if (open) document.addEventListener("keydown", closeOnEsc);
        return () => document.removeEventListener("keydown", closeOnEsc);
    }, [open, onClose]);

    if (!open) return null;

    return createPortal(
        <div
            className="fixed inset-0 !z-[9999] flex items-center justify-center"
            onClick={onClose}>
            {/* Overlay */}
            <div className="absolute inset-0 bg-[#0C111D]/40 backdrop-blur-sm" />

            {/* Modal */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative bg-white rounded-xl shadow-lg max-w-[420px] w-full p-6 transform transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                    <div className="gap-3">
                        <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
                            <Trash2 size={24} className="text-red-600" />
                        </div>
                        <div>
                            <h2 className="text-lg text-black mb-[5px] font-semibold">
                                Guruhni butunlay o'chirish
                            </h2>
                            <p className="text-sm text-gray-500">
                                <span className="font-medium text-black underline">
                                    {groupName}
                                </span>{" "}
                                guruhni butunlay o'chirishni xohlaysizmi?
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex justify-between gap-3 mt-6">
                    <Button
                        onClick={onClose}
                        variant="outline"
                        className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50">
                        Cancel
                    </Button>

                    <Button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow">
                        {isLoading ? "O'chirilmoqda..." : "OK"}
                    </Button>
                </div>
            </div>
        </div>,
        document.body
    );
}
