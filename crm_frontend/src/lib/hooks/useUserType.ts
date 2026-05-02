import {
  useGetAllStudentsQuery,
  useGetSchoolStudentsQuery,
} from "@/features/student/studentApi";
import {
  useGetAllTeachersQuery,
  useGetSchoolTeachersAllQuery,
  useGetTeachersNotGroupQuery,
} from "@/features/teacher/teacherApi";
import { useState, useEffect } from "react";

export function useUsersByType(
  userType: "student" | "teacher",
  mode: string,
  branchId: number,
  isEnabled: boolean = true,
  search: string = "",
  page: number = 1
) {
  // Determine skip condition
  const shouldSkip = !branchId || !isEnabled;

  // For PRIVATE mode
  const schoolStudentsResult = useGetSchoolStudentsQuery(
    { branchId, search, page },
    { skip: shouldSkip || mode !== "PRIVATE" || userType !== "student" }
  );

  const teachersNotGroupResult = useGetTeachersNotGroupQuery(
    { branchId, search, page, limit: 100 },
    {
      skip: shouldSkip || mode !== "PRIVATE" || userType !== "teacher",
    }
  );

  // For general school mode
  const allStudentsResult = useGetAllStudentsQuery(
    { branchId, search, page },
    { skip: shouldSkip || mode === "PRIVATE" || userType !== "student" }
  );

  const allTeachersResult = useGetAllTeachersQuery(
    { branchId, search, page },
    { skip: shouldSkip || mode === "PRIVATE" || userType !== "teacher" }
  );

  // Return correct result based on mode and userType
  if (mode === "PRIVATE") {
    return userType === "student"
      ? schoolStudentsResult
      : teachersNotGroupResult;
  }

  return userType === "student" ? allStudentsResult : allTeachersResult;
}

// src/hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
