"use client";

import { useState } from "react";

import GroupsInfo from "@/components/_groups/GroupsInfo";
import GroupTable from "@/components/_groups/GroupsTable";
import GroupsTableArchieve from "@/components/_groups/GroupsTableArchieve";
import GroupHeader from "@/components/_groups/GropusHeader";

export default function Groups() {
  const [activeTab, setActiveTab] = useState("groups");

  return (
    <div className="px-6 min-vh-100">
      <GroupHeader activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Show GroupsInfo for both tabs if needed */}
      <GroupsInfo />

      {/* Conditionally render table based on active tab */}
      {activeTab === "groups" ? <GroupTable /> : <GroupsTableArchieve />}
    </div>
  );
}
