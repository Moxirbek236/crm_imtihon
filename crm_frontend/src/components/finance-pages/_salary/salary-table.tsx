"use client";

import { Eye, MessageCircle, Copy } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface SalaryRecord {
  id: string;
  name: string;
  phone: string;
  balance: string;
  period: string;
  department: string;
  rate: string;
  notes: string;
  dateRange: string;
}

const mockData: SalaryRecord[] = [
  {
    id: "1",
    name: "Qwerty qwert",
    phone: "+998(33)4082808",
    balance: "-999 999 so'm",
    period: "-999 999 so'm",
    department: "Label",
    rate: "Ingliz tili",
    notes: "",
    dateRange: "12.09.2025 - 15.12.2025",
  },
  {
    id: "2",
    name: "Qwerty qwert",
    phone: "+998(33)4082808",
    balance: "-999 999 so'm",
    period: "-999 999 so'm",
    department: "Label",
    rate: "Ingliz tili",
    notes: "",
    dateRange: "12.09.2025 - 15.12.2025",
  },
];

export default function SalaryTable() {
  return (
    <div className="overflow-x-auto border border-slate-200 rounded-lg">
      <table className="w-full">
        {/* Table Header */}
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="px-4 py-3 w-10">
              <Checkbox />
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
              Ism
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
              Balans
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
              Davr bo'yicha jami
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
              Guruh
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
              Kurs
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
              Izox
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">
              Sana
            </th>
            <th className="px-4 py-3 w-20"></th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody>
          {mockData.map((record, index) => (
            <tr
              key={record.id}
              className="border-b border-slate-200 hover:bg-slate-50">
              <td className="px-4 py-3">
                <Checkbox />
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-300 rounded-full flex-shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {record.name}
                    </p>
                    <p className="text-xs text-slate-500">{record.phone}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm font-medium text-red-600">
                  {record.balance}
                </p>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm font-medium text-red-600">
                  {record.period}
                </p>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm text-slate-700">{record.department}</p>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-purple-600 font-medium">
                  {record.rate}
                </span>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm text-slate-700">{record.notes}</p>
              </td>
              <td className="px-4 py-3">
                <p className="text-sm text-slate-700">{record.dateRange}</p>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2 justify-end">
                  <button className="p-1 hover:bg-slate-200 rounded transition-colors">
                    <Eye className="w-4 h-4 text-slate-600" />
                  </button>
                  <button className="p-1 hover:bg-slate-200 rounded transition-colors">
                    <MessageCircle className="w-4 h-4 text-slate-600" />
                  </button>
                  <button className="p-1 hover:bg-slate-200 rounded transition-colors">
                    <Copy className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
