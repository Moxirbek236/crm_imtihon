import { useState } from "react";
import TeachersTable from "@/components/_teachers/TeacherTable";
import TeachersTableArchive from "@/components/_teachers/TeacherTableArchive";
import TeacherHeader from "@/components/_teachers/TeacherHeader";
import TeacherTableSchl from "@/modes/private-school/apps/_components/teachers/TeacherTableSchl";
import TeacherArchiveSchl from "@/modes/private-school/apps/_components/teachers/TeacherArchiveSchl";
import { useSelector } from "react-redux";

export default function TeacherPage() {
  const [activeTab, setActiveTab] = useState("active");
  const [filters, setFilters] = useState<{ search?: string }>({});
  const user = useSelector((state: any) => state.user.profile);

  const handleFilterChange = (newFilters: { search?: string }) => {
    setFilters(newFilters);
  };

  return (
    <div className="px-6">
      <TeacherHeader
        onTabChange={setActiveTab}
        activeTab={activeTab}
        onFilterChange={handleFilterChange}
      />

      {/* LAZY LOADING: Faqat aktiv tab renderlanadi */}
      {user.status === "PRIVATE" ? (
        <>
          {activeTab === "active" && <TeacherTableSchl filters={filters} />}
          {activeTab === "archive" && <TeacherArchiveSchl />}
        </>
      ) : (
        <>
          {activeTab === "active" && <TeachersTable filters={filters} />}
          {activeTab === "archive" && <TeachersTableArchive />}
        </>
      )}
    </div>
  );
}
