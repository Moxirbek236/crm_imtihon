import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SlidersHorizontal, X, Calendar, Search } from "lucide-react";

export default function FilterBranch() {
  const [open, setOpen] = useState<boolean>(false);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [groupSearch, setGroupSearch] = useState<string>("");
  const [phoneFilter, setPhoneFilter] = useState<string>("");
  const [showMore, setShowMore] = useState<boolean>(false);

  const handleOpen = (): void => setOpen(true);
  const handleClose = (): void => setOpen(false);

  const groups: string[] = [
    "Backend Developer",
    "Frontend Developer",
    "Fullstack Developer",
    "Product Designer",
    "Product Manager",
    "QA Engineer",
    "UX Copywriter",
    "UX Designer",
    "Mobile Developer",
    "DevOps Engineer",
    "Data Analyst",
    "UI Designer",
  ];

  const toggleGroup = (group: string): void => {
    setSelectedGroups((prev) =>
      prev.includes(group)
        ? prev.filter((item) => item !== group)
        : [...prev, group]
    );
  };

  const filteredGroups = groups.filter((g) =>
    g.toLowerCase().includes(groupSearch.toLowerCase())
  );

  const visibleGroups = showMore ? filteredGroups : filteredGroups.slice(0, 8);

  const handleReset = (): void => {
    setSelectedGroups([]);
    setGroupSearch("");
    setPhoneFilter("");
  };

  return (
    <>
      {/* ==== Open Button ==== */}
      {/* <Button
        onClick={handleOpen}
        variant="outline"
        className="flex items-center gap-2 text-gray-700 rounded-lg px-3.5 py-2.5 h-10 bg-white hover:bg-gray-50 border-gray-300">
        <SlidersHorizontal size={16} />
        Filters
      </Button> */}

      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[400px] bg-white z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[448px]"
        } shadow-[-4px_0_15px_rgba(0,0,0,0.2)]`}>
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Apply filters to table data.
                </p>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="space-y-5">
              {/* Select */}
              <div className="w-full">
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Saqlangan filtrni tanlang
                </label>
                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Saqlangan filtrni tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="filter1">Filter 1</SelectItem>
                    <SelectItem value="filter2">Filter 2</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Phone */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Telefon raqam
                </label>
                <Input
                  type="text"
                  value={phoneFilter}
                  onChange={(e) => setPhoneFilter(e.target.value)}
                  placeholder="+998"
                />
              </div>

              {/* Birthdate */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Tug'ilgan sanasi
                </label>
                <div className="relative">
                  <Input
                    type="date"
                    placeholder="Sanani belgilang"
                    className="pl-10"
                  />
                  <Calendar
                    size={16}
                    className="absolute left-3.5 top-[18px] -translate-y-1/2 text-gray-500"
                  />
                </div>
              </div>

              {/* Created Date */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Yaratilgan sana
                </label>
                <div className="relative">
                  <Input
                    type="date"
                    placeholder="Sanani belgilang"
                    className="pl-10"
                  />
                  <Calendar
                    size={16}
                    className="absolute left-3.5 top-[18px] -translate-y-1/2 text-gray-500"
                  />
                </div>
              </div>

              {/* Groups */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Guruh
                </label>
                <div className="relative mb-3">
                  <Input
                    type="text"
                    value={groupSearch}
                    onChange={(e) => setGroupSearch(e.target.value)}
                    placeholder="Search"
                    className="pl-10"
                  />
                  <Search
                    size={16}
                    className="absolute left-3.5 top-[18px] -translate-y-1/2 text-gray-500"
                  />
                </div>

                {/* Checkbox List */}
                <div className="space-y-3">
                  {visibleGroups.map((group) => (
                    <label
                      key={group}
                      className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedGroups.includes(group)}
                        onChange={() => toggleGroup(group)}
                        className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700 group-hover:text-gray-900">
                        {group}
                      </span>
                    </label>
                  ))}
                  {filteredGroups.length === 0 && (
                    <p className="text-sm text-gray-500 italic">
                      Hech narsa topilmadi
                    </p>
                  )}
                </div>

                {filteredGroups.length > 8 && (
                  <button
                    onClick={() => setShowMore(!showMore)}
                    className="text-sm text-purple-700 font-medium mt-3 hover:text-purple-800">
                    {showMore
                      ? "Show less"
                      : `Show ${filteredGroups.length - 8} more`}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
            <button
              onClick={handleReset}
              className="text-sm font-semibold text-gray-700 hover:text-gray-900">
              Filtrni saqlash
            </button>
            <div className="flex gap-3">
              <Button
                onClick={handleReset}
                variant="outline"
                className="px-4 py-2.5 text-sm font-semibold text-gray-700 border-gray-300 hover:bg-gray-50">
                Tozalash
              </Button>
              <Button className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white">
                Qo'llash
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
