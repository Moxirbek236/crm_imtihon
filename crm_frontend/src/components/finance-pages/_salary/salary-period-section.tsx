"use client";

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
import SalaryTable from "./salary-table";

export default function SalaryPeriodSection() {
  const [selectedUser, setSelectedUser] = useState("olivia");

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center w-10 h-10 bg-blue-500 text-white rounded font-bold text-lg flex-shrink-0">
          2
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-slate-900">
            Siz har qanday o'qituvchilar / kurslar / guruhlar / tabaoalar uchun
            individual hisob-kitooni belgilashingiz mumkin.
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Tanlangan ustozga har oy belgilangan miqdorda oylik to'lanadi,
            boshqa ustozlarga esa o'zlarга mos turdagi hisob-kitob davom etadi.
          </p>
        </div>
      </div>

      {/* Section Content */}
      <div className="space-y-6 bg-white rounded-lg p-6 border border-slate-200">
        {/* Input Section with Button on same line */}
        <div className="space-y-4">
          <p className="font-semibold text-slate-900">Hisoblash usuli</p>
          <div className="flex gap-4 items-end">
            <Select
              defaultValue="olivia"
              value={selectedUser}
              onValueChange={setSelectedUser}>
              <SelectTrigger className="w-48 border-slate-300">
                <SelectValue placeholder="Tanlang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="olivia">Olivia Rhye</SelectItem>
                <SelectItem value="alex">Alex Johnson</SelectItem>
                <SelectItem value="sam">Sam Smith</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="const">
              <SelectTrigger className="w-48 border-slate-300">
                <SelectValue placeholder="O'zgarmas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="const">O'zgarmas</SelectItem>
                <SelectItem value="var">O'zgaruvchi</SelectItem>
              </SelectContent>
            </Select>

            <Input
              placeholder="Qiymatni kiriting"
              className="flex-1 border-slate-300"
            />
            <Button className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-6 whitespace-nowrap">
              + Qo'shish
            </Button>
          </div>
        </div>

        {/* Table */}
        <SalaryTable />
      </div>
    </div>
  );
}
