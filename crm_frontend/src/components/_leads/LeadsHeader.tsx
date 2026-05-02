import { useState } from "react";
import { FiSearch, FiCalendar, FiChevronDown } from "react-icons/fi";
import LeadCreateModal from "./LeadCreateModal";
import GroupCreateModal from "./GroupCreateModal";
import { useAuth } from "@/contexts/AuthContext";
import { LuPlus } from "react-icons/lu";

const FilterSelect = ({ placeholder }: { placeholder: string }) => (
    <button className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 flex-shrink-0">
        <span>{placeholder}</span>
        <FiChevronDown className="text-gray-400" />
    </button>
);

const FilterDate = ({ placeholder }: { placeholder: string }) => (
    <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 flex-shrink-0">
        <FiCalendar className="text-gray-400" />
        <span>{placeholder}</span>
    </button>
);

const LeadsHeader = () => {
    const { branchId } = useAuth();
    const [openCreate, setOpenCreate] = useState(false);
    const [groupModalOpen, setGroupModalOpen] = useState(false);

    return (
        <div className="mb-6 flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Lidlar</h1>
                    <p className="text-sm text-gray-500 mt-1">O'quv guruhlar ro'yxati.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setGroupModalOpen(true)}
                        className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm cursor-pointer flex items-center gap-2"
                    >
                        <LuPlus style={{ cursor: "pointer" }} size={18} />
                        Guruh qo'shish
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none w-full">
                <div className="relative flex-shrink-0">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search"
                        className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none w-64 focus:border-purple-500 transition-colors"
                    />
                </div>
                <FilterSelect placeholder="Section" />
                <FilterSelect placeholder="By course" />
                <FilterSelect placeholder="Tags" />
                <FilterSelect placeholder="Lead sourse" />
                <FilterSelect placeholder="By staff" />
                <FilterDate placeholder="From" />
                <FilterDate placeholder="To" />
            </div>

            <LeadCreateModal open={openCreate} onClose={() => setOpenCreate(false)} />

            {/* Create group modal */}
            <GroupCreateModal
                open={groupModalOpen}
                onClose={() => setGroupModalOpen(false)}
                branchId={branchId}
            />
        </div>
    );
};

export default LeadsHeader;
