"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Archive, Download, Plus } from "lucide-react";
import GroupFilter from "./GroupFilter";
import GroupsCreate from "./GroupsCreate";
import { useAuth } from "@/contexts/AuthContext";
import { deniedRoles } from "@/lib/constants";
import { useState } from "react";

import { useSearchParams } from "react-router-dom";

interface GroupHeaderProps {
  activeTab: string;
  onTabChange: (value: string) => void;
}
export default function GroupHeader({
  activeTab,
  onTabChange,
}: GroupHeaderProps) {
  const { role } = useAuth();
  const [open, setOpen] = useState<boolean>(false);
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get("search") || "");
  // ❌ Qaysi rollarga Create / Export / Archive tugmalari KO‘RINMASIN
  // true = yashirish kerak
  const isDenied = role ? deniedRoles.includes(role) : false;

  return (
    <div className="">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-semibold text-[24px] sm:text-[30px] leading-[127%] text-[var(--colors-text-text-primary-900)]">
          Guruhlar
        </h1>

        {/* ❗ Faqat ruxsat berilganlarga ko'rsat */}
        {!isDenied && (
          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              onClick={() => setOpen(true)}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-3 sm:px-4 py-2 h-9 sm:h-10 rounded-lg text-sm">
              <Plus size={16} />
              Guruh qo'shish
            </Button>
            <GroupsCreate open={open} setOpen={setOpen} />
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 sm:mt-6 gap-3">
        <div className="flex-1 flex items-center gap-4">
          <Tabs
            value={activeTab}
            onValueChange={onTabChange}
            className="w-auto">
            <TabsList className="inline-flex h-9 sm:h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground w-auto">
              <TabsTrigger
                value="groups"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                Guruhlar
              </TabsTrigger>
              <TabsTrigger
                value="archive"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <Archive size={14} className="mr-1.5 sm:mr-2" />
                Arxiv
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search Input */}
          <div className="relative flex-1 max-w-sm hidden sm:block">
            <input
              type="text"
              placeholder="Qidirish..."
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setSearchParams((prev) => {
                  if (e.target.value) {
                    prev.set("search", e.target.value);
                  } else {
                    prev.delete("search");
                  }
                  prev.set("page", "1"); // Reset pagination
                  return prev;
                });
              }}
              className="w-full h-9 sm:h-10 border-gray-300  pl-3 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Mobile Search - shown only on small screens */}
          <div className="relative w-full block sm:hidden">
            <input
              type="text"
              placeholder="Qidirish..."
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setSearchParams((prev) => {
                  if (e.target.value) {
                    prev.set("search", e.target.value);
                  } else {
                    prev.delete("search");
                  }
                  prev.set("page", "1"); // Reset pagination
                  return prev;
                });
              }}
              className="w-full h-9 pl-3 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <Button
            variant="outline"
            className="flex items-center gap-2 h-9 sm:h-10 px-3 sm:px-4"
            onClick={() => setFilterOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
            <span className="hidden sm:inline">Filtrlar</span>
          </Button>

          <GroupFilter open={filterOpen} setOpen={setFilterOpen} />
        </div>
      </div>
    </div>
  );
}
