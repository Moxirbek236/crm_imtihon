import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FiAlertTriangle } from "react-icons/fi";
import { useDeleteLidGroupMutation } from "@/features/leads/leadsApi";
import { toast } from "sonner";
import type { LidGroup } from "@/features/leads/leads.types";

interface Props {
    open: boolean;
    onClose: () => void;
    group: LidGroup | null;
}

const LidGroupDeleteModal = ({ open, onClose, group }: Props) => {
    const [deleteGroup, { isLoading }] = useDeleteLidGroupMutation();

    const handleDelete = async () => {
        if (!group) return;
        try {
            await deleteGroup(group.id).unwrap();
            toast.success("Guruh o'chirildi");
            onClose();
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
            <DialogContent className="sm:max-w-[400px] p-6 lg:p-8 rounded-2xl bg-white border-0 shadow-2xl [&>button]:hidden text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
                    <FiAlertTriangle size={28} className="text-red-500" />
                </div>

                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Guruhni o'chirish
                </h3>

                <div className="text-[14px] text-gray-500 mb-8 max-w-[280px]">
                    Siz chindan ham <span className="font-semibold text-gray-700">{group?.name}</span> guruhini o'chirmoqchimisiz? Ushbu amalni ortga qaytarib bo'lmaydi.
                </div>

                <div className="flex gap-3 w-full">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onClose}
                        className="flex-1 h-12 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium rounded-xl"
                    >
                        Bekor qilish
                    </Button>
                    <Button
                        type="button"
                        onClick={handleDelete}
                        disabled={isLoading}
                        className="flex-1 h-12 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl border-0"
                    >
                        {isLoading ? "O'chirilmoqda..." : "Ha, o'chirish"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
export default LidGroupDeleteModal;
