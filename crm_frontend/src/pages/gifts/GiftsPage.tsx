import GiftAppTeacher from "@/modes/learning-center/apps/teachers/_components/_gifts/GiftAppTeacher";
import GiftsAll from "@/components/_gifts/GiftsAll";
import GiftsHeader from "@/components/_gifts/GiftsHeader";
import { useAuth } from "@/contexts/AuthContext";
import GiftAppStudent from "@/components/student-app/GiftAppStudent";
import { deniedRoles } from "@/lib/constants";
import { useState } from "react";

function RoleBasedComponent(role) {
  switch (role) {
    case "TEACHER":
      return <GiftAppTeacher />;

    case "STUDENT":
      return <GiftAppStudent />;

    case "SCHOOL_STUDENT":
      return <GiftAppStudent />;

    default:
      return <GiftsAll />;
  }
}

export default function GiftsPage() {
  const { role } = useAuth();

  // true = yashirish kerak
  const isDenied = role ? deniedRoles.includes(role) : false;

  return (
    <div className="px-3 sm:px-6 min-vh-100 mb-4">
      <GiftsHeader />

      {RoleBasedComponent(role)}
    </div>
  );
}
