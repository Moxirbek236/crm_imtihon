import Delete from "../../svg/Delete";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Trash2 } from "lucide-react";
import { DeleteLogo } from "@/assets";
import { Alert } from "../../ui/Alert";
import { useDeleteCourseMutation } from "@/features/courses/courseApi";
import { toast } from "sonner";

interface RoomDeleteProps {
    courseId: number;
    courseName?: string;
}

export default function CourseDelete({ courseId, courseName }: RoomDeleteProps) {
    const [open, setOpen] = useState(false);
    const [show, setShow] = useState(false);

    // 🔹 RTK Query mutation
    const [deleteCourse, { isLoading }] = useDeleteCourseMutation();

    const handleOpen = (e: React.MouseEvent) => {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => setShow(true), 10);
    };

    const handleClose = () => {
        setShow(false);
        setTimeout(() => setOpen(false), 300);
    };

    const handleDelete = async () => {
        try {
            await deleteCourse(courseId).unwrap();
            handleClose();
            toast.success("Xona ochirildi");

        } catch (err) {
            console.error("Delete room error:", err);
            toast.error(`Xona ${JSON.stringify(err)}`);
        }
    };

    useEffect(() => {
        const closeOnEsc = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
        if (open) document.addEventListener("keydown", closeOnEsc);
        return () => document.removeEventListener("keydown", closeOnEsc);
    }, [open]);

    return (
        <>
            <button onClick={handleOpen} className="text-[black]">
                <Delete color={"#475467"} />
            </button>

            {open &&
                createPortal(
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
                        {/* Overlay */}
                        <div
                            onClick={handleClose}
                            className={`absolute inset-0 bg-[#0C111D] transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
                                }`}
                        />

                        {/* Modal */}
                        <div
                            className={`relative bg-white rounded-xl shadow-lg max-w-[420px] w-full h-[260px] p-6 transform transition-all duration-300 ${show
                                ? "opacity-100 scale-100 translate-y-0"
                                : "opacity-0 scale-95 -translate-y-4"
                                }`}
                        >
                            <img
                                className="absolute top-[5px] left-[5px] w-[200px]"
                                src={DeleteLogo}
                                alt="Delete Logo"
                            />

                            <div className="flex justify-between items-start mb-4">
                                <div className="gap-3">
                                    <div className="w-12 h-12 mb-[20px] rounded-full bg-red-100 flex items-center justify-center">
                                        <Trash2 size={24} className="text-red-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg text-black mb-[5px] font-semibold">
                                            Xonani o‘chirish
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            Bu xonani o‘chirishni istaysizmi?{" "}
                                            <span className="font-medium text-black underline">
                                                {courseName || `ID: ${courseId}`}
                                            </span>{" "}
                                            Ishonchingiz komilmi? U arxivga tushadi.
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

                            <div className="flex justify-between gap-3 mt-6">
                                <Button
                                    onClick={handleClose}
                                    variant="outline"
                                    className="border rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[150px] h-[44px] hover:bg-gray-50"
                                >
                                    Bekor qilish
                                </Button>

                                <Button
                                    onClick={handleDelete}
                                    disabled={isLoading}
                                    className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[150px] h-[44px] bg-red-600 hover:bg-red-700 shadow"
                                >
                                    {isLoading ? "O‘chirilmoqda..." : "O‘chirish"}
                                </Button>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}
