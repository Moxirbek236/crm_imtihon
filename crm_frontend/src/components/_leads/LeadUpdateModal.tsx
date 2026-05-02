import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useUpdateLidMutation, useGetAllLidFromsQuery } from "@/features/leads/leadsApi";
import { toast } from "sonner";
import type { LidItem } from "@/features/leads/leads.types";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
    lead?: (LidItem & { sectionId?: number; lidFromId?: number; lidFrom?: { id: number } }) | null;
    open: boolean;
    onClose: () => void;
}

const LeadUpdateModal = ({ lead, open, onClose }: Props) => {
    const { branchId } = useAuth();
    const [updateLid, { isLoading }] = useUpdateLidMutation();

    const { data: lidFromsData } = useGetAllLidFromsQuery(branchId!, {
        skip: !branchId || !open,
    });
    const lidFroms = lidFromsData?.data ?? [];

    // Also need all sections if we want to allow moving lead between sections
    // For now, we'll just show the current section if we don't have a list of all sections
    // But since the curl had lidSectionId, let's assume it's editable.
    // In LeadsKanban, we have groups and sections.
    // To keep it simple and match the curl, I'll add the lidFromId select first.

    const [form, setForm] = useState({
        name: "",
        phone: "",
        description: "",
        lidFromId: "",
        lidSectionId: "",
    });

    useEffect(() => {
        setForm({
            name: lead?.name ?? "",
            phone: lead?.phone ?? "",
            description: lead?.description ?? "",
            lidFromId: lead?.lidFromId
                ? String(lead.lidFromId)
                : lead?.lidFrom?.id
                    ? String(lead.lidFrom.id)
                    : "",
            lidSectionId: lead?.sectionId ? String(lead.sectionId) : "",
        });
    }, [lead, open]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!lead?.id || !branchId) return;
        try {
            await updateLid({
                id: lead.id,
                branchId,
                name: form.name,
                phone: form.phone,
                description: form.description || undefined,
                lidFromId: form.lidFromId ? Number(form.lidFromId) : undefined,
                lidSectionId: form.lidSectionId ? Number(form.lidSectionId) : undefined,
            }).unwrap();
            toast.success("Lid muvaffaqiyatli yangilandi");
            onClose();
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>Lidni tahrirlash</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                    <div className="space-y-1">
                        <Label htmlFor="name">Ism familiya</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="Ism familiyani kiriting"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="phone">Telefon</Label>
                        <Input
                            id="phone"
                            name="phone"
                            placeholder="+998 XX XXX XX XX"
                            value={form.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="space-y-1">
                        <Label>Qaerdan</Label>
                        <Select
                            value={form.lidFromId}
                            onValueChange={(val) => handleSelectChange("lidFromId", val)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Manba tanlang" />
                            </SelectTrigger>
                            <SelectContent className="z-[99999]">
                                {lidFroms.map((lf) => (
                                    <SelectItem key={lf.id} value={String(lf.id)}>
                                        {lf.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="description">Izoh</Label>
                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Izoh yozing..."
                            value={form.description}
                            onChange={handleChange}
                            rows={3}
                        />
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Bekor
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-main hover:bg-main/90 text-white"
                        >
                            {isLoading ? "Saqlanmoqda..." : "Saqlash"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default LeadUpdateModal;
