import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FiX } from "react-icons/fi";
import { useState, useEffect } from "react";
import { useUpdateLidGroupMutation } from "@/features/leads/leadsApi";
import { toast } from "sonner";
import type { LidGroup } from "@/features/leads/leads.types";

interface Props {
    open: boolean;
    onClose: () => void;
    group: LidGroup | null;
}

const LidGroupUpdateModal = ({ open, onClose, group }: Props) => {
    const [name, setName] = useState("");
    const [updateGroup, { isLoading }] = useUpdateLidGroupMutation();

    useEffect(() => {
        if (open && group) {
            setName(group.name);
        }
    }, [open, group]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !group) return;
        try {
            await updateGroup({ id: group.id, branchId: group.branchId, name: name.trim() }).unwrap();
            toast.success("Guruh muvaffaqiyatli tahrirlandi");
            onClose();
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
            <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden border-0 shadow-xl rounded-2xl bg-white [&>button]:hidden">
                <div className="relative pt-5 px-5 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Guruhni tahrirlash
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="px-5 pb-5 pt-4 space-y-5">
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
                            onClick={onClose}
                            className="flex-1 h-11 rounded-lg border-gray-200 text-gray-700 font-medium hover:bg-gray-50 bg-white"
                        >
                            Bekor qilish
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 h-11 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-medium shadow-none"
                        >
                            {isLoading ? "Saqlanmoqda..." : "Saqlash"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
export default LidGroupUpdateModal;
