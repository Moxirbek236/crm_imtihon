// StudentFilters.tsx
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RiSearch2Line, RiCloseLine } from "react-icons/ri";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { format } from "date-fns";
import { useGetAllGroupsQuery } from "@/features/group/groupApi";
import { useGetClassesByBranchQuery } from "@/features/classes/classApi";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface StudentFiltersProps {
  onFilterChange: (filters: {
    phone?: string;
    birthdate?: string;
    groupId?: number;
    search?: string;
  }) => void;
  sort?: { fullnameSort: string; classNumberSort: string; coinSort: string };
  onSortChange?: (sort: {
    fullnameSort: string;
    classNumberSort: string;
    coinSort: string;
  }) => void;
}

export default function StudentFilters({
  onFilterChange,
  sort,
  onSortChange,
}: StudentFiltersProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [phone, setPhone] = useState("");
  const [birthdate, setBirthdate] = useState<Date | undefined>();
  const [groupId, setGroupId] = useState<string>("0");
  const [hasFilters, setHasFilters] = useState(false);
  const { status } = useAuth();

  // Fetch active groups
  const { data: groupsData } = useGetAllGroupsQuery(
    {
      status: "ACTIVE",
      limit: 1000,
    },
    { skip: status === "PRIVATE" },
  );

  // Fetch active classes for private school
  const { data: classesData } = useGetClassesByBranchQuery(
    {
      status: "ACTIVE",
    },
    { skip: status !== "PRIVATE" },
  );

  const rawGroups =
    status === "PRIVATE"
      ? classesData?.data || classesData || []
      : groupsData?.data || [];

  // Normalize id and name for both groups and classes
  const groups = Array.isArray(rawGroups)
    ? rawGroups.map((item: any) => ({
        id: item.id || item.classId,
        name: item.name || item.className || `Sinf ${item.classId}`,
      }))
    : [];

  // Apply filters
  const applyFilters = () => {
    const filters: any = {};

    if (search.trim()) {
      filters.search = search.trim();
    }

    if (phone.trim()) {
      // Remove non-numeric characters and keep only numbers
      const cleanedPhone = phone.replace(/\D/g, "");
      if (cleanedPhone) {
        filters.phone = 998 + cleanedPhone;
      }
    }

    if (birthdate) {
      filters.birthdate = format(birthdate, "yyyy-MM-dd");
    }

    if (groupId && groupId !== "0") {
      filters.groupId = parseInt(groupId);
    }

    onFilterChange(filters);
    setHasFilters(
      !!search.trim() || !!phone.trim() || !!birthdate || groupId !== "0",
    );
  };

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setPhone("");
    setBirthdate(undefined);
    setGroupId("0");
    setHasFilters(false);
    onFilterChange({});
  };

  // Apply filters when any filter changes with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      applyFilters();
    }, 500); // Debounce for better performance

    return () => clearTimeout(timer);
  }, [search, phone, birthdate, groupId]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow only numbers and limit to 9 digits
    const value = e.target.value.replace(/\D/g, "").slice(0, 9);
    setPhone(value);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      {/* Grouped Search & Phone filter */}
      <div className="flex -space-x-px shadow-sm rounded-md">
        {/* Search filter */}
        <div className="min-w-[140px] flex-shrink-0 relative z-10 focus-within:z-20">
          <Input
            placeholder={t("StudentFilterQidirish")}
            value={search}
            onChange={handleSearchChange}
            className="h-9 pl-9 bg-white text-sm rounded-r-none shadow-none focus-visible:ring-1 focus-visible:z-10 focus-visible:border-ring"
          />
          <RiSearch2Line className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        {/* Phone filter */}
        <div className="min-w-[140px] flex-shrink-0 relative z-10 focus-within:z-20">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-xs pointer-events-none z-10">
            +998
          </div>
          <Input
            placeholder="901234567"
            value={phone}
            onChange={handlePhoneChange}
            className="h-9 pl-11 bg-white text-sm rounded-l-none shadow-none focus-visible:ring-1 focus-visible:z-10 focus-visible:border-ring"
          />
        </div>
      </div>

      {/* Group filter */}
      <div className="min-w-[140px] w-max flex-shrink-0">
        <Select value={groupId} onValueChange={setGroupId}>
          <SelectTrigger className="h-9 w-full bg-white text-sm">
            <SelectValue placeholder="Guruh" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">
              {status == "PRIVATE"
                ? t("StudentFilterBarchaSinflar")
                : t("StudentFilterBarchaGuruhlar")}
            </SelectItem>
            {groups.map((group) => (
              <SelectItem key={group.id} value={group.id.toString()}>
                {group.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sort buttons */}
      {sort && onSortChange && (
        <div className="flex items-center gap-1 border rounded-lg px-1 py-0.5 bg-white">
          <button
            onClick={() => {
              const next =
                sort.fullnameSort === "default"
                  ? "increase"
                  : sort.fullnameSort === "increase"
                    ? "decrease"
                    : "default";
              onSortChange({
                fullnameSort: next,
                classNumberSort: "default",
                coinSort: "default",
              });
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              sort.fullnameSort !== "default"
                ? "bg-purple-100 text-purple-700"
                : "text-gray-500 hover:bg-gray-100"
            }`}
            title={t("StudentFilterIsmBuyichaTartiblash")}
          >
            {t("StudentFilterIsm")}
            {sort.fullnameSort === "increase" ? (
              <ArrowUp size={13} />
            ) : sort.fullnameSort === "decrease" ? (
              <ArrowDown size={13} />
            ) : (
              <ArrowUpDown size={13} className="text-gray-400" />
            )}
          </button>

          {status === "PRIVATE" && (
            <button
              onClick={() => {
                const next =
                  sort.classNumberSort === "default"
                    ? "increase"
                    : sort.classNumberSort === "increase"
                      ? "decrease"
                      : "default";
                onSortChange({
                  fullnameSort: "default",
                  classNumberSort: next,
                  coinSort: "default",
                });
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                sort.classNumberSort !== "default"
                  ? "bg-purple-100 text-purple-700"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
              title={t("StudentFilterSinfBuyichaTartiblash")}
            >
              {t("StudentFilterSinf")}
              {sort.classNumberSort === "increase" ? (
                <ArrowUp size={13} />
              ) : sort.classNumberSort === "decrease" ? (
                <ArrowDown size={13} />
              ) : (
                <ArrowUpDown size={13} className="text-gray-400" />
              )}
            </button>
          )}

          <button
            onClick={() => {
              const next =
                sort.coinSort === "default"
                  ? "increase"
                  : sort.coinSort === "increase"
                    ? "decrease"
                    : "default";
              onSortChange({
                fullnameSort: "default",
                classNumberSort: "default",
                coinSort: next,
              });
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              sort.coinSort !== "default"
                ? "bg-purple-100 text-purple-700"
                : "text-gray-500 hover:bg-gray-100"
            }`}
            title={t("StudentFilterCoinBuyichaTartiblash")}
          >
            {t("StudentFilterCoin")}
            {sort.coinSort === "increase" ? (
              <ArrowUp size={13} />
            ) : sort.coinSort === "decrease" ? (
              <ArrowDown size={13} />
            ) : (
              <ArrowUpDown size={13} className="text-gray-400" />
            )}
          </button>
        </div>
      )}

      {/* Clear filters button */}
      <div className="flex-shrink-0">
        <Button
          variant="outline"
          onClick={() => {
            clearFilters();
            if (onSortChange)
              onSortChange({
                fullnameSort: "default",
                classNumberSort: "default",
                coinSort: "default",
              });
          }}
          className="h-9 flex items-center gap-1.5 text-sm whitespace-nowrap"
        >
          <RiCloseLine size={15} />
          {t("StudentFilterTozalash")}
        </Button>
      </div>
    </div>
  );
}
