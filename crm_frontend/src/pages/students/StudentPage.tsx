// StudentPage.tsx
import { useState } from "react";

import StudentTableArchive from "@/components/_students/StudentTableArchive";
import StudentTableSchl from "@/modes/private-school/apps/_components/students/StudentTableSchl";
import StudentArchiveSchl from "@/modes/private-school/apps/_components/students/StudentArchiveSchl";
import { useSelector } from "react-redux";
import StudentHeader from "@/components/_students/StudentsHeader";
import StudentTable from "@/components/_students/StudetTable";
import StudentHistoryTable from "@/components/_students/StudentHistoryTable";
import StudentHistoryTableSchl from "@/modes/private-school/apps/_components/students/StudentHistoryTableSchl";

interface StudentFilters {
  phone?: string;
  birthdate?: string;
  groupId?: number;
  search?: string;
}

interface SortState {
  fullnameSort: string;
  classNumberSort: string;
  coinSort: string;
}

export default function StudentPage() {
  const [activeTab, setActiveTab] = useState("active");
  const [filters, setFilters] = useState<StudentFilters>({});
  const [sort, setSort] = useState<SortState>({
    fullnameSort: "default",
    classNumberSort: "default",
    coinSort: "default",
  });

  const user = useSelector((state: any) => state.user.profile);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setFilters({});
    setSort({ fullnameSort: "default", classNumberSort: "default", coinSort: "default" });
  };

  const handleFilterChange = (newFilters: StudentFilters) => {
    setFilters(newFilters);
  };

  return (
    <div className="px-6 min-h-screen">
      <>
        {/* Header tabs */}
        <StudentHeader
          onTabChange={handleTabChange}
          activeTab={activeTab}
          onFilterChange={handleFilterChange}
          sort={sort}
          onSortChange={setSort}
        />

        {/* Private school bo'lsa boshqa layout */}
        {user.status === "PRIVATE" ? (
          activeTab === "archive" ? (
            <StudentArchiveSchl />
          ) : activeTab === "history" ? (
            <StudentHistoryTableSchl />
          ) : (
            <StudentTableSchl filters={filters} sort={sort} />
          )
        ) : activeTab === "archive" ? (
          <StudentTableArchive />
        ) : activeTab === "history" ? (
          <StudentHistoryTable />
        ) : (
          <StudentTable filters={filters} sort={sort} />
        )}
      </>
    </div>
  );
}
