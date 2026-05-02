import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FiX, FiLayers } from "react-icons/fi";
import { useState } from "react";
import modalArrow from "@/assets/images/modal.arrow.svg";
import { useCreateLidGroupMutation } from "@/features/leads/leadsApi";
import { toast } from "sonner";
import { LuPlus } from "react-icons/lu";

interface Props {
    open: boolean;
    onClose: () => void;
    branchId: number;
}

const GroupCreateModal = ({ open, onClose, branchId }: Props) => {
    const [name, setName] = useState("");
    const [createGroup, { isLoading }] = useCreateLidGroupMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        try {
            await createGroup({ branchId, name: name.trim() }).unwrap();
            toast.success("Guruh muvaffaqiyatli yaratildi");
            setName("");
            onClose();
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) { setName(""); onClose(); } }}>
            <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden border-0 shadow-xl rounded-2xl bg-white [&>button]:hidden">
                <div className="relative">
                    <img
                        src={modalArrow}
                        alt=""
                        className="absolute top-0 left-0 w-[140px] h-[140px] pointer-events-none"
                    />

                    <button
                        type="button"
                        onClick={() => { setName(""); onClose(); }}
                        className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FiX size={20} />
                    </button>

                    <div className="absolute z-20" style={{ top: 24, left: 24 }}>
                        <div className="w-12 h-12 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-700 shadow-sm">
                            <FiLayers size={22} />
                        </div>
                    </div>

                    <div className="pt-[92px] px-6">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Guruh yaratish
                        </h2>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="px-6 pb-6 pt-5 space-y-6">
                    <div className="space-y-1.5">
                        <Label htmlFor="group-name" className="text-sm font-medium text-gray-700">
                            Nomi
                        </Label>
                        <Input
                            id="group-name"
                            name="name"
                            placeholder="Ma'lumotni kiriting"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="h-11 rounded-lg border-gray-200 focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]"
                            required
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => { setName(""); onClose(); }}
                            className="flex-1 h-11 rounded-lg border-gray-200 text-gray-700 font-medium hover:bg-gray-50 bg-white"
                        >
                            Bekor qilish
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 h-11 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-medium shadow-none cursor-pointer"
                        >
                            {isLoading ? "Yaratilmoqda..." : "Yaratish"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default GroupCreateModal;
