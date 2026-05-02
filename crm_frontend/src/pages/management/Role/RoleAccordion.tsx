import React, { useState } from "react";
import Eye from "@/components/svg/Eye";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@radix-ui/react-checkbox";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";

export default function RoleAccordion() {
  const [openAccordion, setOpenAccordion] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  const roles = [
    {
      id: 1,
      photo: "https://via.placeholder.com/36",
      name: "Admin",
      phone: "+998901234567",
      email: "admin@example.com",
      birth: "1990-01-01",
      created: "2024-06-01",
    },
  ];

  return (
    <div className="border rounded-lg">
      
<button
  onClick={() => toggleAccordion(1)}
  className={`flex flex-col items-center gap-3 w-full px-[20px] py-[20px] rounded-[10px] bg-[#F9FAFB] transition-all ${
    openAccordion === 1 ? "shadow-sm" : ""
  }`}
>
  
  <div className="flex justify-between items-center w-full">


    <div className="flex justify-between items-center gap-4">
<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="none">
  <circle cx="5" cy="5" r="5" fill="#6941C6"/>
  <circle cx="5" cy="5" r="4.5" stroke="black" stroke-opacity="0.1"/>
</svg>
 <h1 className="text-[14px] font-bold leading-[20px] text-[#344054] font-nunito">
  Rollar ro‘yxati
</h1>

    </div>
    <ChevronDown
      size={18}
      className={`text-gray-500 transition-transform duration-200 ${
        openAccordion === 1 ? "rotate-180" : ""
      }`}
    />
  </div>
</button>


        {openAccordion === 1 && (
          <div className="p-4 border-t bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b">
                  <tr className="text-xs text-gray-600">
                    <th className="p-4 font-medium">
                      <Checkbox />
                    </th>
                    <th className="p-4 font-medium">Nomi</th>
                    <th className="p-4 font-medium">Telefon raqamlari</th>
                    <th className="p-4 font-medium">Email</th>
                    <th className="p-4 font-medium">Tug‘ilgan sanasi</th>
                    <th className="p-4 font-medium">Yaratilgan sana</th>
                    <th className="p-4 font-medium text-right">Amallar</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {roles.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4">
                        <Checkbox />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={r.photo}
                            alt={r.name}
                            className="w-9 h-9 rounded-full object-cover"
                          />
                          <span className="text-sm text-gray-900 font-medium">
                            {r.name}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-700">{r.phone}</td>
                      <td className="p-4 text-sm text-gray-700">{r.email}</td>
                      <td className="p-4 text-sm text-gray-700">{r.birth}</td>
                      <td className="p-4 text-sm text-gray-700">{r.created}</td>

                      <td className="p-4">
                        <div className="flex justify-end gap-2 text-gray-500">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-gray-100"
                          >
                            <Eye />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-gray-100"
                          >
                            <Pencil size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-gray-100 text-red-500"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50"
              >
                Previous
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant={i === 0 ? "secondary" : "ghost"}
                    className={`h-9 w-9 rounded-md text-sm ${
                      i === 0
                        ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {i + 1}
                  </Button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>)}