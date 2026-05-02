import { useState, useEffect } from "react";
import { Plus, Search, Check, RefreshCw } from "lucide-react";
import { useGetAllSubjectsQuery } from "@/features/subjects/subjectsApi";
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

type Subject = {
  id: number;
  name: string;
  color: string;
  description: string;
  classes: number[];
};

export default function AttachSubjectModal({
  setSelectedSubjects,
  selectedSubjects = [],
}: {
  setSelectedSubjects: (subjects: Subject[]) => void;
  selectedSubjects?: Subject[];
}) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Lazy loading: faqat modal ochilganda yuklanadi
  const { data, isLoading, isError, refetch } = useGetAllSubjectsQuery(branchId, {
    skip: !isDialogOpen || !branchId,
  });
  const subjects: Subject[] = data?.data || [];

  // Dialog ochilganda, oldin tanlangan fanlarni initialize qilish
  useEffect(() => {
    if (isDialogOpen && selectedSubjects && selectedSubjects.length > 0) {
      const initialSelectedIds = selectedSubjects.map((s) => s.id);
      setSelectedSubjectIds(initialSelectedIds);
    } else if (isDialogOpen) {
      setSelectedSubjectIds([]);
    }
  }, [isDialogOpen, selectedSubjects]);

  const filteredSubjects = subjects.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSubject = (subjectId: number) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleConfirm = () => {
    const selectedSubjectsData = subjects.filter((s) =>
      selectedSubjectIds.includes(s.id)
    );
    setSelectedSubjects(selectedSubjectsData);
    setSearch("");
    setIsDialogOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Dialog yopilganda search va selectedSubjectIds ni reset qilish
      setSearch("");
      setSelectedSubjectIds([]);
    }
    setIsDialogOpen(open);
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="text-main text-sm flex mb-2 items-center hover:cursor-pointer gap-[6px] font-[600]">
          <Plus color="#6941C6" size={16} />
          Qo'shish
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Fanga biriktirish</DialogTitle>
          <DialogDescription>
            Bir yoki bir nechta fanni tanlang
          </DialogDescription>
        </DialogHeader>

        <div className="relative mb-3">
          <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Fan qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border rounded-md text-sm outline-none focus:ring-2 focus:ring-main"
          />
        </div>

        <div className="max-h-[320px] overflow-y-auto border rounded-md">
          {isLoading ? (
            <p className="text-center text-gray-400 py-4 text-sm">
              Yuklanmoqda...
            </p>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-6 gap-2">
              <p className="text-sm text-red-500">Ma'lumot yuklanmadi</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                <RefreshCw size={14} />
                Qayta yuklash
              </button>
            </div>
          ) : filteredSubjects.length === 0 ? (
            <p className="text-center text-gray-400 py-4 text-sm">
              Fanlar topilmadi
            </p>
          ) : (
            filteredSubjects.map((subject) => (
              <div
                key={subject.id}
                onClick={() => toggleSubject(subject.id)}
                className={`flex items-center gap-3 p-3 cursor-pointer transition border-b last:border-b-0 ${
                  selectedSubjectIds.includes(subject.id)
                    ? "bg-indigo-50"
                    : "hover:bg-gray-50"
                }`}
              >
                <div
                  className={`w-5 h-5 border-2 rounded flex items-center justify-center transition ${
                    selectedSubjectIds.includes(subject.id)
                      ? "bg-main border-main"
                      : "border-gray-300"
                  }`}
                >
                  {selectedSubjectIds.includes(subject.id) && (
                    <Check className="w-3 h-3 text-white" />
                  )}
                </div>

                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: subject.color }}
                >
                  <span className="text-white font-bold text-sm">
                    {subject.name.charAt(0).toUpperCase()}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {subject.name}
                    </p>
                    <span className="text-xs text-gray-500">
                      {subject.classes.length} sinf
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-500">
                      {subject.description}
                    </p>
                  </div>
                  
                  {subject.classes.length > 0 && (
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      {subject.classes.map((classNum) => (
                        <span
                          key={classNum}
                          className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                        >
                          {classNum}-sinf
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {selectedSubjectIds.length > 0 && (
          <div className="text-xs text-main font-medium mt-2">
            {selectedSubjectIds.length} ta fan tanlandi
          </div>
        )}

        <DialogFooter className="flex justify-end gap-2 mt-4">
          <DialogClose asChild>
            <Button variant="outline">Bekor qilish</Button>
          </DialogClose>
          <Button
            onClick={handleConfirm}
            disabled={selectedSubjectIds.length === 0}
            className="bg-main hover:bg-indigo-700"
          >
            Qo'shish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}