import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Plus, Search, Check, RefreshCw, X } from "lucide-react";
import {
  useGetAllGroupsQuery,
  useGetGroupsForModalQuery,
} from "@/features/group/groupApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

type Group = {
  id: number;
  name: string;
};

export default function AttachToGroupModal({
  setSelectedGroups,
  selectedGroups = [],
  paymentStartDate,
  setPaymentStartDate,
}: {
  setSelectedGroups: (groups: Group[]) => void;
  selectedGroups?: Group[];
  paymentStartDate?: string;
  setPaymentStartDate?: (date: string) => void;
}) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [internalSelectedGroups, setInternalSelectedGroups] = useState<Group[]>(
    [],
  );
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 500);

  const {
    data: groupsData,
    isLoading,
    error,
    refetch,
  } = useGetGroupsForModalQuery(
    { branchId, status: "ACTIVE", search: debouncedSearch || undefined },
    { skip: !branchId || !isDialogOpen || debouncedSearch.length < 3 }, // Yozilmasa API so'rov ketmaydi
  );

  const groups: Group[] = groupsData?.data || [];

  // Dialog ochilganda, oldin tanlangan guruhlarni initialize qilish
  useEffect(() => {
    if (isDialogOpen) {
      if (selectedGroups && selectedGroups.length > 0) {
        setInternalSelectedGroups(selectedGroups);
      } else {
        setInternalSelectedGroups([]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDialogOpen]);

  const filteredGroups = groups.filter(
    (g: any) => g.status !== "INACTIVE" && g.status !== "ARCHIVED",
  );

  const toggleGroup = (group: Group) => {
    setInternalSelectedGroups((prev) => {
      const isSelected = prev.some((g) => g.id === group.id);
      if (isSelected) {
        return prev.filter((g) => g.id !== group.id);
      } else {
        return [...prev, group];
      }
    });
  };

  const handleConfirm = () => {
    setSelectedGroups(internalSelectedGroups);
    setSearch("");
    setIsDialogOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Dialog yopilganda search va internalSelectedGroups ni reset qilish
      setSearch("");
    }
    setIsDialogOpen(open);
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="text-main text-sm flex mb-2 items-center hover:cursor-pointer gap-[6px] font-[600]">
          <Plus color="#6941C6" size={16} />
          {t("AttachToGroupModalQoshish")}
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>{t("AttachToGroup")}</DialogTitle>
              <DialogDescription>
                {t("AttachToGroupModalDescription")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="relative mb-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder={t("AttachToGroupModalSearch")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border rounded-md text-sm outline-none focus:ring-2 focus:ring-main"
            />
          </div>
          <button
            type="button"
            onClick={() => groupsData && refetch()}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 h-full p-2"
            title="Yangilash"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="max-h-[320px] overflow-y-auto border rounded-md">
          {search.length < 3 ? (
            <p className="text-center text-gray-400 py-6 text-sm">
              {t("AttachToGroupModalSearchMinChars")}
            </p>
          ) : isLoading ? (
            <p className="text-center text-gray-400 py-4 text-sm">
              {t("AttachToGroupModalLoading")}
            </p>
          ) : error ? (
            <p className="text-center text-red-500 py-4 text-sm">
              {t("AttachToGroupModalError")}
            </p>
          ) : filteredGroups.length === 0 ? (
            <p className="text-center text-gray-400 py-4 text-sm">
              {t("AttachToGroupModalNotFound")}
            </p>
          ) : (
            filteredGroups.map((group) => {
              const isSelected = internalSelectedGroups.some(
                (g) => g.id === group.id,
              );
              return (
                <div
                  key={group.id}
                  onClick={() => toggleGroup(group)}
                  className={`flex items-center gap-3 p-3 cursor-pointer transition border-b last:border-b-0 ${
                    isSelected ? "bg-indigo-50" : "hover:bg-gray-50"
                  }`}
                >
                  <div
                    className={`w-5 h-5 border-2 rounded flex items-center justify-center transition ${
                      isSelected ? "bg-main border-main" : "border-gray-300"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {group.name}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {internalSelectedGroups.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <div className="text-xs text-main font-medium mb-3">
              {t("AttachToGroupModalSelectedGroups")} (
              {internalSelectedGroups.length}):
            </div>
            <div className="flex flex-wrap gap-2 max-h-[100px] overflow-y-auto pr-1 pb-1">
              {internalSelectedGroups.map((group) => (
                <div
                  key={`selected-${group.id}`}
                  className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2.5 py-1.5 rounded-md text-xs border border-indigo-100"
                >
                  <span
                    className="font-medium truncate max-w-[150px]"
                    title={group.name}
                  >
                    {group.name}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleGroup(group);
                    }}
                    className="hover:text-indigo-900 transition-colors bg-indigo-100/50 hover:bg-indigo-200 rounded-full p-0.5"
                    title="Olib tashlash"
                  >
                    <X size={12} strokeWidth={2.5} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="flex justify-end gap-2 mt-2">
          <DialogClose asChild>
            <Button variant="outline">{t("AttachToGroupModalCancel")}</Button>
          </DialogClose>
          <Button
            onClick={handleConfirm}
            disabled={internalSelectedGroups.length === 0}
            className="bg-main hover:bg-indigo-700"
          >
            {t("AttachToGroupModalQoshish")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
