import { useState } from "react";
import LeadUpdateModal from "./LeadUpdateModal";
import LeadDeleteModal from "./LeadDeleteModal";
import LeadCreateModal from "./LeadCreateModal";
import SectionCreateModal from "./SectionCreateModal";
import LidFromCreateModal from "./LidFromCreateModal";
import LidGroupUpdateModal from "./LidGroupUpdateModal";
import LidGroupDeleteModal from "./LidGroupDeleteModal";
import { BsThreeDotsVertical } from "react-icons/bs";
import {
    FiLock,
    FiUser,
    FiInfo,
    FiClock,
    FiUserPlus,
    FiEdit2,
    FiMessageSquare,
    FiMessageCircle,
    FiPhoneCall,
    FiLogOut,
    FiLoader,
} from "react-icons/fi";
import { LuPlus, LuMenu } from "react-icons/lu";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    useGetAllLidGroupsQuery,
    useGetLidGroupByIdQuery,
    useGetAllLidsQuery,
    useCreateLidMutation,
    useUpdateLidMutation,
    useGetAllLidFromsQuery,
} from "@/features/leads/leadsApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import type { LidItem, LidGroupSection, LidGroup } from "@/features/leads/leads.types";


// ─── Modal state ─────────────────────────────────────────────────────────────
interface EditTarget extends LidItem {
    sectionId?: number;
}

// ─── Single lead row ──────────────────────────────────────────────────────────
const LeadRowCard = ({
    lead,
    sectionId,
    onEdit,
    onDelete,
}: {
    lead: LidItem;
    sectionId: number;
    onEdit: (lead: EditTarget) => void;
    onDelete: (lead: LidItem) => void;
}) => (
    <div
        draggable
        onDragStart={(e) => {
            e.dataTransfer.setData("leadId", String(lead.id));
            e.dataTransfer.setData("fromSectionId", String(sectionId));
            e.dataTransfer.effectAllowed = "move";
        }}
        className="bg-white rounded-xl border border-gray-100 px-3 py-3 shadow-[0px_1px_2px_rgba(0,0,0,0.05)] mb-2.5 last:mb-0 cursor-grab active:cursor-grabbing active:opacity-60 transition-opacity">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0">
                    <FiUser size={16} />
                </div>
                <div>
                    <p className="text-[13px] font-medium text-gray-700 leading-tight">{lead.name}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{lead.phone}</p>
                </div>
            </div>

            <div className="flex items-center gap-1.5 text-gray-400">
                <button
                    title={lead.description || "Izoh yo'q"}
                    className="w-[26px] h-[26px] rounded-full flex items-center justify-center hover:bg-gray-50 hover:text-gray-600 transition-colors border border-gray-200"
                >
                    <FiInfo size={12} />
                </button>
                <button className="w-[26px] h-[26px] rounded-full flex items-center justify-center hover:bg-gray-50 hover:text-gray-600 transition-colors border border-gray-200">
                    <FiClock size={12} />
                </button>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="hover:text-gray-600 transition-colors p-1 ml-0.5">
                            <BsThreeDotsVertical size={14} />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[180px] p-1.5 rounded-xl z-[9999] bg-white shadow-lg border-gray-100">
                        <DropdownMenuItem
                            onClick={() => onEdit(lead)}
                            className="text-[13px] text-gray-700 flex items-center gap-3 py-2 px-3 cursor-pointer rounded-lg hover:bg-gray-50 focus:bg-gray-50"
                        >
                            <FiEdit2 size={14} className="text-gray-400" />
                            Tahrirlash
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-[13px] text-gray-700 flex items-center gap-3 py-2 px-3 cursor-pointer rounded-lg hover:bg-gray-50 focus:bg-gray-50">
                            <FiMessageSquare size={14} className="text-gray-400" />
                            SMS yuborish
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-[13px] text-gray-700 flex items-center gap-3 py-2 px-3 cursor-pointer rounded-lg hover:bg-gray-50 focus:bg-gray-50">
                            <FiMessageCircle size={14} className="text-gray-400" />
                            Izoh
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-[13px] text-gray-700 flex items-center gap-3 py-2 px-3 cursor-pointer rounded-lg hover:bg-gray-50 focus:bg-gray-50">
                            <FiPhoneCall size={14} className="text-gray-400" />
                            Qo'ng'iroq
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="text-[13px] text-red-600 flex items-center gap-3 py-2 px-3 cursor-pointer rounded-lg hover:bg-red-50 focus:bg-red-50"
                            onClick={() => onDelete(lead)}
                        >
                            <FiLogOut size={14} className="rotate-180" />
                            O'chirish
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    </div>
);

// ─── Section card (each lid-group-section) ────────────────────────────────────
const SectionCard = ({
    section,
    branchId,
    onAddLead,
    onEditSection,
    onDeleteSection,
    onEditLead,
    onDeleteLead,
    isExpanded,
    onToggleExpand,
    onMoveLid,
    isDragging,
}: {
    section: LidGroupSection;
    branchId: number;
    onAddLead: (sectionId: number) => void;
    onEditSection: (section: LidGroupSection) => void;
    onDeleteSection: (section: LidGroupSection) => void;
    onEditLead: (lead: EditTarget) => void;
    onDeleteLead: (lead: LidItem) => void;
    isExpanded: boolean;
    onToggleExpand: () => void;
    onMoveLid: (leadId: number, newSectionId: number) => void;
    isDragging: boolean;
}) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const isLocked = !isExpanded;

    const { data: lidsData, isLoading } = useGetAllLidsQuery(
        { branchId, lidSectionId: section.id },
        { skip: !branchId }
    );
    const lids = lidsData?.data ?? [];

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setIsDragOver(true);
    };

    const handleDragLeave = () => setIsDragOver(false);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const leadId = Number(e.dataTransfer.getData("leadId"));
        const fromSectionId = Number(e.dataTransfer.getData("fromSectionId"));
        if (!leadId || fromSectionId === section.id) return;
        onMoveLid(leadId, section.id);
    };

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-xl overflow-hidden bg-white shadow-sm flex flex-col border transition-all duration-200 ${isDragOver
                ? "border-[#7C3AED] shadow-[0_0_0_2px_rgba(124,58,237,0.15)] scale-[1.01]"
                : isDragging
                    ? "border-dashed border-[#C4B5FD] bg-violet-50/30"
                    : "border-gray-100"
                }`}>
            <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[14px] font-semibold text-gray-800">{section.name}</span>
                <div className="flex items-center gap-2 text-gray-400">
                    <button
                        onClick={onToggleExpand}
                        className={`hover:text-gray-600 transition-colors ${!isLocked ? 'text-[#7C3AED] cursor-pointer' : ''}`}
                        title={isLocked ? "Qulfni ochish" : "Qulflash"}
                    >
                        {isLocked ? (
                            <FiLock size={14} className="stroke-[1.5] cursor-pointer" />
                        ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 9.9-1"></path>
                            </svg>
                        )}
                    </button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="hover:text-gray-600 transition-colors p-0.5">
                                <BsThreeDotsVertical size={14} />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px] p-1.5 rounded-xl z-[9999] bg-white shadow-lg border-gray-100">
                            <DropdownMenuItem
                                onClick={() => onAddLead(section.id)}
                                className="text-[13px] text-gray-700 py-2 px-2.5 cursor-pointer rounded-lg hover:bg-gray-50 focus:bg-gray-50"
                            >
                                Lid qo'shish
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => onEditSection(section)}
                                className="text-[13px] text-gray-700 py-2 px-2.5 cursor-pointer rounded-lg hover:bg-gray-50 focus:bg-gray-50"
                            >
                                Tahrirlash
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="text-[13px] text-red-600 py-2 px-2.5 cursor-pointer rounded-lg hover:bg-red-50 focus:bg-red-50"
                                onClick={() => onDeleteSection(section)}
                            >
                                O'chirish
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {isLoading && (
                <div className="flex items-center justify-center py-4">
                    <FiLoader size={16} className="animate-spin text-gray-400" />
                </div>
            )}

            {!isLoading && lids.length > 0 && !isLocked && (
                <div className="px-3 pb-1 flex flex-col gap-2">
                    {lids.map((lead) => (
                        <LeadRowCard
                            key={lead.id}
                            lead={lead}
                            sectionId={section.id}
                            onEdit={(l) => onEditLead({ ...l, sectionId: section.id })}
                            onDelete={onDeleteLead}
                        />
                    ))}
                </div>
            )}

            {/* Footer with lead count */}
            <div className={`py-2 px-4 text-center mt-auto ${isLocked ? 'bg-[#F1F5F9]' : 'border-t border-gray-100 bg-white'}`}>
                <span className={`text-[13px] font-medium ${isLocked ? 'text-gray-800' : 'text-gray-500'}`}>
                    {isLocked ? `${lids.length}/${lids.length}` : `${lids.length} lid`}
                </span>
            </div>
        </div>
    );
};

const GroupColumn = ({
    groupId,
    branchId,
    onAddLead,
    onEditLead,
    onDeleteLead,
    onAddSection,
    inlineCreate,
    onToggleInlineCreate,
    onOpenLidFromCreate,
    onEditGroup,
    onDeleteGroup,
    onMoveLid,
    isDragging,
}: {
    groupId: number;
    branchId: number;
    onAddLead: (sectionId: number) => void;
    onEditLead: (lead: EditTarget) => void;
    onDeleteLead: (lead: LidItem) => void;
    onAddSection: (lidGroupId: number) => void;
    inlineCreate: boolean;
    onToggleInlineCreate: (open: boolean) => void;
    onOpenLidFromCreate: () => void;
    onEditGroup: () => void;
    onDeleteGroup: () => void;
    onMoveLid: (leadId: number, newSectionId: number) => void;
    isDragging: boolean;
}) => {
    const { data: groupData, isLoading } = useGetLidGroupByIdQuery(groupId);
    const group = groupData;
    const sections = group?.lidSections ?? [];

    // Track which section is explicitly expanded (unlocked)
    const [expandedSectionId, setExpandedSectionId] = useState<number | null>(null);

    // Inline quick-create form state
    const [createLid, { isLoading: creating }] = useCreateLidMutation();
    const { data: lidFromsData } = useGetAllLidFromsQuery(branchId, { skip: !inlineCreate });
    const lidFroms = lidFromsData?.data ?? [];

    const [inlineForm, setInlineForm] = useState({
        name: "",
        phone: "",
        lidSectionId: "",
        lidFromId: "",
        description: "",
    });

    const resetInline = () =>
        setInlineForm({ name: "", phone: "", lidSectionId: "", lidFromId: "", description: "" });

    const handleInlineSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inlineForm.name.trim() || !inlineForm.phone.trim()) {
            toast.error("Ism va telefon majburiy");
            return;
        }
        if (!inlineForm.lidSectionId) {
            toast.error("Bo'lim tanlang");
            return;
        }
        try {
            await createLid({
                branchId,
                lidSectionId: Number(inlineForm.lidSectionId),
                lidFromId: inlineForm.lidFromId ? Number(inlineForm.lidFromId) : undefined,
                name: inlineForm.name.trim(),
                phone: inlineForm.phone.startsWith("+998")
                    ? inlineForm.phone
                    : `+998${inlineForm.phone}`,
                description: inlineForm.description.trim() || undefined,
            }).unwrap();
            toast.success("Lid qo'shildi");
            resetInline();
            onToggleInlineCreate(false);
        } catch {
            toast.error("Xatolik yuz berdi");
        }
    };

    return (
        <div className="flex-shrink-0 w-[calc(35%-15px)] min-w-[350px] flex flex-col gap-3">
            <div className="flex items-center justify-between mb-1 px-1">
                <h3 className="text-[14px] font-medium text-gray-600 truncate">
                    {isLoading ? "..." : group?.name}
                    <span className="text-[#9CA3AF] opacity-80 font-normal ml-1 flex-shrink-0">
                        ( {sections.length} )
                    </span>
                </h3>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onAddSection(groupId)}
                        className="text-gray-500 hover:text-gray-700 p-1"
                        title="Bo'lim qo'shish"
                    >
                        <LuPlus style={{ cursor: "pointer" }} size={18} />
                    </button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="text-gray-500 hover:text-gray-700 transition-colors p-1">
                                <BsThreeDotsVertical size={16} />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px] p-1.5 rounded-xl z-[9999] bg-white shadow-lg border-gray-100">
                            <DropdownMenuItem
                                onClick={onEditGroup}
                                className="text-[13px] text-gray-700 py-2 px-2.5 cursor-pointer rounded-lg hover:bg-gray-50 focus:bg-gray-50"
                            >
                                Tahrirlash
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="text-[13px] text-red-600 py-2 px-2.5 cursor-pointer rounded-lg hover:bg-red-50 focus:bg-red-50"
                                onClick={onDeleteGroup}
                            >
                                O'chirish
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Inline quick-create form */}
            <div className="flex flex-col gap-1 transition-all duration-300 ease-in-out">
                <div
                    className={`grid transition-all duration-300 ease-in-out ${inlineCreate ? "grid-rows-[1fr] opacity-100 mb-2" : "grid-rows-[0fr] opacity-0"
                        }`}
                >
                    <div className="overflow-hidden">
                        <form
                            onSubmit={handleInlineSubmit}
                            className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm flex flex-col gap-3"
                        >
                            {/* Name */}
                            <input
                                type="text"
                                placeholder="Ism"
                                value={inlineForm.name}
                                onChange={(e) => setInlineForm((p) => ({ ...p, name: e.target.value }))}
                                className="w-full h-10 px-3 rounded-lg border border-gray-200 text-[13px] outline-none focus:border-[#7C3AED] transition-colors"
                                required
                            />

                            {/* Phone */}
                            <div className="flex rounded-lg border border-gray-200 overflow-hidden focus-within:border-[#7C3AED] transition-colors h-10">
                                <div className="flex items-center justify-center px-3 bg-white text-gray-500 text-[13px] border-r border-gray-200">
                                    +998
                                </div>
                                <input
                                    type="text"
                                    placeholder="XX XXX XX XX"
                                    value={inlineForm.phone}
                                    onChange={(e) => setInlineForm((p) => ({ ...p, phone: e.target.value }))}
                                    className="w-full h-full px-3 text-[13px] outline-none"
                                    required
                                />
                            </div>

                            {/* Qaerdan + Add source button */}
                            <div className="flex gap-2 items-center">
                                <div className="relative flex-1">
                                    <select
                                        value={inlineForm.lidFromId}
                                        onChange={(e) => setInlineForm((p) => ({ ...p, lidFromId: e.target.value }))}
                                        className="w-full h-10 pl-3 pr-8 rounded-lg border border-gray-200 text-[13px] text-gray-500 outline-none focus:border-[#7C3AED] transition-colors bg-white appearance-none"
                                    >
                                        <option value="">Qaerdan</option>
                                        {lidFroms.map((lf) => (
                                            <option key={lf.id} value={lf.id}>{lf.title}</option>
                                        ))}
                                    </select>
                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={onOpenLidFromCreate}
                                    title="Yangi manba qo'shish"
                                    className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-[#7C3AED] hover:text-white hover:bg-[#7C3AED] hover:border-[#7C3AED] transition-colors flex-shrink-0 cursor-pointer"
                                >
                                    <LuPlus size={20} />
                                </button>
                            </div>

                            {/* Bo'lim (Section) — required */}
                            <div className="relative">
                                <select
                                    value={inlineForm.lidSectionId}
                                    onChange={(e) => setInlineForm((p) => ({ ...p, lidSectionId: e.target.value }))}
                                    className="w-full h-10 pl-3 pr-8 rounded-lg border border-gray-200 text-[13px] text-gray-600 outline-none focus:border-[#7C3AED] transition-colors bg-white appearance-none"
                                    required
                                >
                                    <option value="" disabled>Bo'lim *</option>
                                    {sections.map((s) => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                        <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </span>
                            </div>

                            {/* Description */}
                            <textarea
                                placeholder="Enter a description..."
                                value={inlineForm.description}
                                onChange={(e) => setInlineForm((p) => ({ ...p, description: e.target.value }))}
                                rows={3}
                                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-[13px] text-gray-600 placeholder-gray-400 outline-none focus:border-[#7C3AED] transition-colors resize-none"
                            />

                            {/* Buttons */}
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => { resetInline(); onToggleInlineCreate(false); }}
                                    className="flex-1 h-10 rounded-lg border border-gray-200 text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                                >
                                    Bekor qilish
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex-1 h-10 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium transition-colors disabled:opacity-60 cursor-pointer"
                                >
                                    {creating ? "Saqlanmoqda..." : "Saqlash"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div
                    className={`transition-all duration-300 ease-in-out transform origin-top ${inlineCreate ? "h-0 opacity-0 scale-y-0 overflow-hidden" : "h-11 opacity-100 scale-y-100"
                        }`}
                >
                    <button
                        onClick={() => onToggleInlineCreate(true)}
                        className="w-full h-11 bg-[#3ba2f5] hover:bg-[#2563EB] text-white rounded-xl flex items-center justify-center transition-colors shadow-sm flex-shrink-0"
                    >
                        <FiUserPlus size={20} />
                    </button>
                </div>
            </div>

            {/* Sections container */}
            <div className="flex flex-col gap-3">
                {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <FiLoader size={20} className="animate-spin text-gray-400" />
                    </div>
                ) : sections.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm">
                        Bo'limlar yo'q
                    </div>
                ) : (
                    sections.map((section) => (
                        <SectionCard
                            key={section.id}
                            section={section}
                            branchId={branchId}
                            onAddLead={onAddLead}
                            onEditSection={() => { }}
                            onDeleteSection={() => { }}
                            onEditLead={onEditLead}
                            onDeleteLead={onDeleteLead}
                            isExpanded={expandedSectionId === section.id}
                            onToggleExpand={() =>
                                setExpandedSectionId(expandedSectionId === section.id ? null : section.id)
                            }
                            onMoveLid={onMoveLid}
                            isDragging={isDragging}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

// ─── Main Component ─────────────────────────────────────────────────────────
const LeadsKanban = () => {
    const { branchId } = useAuth();

    const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<LidItem | null>(null);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    // createOpen tracks which sectionId is targeted for new lead
    const [createSectionId, setCreateSectionId] = useState<number | null>(null);

    // Group update & delete
    const [editGroupTarget, setEditGroupTarget] = useState<LidGroup | null>(null);
    const [deleteGroupTarget, setDeleteGroupTarget] = useState<LidGroup | null>(null);
    const [editGroupOpen, setEditGroupOpen] = useState(false);
    const [deleteGroupOpen, setDeleteGroupOpen] = useState(false);

    // Section create modal
    const [sectionModalGroupId, setSectionModalGroupId] = useState<number | null>(null);

    // Inline quick-create toggle — tracks which groupId's form is open
    const [openInlineGroupId, setOpenInlineGroupId] = useState<number | null>(null);

    // LidFrom (source) create modal
    const [isLidFromModalOpen, setIsLidFromModalOpen] = useState(false);

    // ─── Drag & Drop (global — enables cross-column movement) ──────────────────
    const [isDragging, setIsDragging] = useState(false);
    const [updateLid] = useUpdateLidMutation();

    const handleMoveLid = async (leadId: number, newSectionId: number) => {
        try {
            await updateLid({ id: leadId, lidSectionId: newSectionId }).unwrap();
            toast.success("Lid muvaffaqiyatli ko'chirildi");
        } catch {
            toast.error("Ko'chirishda xatolik yuz berdi");
        }
    };

    // Load all lid-groups for this branch
    const { data: groupsData, isLoading: groupsLoading } = useGetAllLidGroupsQuery(branchId!, {
        skip: !branchId,
    });
    const groups = groupsData?.data ?? [];

    const handleEditLead = (lead: EditTarget) => {
        setEditTarget(lead);
        setEditOpen(true);
    };

    const handleDeleteLead = (lead: LidItem) => {
        setDeleteTarget(lead);
        setDeleteOpen(true);
    };

    const handleAddLead = (sectionId: number) => {
        setCreateSectionId(sectionId);
    };

    const handleAddSection = (lidGroupId: number) => {
        setSectionModalGroupId(lidGroupId);
    };

    if (!branchId) return null;

    return (
        <>
            {groupsLoading ? (
                <div className="flex items-center justify-center py-24">
                    <FiLoader size={28} className="animate-spin text-gray-400" />
                </div>
            ) : groups.length === 0 ? (
                <div className="flex items-center justify-center py-24 text-gray-400 text-sm">
                    Hali hech qanday guruh yo'q
                </div>
            ) : (
                <div
                    onDragStart={() => setIsDragging(true)}
                    onDragEnd={() => setIsDragging(false)}
                    className="flex gap-5 overflow-x-auto rounded-2xl py-4 px-4 w-full remove-scrollbar"
                    style={{ background: isDragging ? "#EDE9FE" : "#F2F4F7", transition: "background 0.3s" }}
                >
                    {groups.map((group, idx) => (
                        <GroupColumn
                            key={group.id}
                            groupId={group.id}
                            branchId={branchId}
                            onAddLead={handleAddLead}
                            onEditLead={handleEditLead}
                            onDeleteLead={handleDeleteLead}
                            onAddSection={handleAddSection}
                            inlineCreate={openInlineGroupId === group.id}
                            onToggleInlineCreate={(v) =>
                                setOpenInlineGroupId(v ? group.id : null)
                            }
                            onOpenLidFromCreate={() => setIsLidFromModalOpen(true)}
                            onEditGroup={() => { setEditGroupTarget(group); setEditGroupOpen(true); }}
                            onDeleteGroup={() => { setDeleteGroupTarget(group); setDeleteGroupOpen(true); }}
                            onMoveLid={handleMoveLid}
                            isDragging={isDragging}
                        />
                    ))}
                </div>
            )}

            {/* Lead edit modal */}
            <LeadUpdateModal
                lead={editTarget}
                open={editOpen}
                onClose={() => {
                    setEditOpen(false);
                    setEditTarget(null);
                }}
            />

            {/* Lead delete modal */}
            <LeadDeleteModal
                lead={deleteTarget}
                open={deleteOpen}
                onClose={() => {
                    setDeleteOpen(false);
                    setDeleteTarget(null);
                }}
            />

            {/* Create lead modal — tied to a specific section */}
            <LeadCreateModal
                open={createSectionId !== null}
                onClose={() => setCreateSectionId(null)}
                lidSectionId={createSectionId ?? undefined}
            />

            {/* Create section modal — tied to a specific group */}
            {sectionModalGroupId !== null && (
                <SectionCreateModal
                    open={sectionModalGroupId !== null}
                    onClose={() => setSectionModalGroupId(null)}
                    lidGroupId={sectionModalGroupId}
                    branchId={branchId}
                />
            )}

            {/* Lid Group Update Modal */}
            <LidGroupUpdateModal
                open={editGroupOpen}
                onClose={() => { setEditGroupOpen(false); setEditGroupTarget(null); }}
                group={editGroupTarget}
            />

            {/* Lid Group Delete Modal */}
            <LidGroupDeleteModal
                open={deleteGroupOpen}
                onClose={() => { setDeleteGroupOpen(false); setDeleteGroupTarget(null); }}
                group={deleteGroupTarget}
            />

            {/* Create LidFrom (Source) modal */}
            <LidFromCreateModal
                open={isLidFromModalOpen}
                onClose={() => setIsLidFromModalOpen(false)}
            />
        </>
    );
};

export default LeadsKanban;
