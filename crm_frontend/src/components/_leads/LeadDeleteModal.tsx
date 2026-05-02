import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FiAlertTriangle } from "react-icons/fi";
import { useDeleteLidMutation } from "@/features/leads/leadsApi";
import { toast } from "sonner";
import type { LidItem } from "@/features/leads/leads.types";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
    lead?: LidItem | null;
    open: boolean;
    onClose: () => void;
}

const LeadDeleteModal = ({ lead, open, onClose }: Props) => {
    const [deleteLid, { isLoading }] = useDeleteLidMutation();
    const { branchId } = useAuth();

    const handleDelete = async () => {
        if (!lead?.id || !branchId) return;
        try {
            await deleteLid({ branchId, id: lead.id }).unwrap();
            toast.success("Lid o'chirildi");
            onClose();
        } catch {
            toast.error("O'chirishda xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[380px]">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                            <FiAlertTriangle className="text-red-500" size={20} />
                        </div>
                        <DialogTitle className="text-base font-semibold text-gray-900">
                            Lidni o'chirish
                        </DialogTitle>
                    </div>
                    <DialogDescription className="text-sm text-gray-500 mt-1">
                        {lead?.name ? (
                            <>
                                <span className="font-medium text-gray-700">{lead.name}</span> ni
                                o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.
                            </>
                        ) : (
                            "Bu lidni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi."
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex gap-3 justify-end pt-2">
                    <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                        Bekor qilish
                    </Button>
                    <Button
                        type="button"
                        disabled={isLoading}
                        onClick={handleDelete}
                        className="bg-red-500 hover:bg-red-600 text-white"
                    >
                        {isLoading ? "O'chirilmoqda..." : "O'chirish"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default LeadDeleteModal;
