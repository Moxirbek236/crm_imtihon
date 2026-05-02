import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGetClassInfoQuery } from "@/features/classes/classApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";

import Groups2 from "@/components/svg/Groups2";
import Education from "@/components/svg/Education";
import Glases from "@/components/svg/Glases";

const ICONS = {
  classes: Groups2,
  teachers: Glases,
  students: Education,
};

// Skeleton loader for cards - prevents layout shift
function CardSkeleton() {
  return (
    <div className="grid xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="p-5 border-none rounded-xl">
          <CardContent className="p-0 animate-pulse">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
            <div className="h-4 w-24 bg-gray-200 rounded mt-4" />
            <div className="h-8 w-16 bg-gray-200 rounded mt-2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ClassMainInfo() {
  const branchId = useSelector((s: RootState) => s.branch.branchId);

  const { data, isLoading } = useGetClassInfoQuery(Number(branchId), {
    skip: !branchId,
  });

  // Skeleton loader - same layout, no flicker
  if (isLoading) return <CardSkeleton />;

  const info = data?.data;

  const cards = [
    {
      key: "classes",
      title: "Jami sinflar",
      number: info?.totalClasses ?? 0,
    },
    {
      key: "teachers",
      title: "O'qituvchilar",
      number: info?.totalTeachers ?? 0,
      avatars: info?.teachers,
    },
    {
      key: "students",
      title: "O'quvchilar",
      number: info?.totalStudents ?? 0,
      avatars: info?.students,
    },
  ];

  return (
    <div className="grid xl:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3 sm:gap-4">
      {cards.map(({ key, title, number, avatars }) => {
        const Icon = ICONS[key as keyof typeof ICONS];

        return (
          <Card
            key={key}
            className="p-4 sm:p-5 border-none rounded-xl hover:shadow-md transition"
          >
            <CardContent className="p-0">
              <div className="flex justify-between">
                <div className="bg-gray-100 rounded-lg p-2 scale-90 sm:scale-100 origin-left">
                  <Icon />
                </div>
              </div>

              <p className="text-xs sm:text-sm text-gray-500 mt-3 sm:mt-4">{title}</p>

              <div className="flex items-center justify-between mt-1 sm:mt-2">
                <p className="text-2xl sm:text-3xl font-bold text-[#181D27]">{number}</p>

                {avatars?.length > 0 && (
                  <div className="flex -space-x-2">
                    {avatars.slice(0, 5).map((a: any, i: number) => (
                      <Avatar
                        key={i}
                        className="w-7 h-7 sm:w-8 sm:h-8 border-2 border-white"
                      >
                        <AvatarImage
                          src={a.photo ? `${BASE_URL_FILE}/${a.photo}` : undefined}
                        />
                        <AvatarFallback className="text-[10px]">U</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
