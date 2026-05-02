import type { RootState } from "@/app/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import { useSelector, useDispatch } from "react-redux";
import { setBranchId } from "@/features/branchs/branchSlice";
import SubjectCreate from "../_components/subjects/SubjectCreate";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGetAllSubjectsQuery,
  useGetArchivedSubjectsQuery,
  useToggleSubjectStatusMutation,
} from "@/features/subjects/subjectsApi";
import SubjectDelete from "../_components/subjects/SubjectDelete";
import SubjectEdit from "../_components/subjects/SubjectEdit";
import { RotateCcw, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation } from "react-router-dom";

export default function SubjectsPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isActivePath = location.pathname.endsWith("/subjects");
  
  const { data: branches, refetch: refetchBranches } = useGetBranchIdNamesQuery("ACTIVE", {
    skip: !isActivePath,
  });
  const [currentTab, setCurrentTab] = useState("active");

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  // Active subjects - faqat aktiv tabda
  const { data: activeData, isLoading: isActiveLoading, refetch: refetchActive } =
    useGetAllSubjectsQuery(branchId, { skip: !branchId || !isActivePath || currentTab !== "active" });
  const subjects = activeData?.data || [];

  // Archived subjects - faqat arxiv tabda
  const { data: archivedData, isLoading: isArchiveLoading, refetch: refetchArchive } =
    useGetArchivedSubjectsQuery(branchId, {
      skip: !branchId || !isActivePath || currentTab !== "archive",
    });
  const archivedSubjects = archivedData?.data || [];

  const [toggleStatus] = useToggleSubjectStatusMutation();

  const handleTabChange = (value: string) => {
    if (value.startsWith("filial-")) {
      const selectedId = Number(value.replace("filial-", ""));
      dispatch(setBranchId(selectedId));
    }
  };

  const getSoftColor = (hex: string) => {
    if (!hex) return "#F3F4F6";
    return hex + "20";
  };

  const restoreSubject = async (id: number) => {
    try {
      await toggleStatus(id).unwrap();
      toast.success("Fan qayta tiklandi!");
    } catch {
      toast.error("Xatolik! Qayta tiklab bo‘lmadi.");
    }
  };

  // Qayta yuklash funksiyasi
  const handleRefresh = () => {
    refetchBranches();
    if (currentTab === "active") refetchActive();
    else refetchArchive();
  };

  return (
    <div className="bg-white rounded-[10px] p-[24px] ">
      <div className="flex items-center justify-between mb-[18px]">
        <div className="flex items-center gap-3">
          <h2 className="text-[18px] text-[#101828] font-[600]">Fanlar</h2>
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
            title="Qayta yuklash"
          >
            <RefreshCw size={16} />
          </button>
        </div>
        <SubjectCreate />
      </div>

      <Tabs
        onValueChange={setCurrentTab}
        defaultValue="active"
        className="w-full">
        <div className="flex items-center gap-2">
          <TabsList className="flex justify-start gap-2 border-b border-gray-200 overflow-x-auto">
            <TabsTrigger value="active">Faol</TabsTrigger>
            <TabsTrigger value="archive">Arxiv</TabsTrigger>
          </TabsList>

          {/* Filiallar */}
          {branches && (
            <Select
              value={branchId?.toString()}
              onValueChange={(value) => dispatch(setBranchId(Number(value)))}>
              <SelectTrigger className="w-[120px] h-9">
                <SelectValue placeholder="Filialni tanlang" />
              </SelectTrigger>

              <SelectContent>
                {branches.map((b: any) => (
                  <SelectItem key={b.id} value={b.id.toString()}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* ACTIVE SUBJECTS */}
        <TabsContent value="active" className="mt-4">
          {isActiveLoading ? (
            <div className="text-center py-6 text-gray-500">Yuklanmoqda...</div>
          ) : subjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 ">
              {subjects.map((sub: any) => (
                <div
                  key={sub.id}
                  className="p-[20px] bg-[#F9FAFB] flex items-center justify-between rounded-[10px] hover:shadow-md transition-shadow">
                  <div>
                    <span className="text-[16px] text-[#344054] font-[700] block">
                      {sub.name}
                    </span>
                    <p className="text-[14px] text-[#475467] mt-1">
                      {sub.description || "Izoh yo‘q"}
                    </p>

                    <div className="flex items-center gap-2 mt-[10px] flex-wrap">
                      {sub.classes?.map((cls: number) => (
                        <span
                          key={cls}
                          className="px-2 py-[2px] text-xs rounded-md border bg-white text-gray-700">
                          {cls}-sinf
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded-full"
                        style={{
                          backgroundColor: getSoftColor(sub.color),
                          border: `2px solid ${sub.color}`,
                        }}
                      />
                      <span className="text-sm">{sub.color}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-[12px] opacity-70 hover:opacity-100 transition-opacity">
                    <SubjectEdit subject={sub} />
                    <SubjectDelete
                      subjectId={sub.id}
                      subjectName={sub.name}
                      type="active"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">Fanlar yo‘q</div>
          )}
        </TabsContent>

        {/* ARCHIVED SUBJECTS */}
        <TabsContent value="archive" className="mt-4">
          {isArchiveLoading ? (
            <div className="text-center py-6 text-gray-500">Yuklanmoqda...</div>
          ) : archivedSubjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {archivedSubjects.map((sub: any) => (
                <div
                  key={sub.id}
                  className="p-[20px] bg-[#F3F4F6] flex justify-between rounded-[10px] border border-gray-300">
                  <div>
                    <span className="text-[16px] font-[700] text-[#475467]">
                      {sub.name}
                    </span>
                    <p className="text-[14px] text-gray-600 mt-1">
                      {sub.description || "Izoh yo‘q"}
                    </p>
                  </div>

                  {/* Restore Button */}
                  <div>
                    <button
                      className="p-2 rounded-md bg-green-100 hover:bg-green-200 transition"
                      onClick={() => restoreSubject(sub.id)}>
                      <RotateCcw className="w-5 h-5 text-green-700" />
                    </button>
                    <SubjectDelete
                      subjectId={sub.id}
                      subjectName={sub.name}
                      type="archive"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              Arxivda fanlar mavjud emas
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
