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

interface FilterCoinHistoryProps {
  onApply?: (filters: any) => void;
}

export default function FilterCoinHistory({ onApply }: FilterCoinHistoryProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [roleSearch, setRoleSearch] = useState<string>("");
  const [selectedFilial, setSelectedFilial] = useState<string>("");
  const [selectedGuruh, setSelectedGuruh] = useState<string>("");
  const [selectedRoli, setSelectedRoli] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [coinRange, setCoinRange] = useState<[number, number]>([52000, 110000]);
  const [showMore, setShowMore] = useState<boolean>(false);

  const handleOpen = (): void => setOpen(true);
  const handleClose = (): void => setOpen(false);

  const roles: string[] = [
    "Rol 1",
    "Rol 2",
    "Rol 3",
    "Rol 4",
    "Rol 5",
    "Rol 6",
    "Rol 7",
    "Rol 8",
    "Rol 9",
    "Rol 10",
  ];

  const filials = ["Filial 1", "Filial 2", "Filial 3", "Filial 4"];
  const gurahs = ["Guruh A", "Guruh B", "Guruh C", "Guruh D"];
  const rolilar = ["O'quvchi", "O'qituvchi", "Buxgalter", "Admin"];

  const toggleRole = (role: string): void => {
    setSelectedRoles((prev) =>
      prev.includes(role)
        ? prev.filter((item) => item !== role)
        : [...prev, role]
    );
  };

  const filteredRoles = roles.filter((r) =>
    r.toLowerCase().includes(roleSearch.toLowerCase())
  );

  const visibleRoles = showMore ? filteredRoles : filteredRoles.slice(0, 4);

  const handleReset = (): void => {
    setSelectedRoles([]);
    setRoleSearch("");
    setSelectedFilial("");
    setSelectedGuruh("");
    setSelectedRoli("");
    setSelectedDate("");
    setCoinRange([52000, 110000]);
    setShowMore(false);
  };

  const handleApply = (): void => {
    const filters = {
      filial: selectedFilial,
      guruh: selectedGuruh,
      roli: selectedRoli,
      date: selectedDate,
      coinRange,
      roles: selectedRoles,
    };
    if (onApply) onApply(filters);
    handleClose();
  };

  const handleCoinRangeChange = (
    index: 0 | 1,
    value: number
  ): void => {
    const newRange: [number, number] = [...coinRange];
    newRange[index] = value;
    
    // Ensure min is not greater than max
    if (index === 0 && value <= coinRange[1]) {
      setCoinRange(newRange);
    } else if (index === 1 && value >= coinRange[0]) {
      setCoinRange(newRange);
    }
  };

  return (
    <>
      {/* ==== Open Button ==== */}
      {/* <Button
        onClick={handleOpen}
        variant="outline"
        className="flex items-center gap-2 text-gray-700 rounded-lg px-3.5 py-2.5 h-10 bg-white hover:bg-gray-50 border-gray-300"
      >
        <SlidersHorizontal size={16} />
        Filters
      </Button> */}

      {open && (
        <div onClick={handleClose} className="fixed inset-0 z-40" />
      )}

      <div
        className={`fixed top-0 h-screen w-[400px] bg-white z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[448px]"
        } shadow-[-4px_0_15px_rgba(0,0,0,0.2)]`}
      >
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
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="space-y-5">
              {/* Filial */}
              <div className="w-full">
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Filial
                </label>
                <Select value={selectedFilial} onValueChange={setSelectedFilial}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {filials.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Guruh */}
              <div className="w-full">
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Guruh
                </label>
                <Select value={selectedGuruh} onValueChange={setSelectedGuruh}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {gurahs.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Roli */}
              <div className="w-full">
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Roli
                </label>
                <Select value={selectedRoli} onValueChange={setSelectedRoli}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {rolilar.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Sana
                </label>
                <div className="relative">
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    placeholder="Select date"
                    className="pl-10"
                  />
                  <Calendar
                    size={16}
                    className="absolute left-3.5 top-[18px] -translate-y-1/2 text-gray-500"
                  />
                </div>
              </div>

              {/* Coin Range */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-medium text-gray-700">
                    Coin
                  </label>
                  <span className="text-xs text-gray-600">
                    {coinRange[0].toLocaleString()} - {coinRange[1].toLocaleString()}
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Min Range Slider */}
                  <div>
                    <input
                      type="range"
                      min="0"
                      max="200000"
                      step="1000"
                      value={coinRange[0]}
                      onChange={(e) => handleCoinRangeChange(0, parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                    />
                  </div>

                  {/* Max Range Slider */}
                  <div>
                    <input
                      type="range"
                      min="0"
                      max="200000"
                      step="1000"
                      value={coinRange[1]}
                      onChange={(e) => handleCoinRangeChange(1, parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                    />
                  </div>

                  {/* Input Fields */}
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={coinRange[0]}
                      onChange={(e) =>
                        handleCoinRangeChange(0, parseInt(e.target.value) || 0)
                      }
                      className="text-xs"
                      placeholder="Min"
                    />
                    <Input
                      type="number"
                      value={coinRange[1]}
                      onChange={(e) =>
                        handleCoinRangeChange(1, parseInt(e.target.value) || 0)
                      }
                      className="text-xs"
                      placeholder="Max"
                    />
                  </div>
                </div>
              </div>

              {/* Roller */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700 block">
                    Roller
                  </label>
                  <button className="text-xs text-purple-600 font-medium hover:text-purple-700">
                    Hammasini tanlash
                  </button>
                </div>

                <div className="relative mb-3">
                  <Input
                    type="text"
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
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
                  {visibleRoles.map((role) => (
                    <label
                      key={role}
                      className="flex items-center gap-2 cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={selectedRoles.includes(role)}
                        onChange={() => toggleRole(role)}
                        className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-700 group-hover:text-gray-900">
                        {role}
                      </span>
                    </label>
                  ))}
                  {filteredRoles.length === 0 && (
                    <p className="text-sm text-gray-500 italic">
                      Hech narsa topilmadi
                    </p>
                  )}
                </div>

                {filteredRoles.length > 4 && (
                  <button
                    onClick={() => setShowMore(!showMore)}
                    className="text-sm text-purple-700 font-medium mt-3 hover:text-purple-800"
                  >
                    {showMore
                      ? "Show less"
                      : `Show ${filteredRoles.length - 4} more`}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
            <button className="text-sm font-semibold text-gray-700 hover:text-gray-900">
              Filtrni saqlash
            </button>
            <div className="flex gap-3">
              <Button
                onClick={handleReset}
                variant="outline"
                className="px-4 py-2.5 text-sm font-semibold text-gray-700 border-gray-300 hover:bg-gray-50"
              >
                Tozalash
              </Button>
              <Button
                onClick={handleApply}
                className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white"
              >
                Qo'llash
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}