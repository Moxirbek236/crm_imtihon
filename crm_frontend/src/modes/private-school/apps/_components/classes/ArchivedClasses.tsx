import { useAuth } from "@/contexts/AuthContext";
import {
  useGetArchiveClassQuery,
  useUnArchiveClassMutation,
} from "@/features/classes/classApi";

import EmptyData from "@/components/ui/EmptyData";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { IoReturnUpBack } from "react-icons/io5";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import ClassDeleteModal from "./ClassDeleteModal";

export default function ArchivedClasses() {
  const { branchId: userBranchId } = useAuth();
  const activeBranchId = userBranchId;

  const { data, isLoading } = useGetArchiveClassQuery(activeBranchId);
  const classes = data?.data || [];

  const [unArchiveClass, { isLoading: isRestoring }] =
    useUnArchiveClassMutation();

  const [restoringId, setRestoringId] = useState<number | null>(null);

  // 🔥 Modal uchun state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<any>(null);

  const handleRestore = async (id: number) => {
    setRestoringId(id);
    try {
      await unArchiveClass(id).unwrap();
    } finally {
      setRestoringId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full mt-4">
        <div className="border rounded-lg bg-white shadow-sm p-8 text-center">
          <div className="text-gray-600">Arxivlangan sinflar yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full my-4">
      <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-full">
            <thead className="bg-gray-50 border-b">
              <tr className="text-[10px] sm:text-xs text-gray-600">
                <th className="p-2 sm:p-4 font-medium">Sinif</th>
                <th className="p-2 sm:p-4 font-medium">Xonasi</th>
                <th className="p-2 sm:p-4 font-medium">Sinif rahbari</th>
                <th className="p-2 sm:p-4 font-medium">Talabalar</th>
                <th className="p-2 sm:p-4 font-medium">To‘lov</th>
                <th className="p-2 sm:p-4 font-medium w-8 sm:w-10"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {classes.map((item: any, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm font-medium text-gray-900">
                    {item.className}
                  </td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700 whitespace-nowrap">{item.room}</td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700">
                    {item.classTeacher ? (
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <Avatar className="w-6 h-6 sm:w-8 sm:h-8">
                          <AvatarImage
                            src={item.classTeacher.photo}
                            alt={item.classTeacher.fullname}
                          />
                          <AvatarFallback className="text-[8px] sm:text-xs">
                            {item.classTeacher.fullname
                              .split(" ")
                              .map((w: string) => w[0])
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>

                        <span className="truncate max-w-[60px] sm:max-w-none">{item.classTeacher.fullname}</span>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700">
                    {item.studentCount}
                  </td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700 whitespace-nowrap">
                    {item.price?.toLocaleString("uz-UZ")}
                    <span className="hidden xs:inline"> so‘m</span>
                  </td>

                  <td className="p-2 sm:p-4 flex items-center gap-2 text-[10px] sm:text-sm text-gray-700">
                    {/* 🔄 Restore */}
                    <button
                      disabled={restoringId === item.classId}
                      onClick={() => handleRestore(item.classId)}
                      className={`p-1.5 hover:bg-gray-100 rounded-md transition-colors ${restoringId === item.classId
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                        }`}
                    >
                      {restoringId === item.classId ? (
                        <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-t border-gray-400"></div>
                      ) : (
                        <IoReturnUpBack size={window.innerWidth < 640 ? 14 : 18} />
                      )}
                    </button>

                    {/* 🗑 Delete */}
                    <button
                      onClick={() => {
                        setSelectedClass(item);
                        setDeleteOpen(true);
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-md flex items-center gap-1"
                    >
                      <Trash2 size={window.innerWidth < 640 ? 14 : 16} />
                      <span className="hidden xs:inline text-[10px] sm:text-sm font-medium">O‘chirish</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {classes.length === 0 && <EmptyData />}
        </div>
      </div>

      {/* DELETE MODAL */}
      <ClassDeleteModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        classId={selectedClass?.classId}
        className={selectedClass?.className}
        type="archive"
      />
    </div>
  );
}
