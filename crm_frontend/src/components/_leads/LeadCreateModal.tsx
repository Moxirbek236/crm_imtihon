import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useCreateLidMutation, useGetAllLidFromsQuery } from "@/features/leads/leadsApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { FiUserPlus, FiTrash2, FiX, FiPlus } from "react-icons/fi";
import modalArrow from "@/assets/images/modal.arrow.svg";
import LidFromCreateModal from "./LidFromCreateModal";

interface Props {
    open: boolean;
    onClose: () => void;
    lidSectionId?: number;
}

const LeadCreateModal = ({ open, onClose, lidSectionId }: Props) => {
    const { branchId } = useAuth();
    const [createLid, { isLoading }] = useCreateLidMutation();

    // Load real lid-from sources
    const { data: lidFromsData } = useGetAllLidFromsQuery(branchId!, {
        skip: !branchId || !open,
    });
    const lidFroms = lidFromsData?.data ?? [];

    const [form, setForm] = useState({
        name: "",
        phone: "",
        lidFromId: "",
        description: "",
    });

    const [isLidFromModalOpen, setIsLidFromModalOpen] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleClearSource = () => {
        setForm((prev) => ({ ...prev, lidFromId: "" }));
    };

    const resetForm = () => {
        setForm({ name: "", phone: "", lidFromId: "", description: "" });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!branchId) return;
        if (!lidSectionId) {
            toast.error("Bo'lim tanlanmagan");
            return;
        }
        try {
            await createLid({
                branchId,
                lidSectionId,
                lidFromId: form.lidFromId ? Number(form.lidFromId) : undefined,
                name: form.name,
                phone: form.phone.startsWith("+998") ? form.phone : `+998${form.phone}`,
                description: form.description || undefined,
            }).unwrap();
            toast.success("Lid muvaffaqiyatli qo'shildi");
            resetForm();
            onClose();
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) { resetForm(); onClose(); } }}>
            <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-0 shadow-xl rounded-2xl bg-white [&>button]:hidden">
                {/* Header with SVG decoration */}
                <div className="relative">
                    {/* SVG circles decoration - top left */}
                    <img
                        src={modalArrow}
                        alt=""
                        className="absolute top-0 left-0 w-[140px] h-[140px] pointer-events-none"
                    />

                    {/* Close button - top right */}
                    <button
                        type="button"
                        onClick={() => { resetForm(); onClose(); }}
                        className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FiX size={20} />
                    </button>

                    {/* Icon circle */}
                    <div
                        className="absolute z-20"
                        style={{ top: 7, left: 7 }}
                    >
                        <div className="w-12 h-12 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-700 shadow-sm">
                            <FiUserPlus size={22} />
                        </div>
                    </div>

                    {/* Title */}
                    <div className="pt-[88px] px-4 ">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Yangi lid yaratish
                        </h2>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="px-4 pb-6 space-y-4">
                    {/* Name */}
                    <div className="space-y-1.5">
                        <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                            Ismi
                        </Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="Ma'lumotni kiriting"
                            value={form.name}
                            onChange={handleChange}
                            className="h-11 rounded-lg border-gray-200 focus:border-main focus:ring-1 focus:ring-main"
                            required
                        />
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                        <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                            Telefon raqam
                        </Label>
                        <div className="flex rounded-lg border border-gray-200 overflow-hidden focus-within:border-main focus-within:ring-1 focus-within:ring-main">
                            <div className="flex items-center justify-center px-3 bg-white border-r border-gray-200 text-gray-600 text-sm font-medium whitespace-nowrap">
                                +998
                            </div>
                            <Input
                                id="phone"
                                name="phone"
                                placeholder="33 408-28-08"
                                value={form.phone}
                                onChange={handleChange}
                                className="h-11 border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none"
                                required
                            />
                        </div>
                    </div>

                    {/* Source (Qaerdan) — loaded from lid-from API */}
                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium text-gray-700">Qaerdan</Label>
                        <div className="flex gap-2 items-center">
                            <Select
                                value={form.lidFromId}
                                onValueChange={(val) => handleSelectChange("lidFromId", val)}
                            >
                                <SelectTrigger className="h-11 rounded-lg border-gray-200 focus:border-main focus:ring-1 focus:ring-main w-full">
                                    <SelectValue placeholder="Manba tanlang" className="text-gray-400" />
                                </SelectTrigger>
                                <SelectContent className="z-[99999]">
                                    {lidFroms.map((lf) => (
                                        <SelectItem key={lf.id} value={String(lf.id)}>
                                            {lf.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <button
                                type="button"
                                onClick={() => setIsLidFromModalOpen(true)}
                                className="w-11 h-11 cursor-pointer flex items-center justify-center text-[#7C3AED] hover:text-white rounded-lg border border-gray-200 bg-white hover:bg-[#7C3AED] hover:border-[#7C3AED] transition-colors flex-shrink-0"
                            >
                                <FiPlus size={22} />
                            </button>
                            <button
                                type="button"
                                onClick={handleClearSource}
                                className="w-11 h-11 cursor-pointer flex items-center justify-center text-gray-400 hover:text-red-500 rounded-lg border border-gray-200 bg-white hover:bg-red-50 transition-colors flex-shrink-0"
                            >
                                <FiTrash2 size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Description (Izoh) */}
                    <div className="space-y-1.5">
                        <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                            Izoh
                        </Label>
                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Izoh kiriting..."
                            value={form.description}
                            onChange={handleChange}
                            rows={4}
                            className="resize-none rounded-lg border-gray-200 focus:border-main focus:ring-1 focus:ring-main"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-1">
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
                            {isLoading ? "Yuborilmoqda..." : "Yuborish"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
            {/* Create Lead Source modal attached inside or alongside this modal */}
            <LidFromCreateModal
                open={isLidFromModalOpen}
                onClose={() => setIsLidFromModalOpen(false)}
            />
        </Dialog>
    );
};

export default LeadCreateModal;
