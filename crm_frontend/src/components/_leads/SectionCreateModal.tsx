import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FiX } from "react-icons/fi";
import { useState } from "react";
import { useCreateLidGroupSectionMutation } from "@/features/leads/leadsApi";
import { toast } from "sonner";

interface Props {
    open: boolean;
    onClose: () => void;
    lidGroupId: number;
    branchId: number;
}

const SectionCreateModal = ({ open, onClose, lidGroupId, branchId }: Props) => {
    const [name, setName] = useState("");
    const [createSection, { isLoading }] = useCreateLidGroupSectionMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        try {
            await createSection({ branchId, lidGroupId, name: name.trim() }).unwrap();
            toast.success("Section muvaffaqiyatli yaratildi");
            setName("");
            onClose();
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) { setName(""); onClose(); } }}>
            <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden border-0 shadow-xl rounded-2xl bg-white [&>button]:hidden">
                <div className="relative pt-5 px-5 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Bo'lim yaratish
                    </h2>
                    <button
                        type="button"
                        onClick={() => { setName(""); onClose(); }}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="px-5 pb-5 pt-4 space-y-5">
                    <div className="space-y-1.5">
                        <Label htmlFor="section-name" className="text-sm font-medium text-gray-700">
                            Nomi
                        </Label>
                        <Input
                            id="section-name"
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
                            className="flex-1 h-11 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-medium shadow-none"
                        >
                            {isLoading ? "Yaratilmoqda..." : "Yaratish"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default SectionCreateModal;
