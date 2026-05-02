import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useGetAllTeachersQuery } from "@/features/teacher/teacherApi";
import { useGetAllRoomsQuery } from "@/features/room/roomApi";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function ClassFilters() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { branchId, role, user } = useAuth();

    // Try to use activeBranch from url or auth context.
    const activeBranchId = branchId;

    const { data: teachersData } = useGetAllTeachersQuery(
        { branchId: activeBranchId, limit: 100 },
        { skip: !activeBranchId }
    );
    const { data: roomsData } = useGetAllRoomsQuery(
        activeBranchId,
        { skip: !activeBranchId }
    );

    const teachers = teachersData?.data || [];
    const rooms = Array.isArray(roomsData) ? roomsData : roomsData?.data || []; // Note: Sometimes roomApi returns array directly, depending on transformResponse. Handling both.

    const updateParam = (key: string, value: string) => {
        setSearchParams(prev => {
            if (value && value !== "none" && value !== "ALL") {
                prev.set(key, value);
            } else {
                prev.delete(key);
            }
            return prev;
        });
    };

    const handleSortChange = (value: string) => {
        if (value === "none") {
            setSearchParams(prev => {
                prev.delete("sortBy");
                prev.delete("order");
                return prev;
            });
            return;
        }
        const [sortBy, order] = value.split("_");
        setSearchParams(prev => {
            prev.set("sortBy", sortBy);
            prev.set("order", order);
            return prev;
        });
    };

    const currentSort = searchParams.get("sortBy")
        ? `${searchParams.get("sortBy")}_${searchParams.get("order") || "asc"}`
        : "none";

    const hasFilters = searchParams.get("teacherId") || searchParams.get("roomId") || searchParams.get("sortBy");

    return (
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">

            {/* Teacher Select */}
            {user?.role !== "TEACHER" && (
                <Select
                    value={searchParams.get("teacherId") || "none"}
                    onValueChange={(val) => updateParam("teacherId", val)}
                >
                    <SelectTrigger className="w-[180px] h-[40px] bg-white text-sm rounded-[10px]">
                        <SelectValue placeholder="O'qituvchi" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="none">Barcha o'qituvchilar</SelectItem>
                            {teachers.map((t: any) => (
                                <SelectItem key={t.id} value={t.id.toString()}>{t.fullname}</SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            )}

            {/* Room Select */}
            <Select
                value={searchParams.get("roomId") || "none"}
                onValueChange={(val) => updateParam("roomId", val)}
            >
                <SelectTrigger className="w-[140px] h-[40px] bg-white text-sm rounded-[10px]">
                    <SelectValue placeholder="Xona" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="none">Barcha xonalar</SelectItem>
                        {rooms.map((r: any) => (
                            <SelectItem key={r.id || r.roomId || r.name} value={(r.id || r.roomId || "").toString()}>
                                {r.name}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>

            {/* Sort Select */}
            <Select
                value={currentSort}
                onValueChange={handleSortChange}
            >
                <SelectTrigger className="w-[180px] h-[40px] bg-white text-sm rounded-[10px]">
                    <SelectValue placeholder="Saralash" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="none">Standart ro'yxat</SelectItem>
                        <SelectItem value="classNumber_asc">Sinf (o'sish)</SelectItem>
                        <SelectItem value="classNumber_desc">Sinf (kamayish)</SelectItem>
                        <SelectItem value="price_asc">Narx (arzon)</SelectItem>
                        <SelectItem value="price_desc">Narx (qimmat)</SelectItem>
                        <SelectItem value="createdAt_desc">Yangi qo'shilganlar</SelectItem>
                        <SelectItem value="createdAt_asc">Eski qo'shilganlar</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>

            {/* Clear Button */}
            {hasFilters && (
                <Button
                    variant="ghost"
                    onClick={() => {
                        setSearchParams(prev => {
                            prev.delete("teacherId");
                            prev.delete("roomId");
                            prev.delete("sortBy");
                            prev.delete("order");
                            return prev;
                        });
                    }}
                    className="h-[40px] px-3 text-red-500 hover:text-red-700 hover:bg-red-50 text-sm rounded-[10px]"
                >
                    <X size={16} className="mr-1" />
                    <span className="hidden sm:inline">Tozalash</span>
                </Button>
            )}
        </div>
    );
}
