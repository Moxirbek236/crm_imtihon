import type { LidItem } from "@/features/leads/leads.types";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FiClock, FiUser } from "react-icons/fi";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
    lead: LidItem;
    onEdit?: (lead: LidItem) => void;
}

const LeadCard = ({ lead, onEdit }: Props) => {


    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex flex-col gap-2 hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                        <FiUser size={14} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800 leading-tight">
                            {lead.name}
                        </p>
                        <p className="text-xs text-gray-400">{lead.phone}</p>
                    </div>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="p-1 rounded hover:bg-gray-100 text-gray-400">
                            <BsThreeDotsVertical size={14} />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem onClick={() => onEdit?.(lead)}>
                            Tahrirlash
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            // onClick={handleDelete}
                            className="text-red-500 focus:text-red-500"
                        >
                            O'chirish
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
};

export default LeadCard;
