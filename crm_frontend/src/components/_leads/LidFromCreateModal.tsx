import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useCreateLidFromMutation } from "@/features/leads/leadsApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { FiX, FiList } from "react-icons/fi";
import modalArrow from "@/assets/images/modal.arrow.svg";

interface Props {
    open: boolean;
    onClose: () => void;
}

const LidFromCreateModal = ({ open, onClose }: Props) => {
    const { branchId } = useAuth();
    const [createLidFrom, { isLoading }] = useCreateLidFromMutation();
    const [title, setTitle] = useState("");

    const resetForm = () => {
        setTitle("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!branchId) return;
        if (!title.trim()) {
            toast.error("Manba nomini kiriting");
            return;
        }

        try {
            await createLidFrom({ branchId, title: title.trim() }).unwrap();
            toast.success("Manba muvaffaqiyatli qo'shildi");
            resetForm();
            onClose();
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) { resetForm(); onClose(); } }}>
            <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden border-0 shadow-xl rounded-2xl bg-white [&>button]:hidden z-[999999]">
                {/* Header with SVG decoration */}
                <div className="relative">
                    <img
                        src={modalArrow}
                        alt=""
                        className="absolute top-0 left-0 w-[140px] h-[140px] pointer-events-none"
                    />

                    <button
                        type="button"
                        onClick={() => { resetForm(); onClose(); }}
                        className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FiX size={20} />
                    </button>

                    <div
                        className="absolute z-20"
                        style={{ top: 7, left: 7 }}
                    >
                    </div>

                    <div className="pt-[88px] px-4 ">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Yangi manba qo'shish
                        </h2>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="px-4 pb-6 space-y-4">
                    <div className="space-y-1.5 mt-2">
                        <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                            Manba nomi
                        </Label>
                        <Input
                            id="title"
                            placeholder="Masalan: Instagram, Telegram..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="h-11 rounded-lg border-gray-200 focus:border-main focus:ring-1 focus:ring-main"
                            required
                        />
                    </div>

                    <div className="flex gap-3 pt-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => { resetForm(); onClose(); }}
                            className="flex-1 h-11 rounded-lg border-gray-200 text-gray-700 font-medium hover:bg-gray-50"
                        >
                            Bekor qilish
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 h-11 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-medium"
                        >
                            {isLoading ? "Saqlanmoqda..." : "Saqlash"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default LidFromCreateModal;
