import { Card, CardContent } from "@/components/ui/card";
import Groups2 from "../svg/Groups2";
import Education from "../svg/Education";
import Glases from "../svg/Glases";
import { useGetGroupReportQuery } from "@/features/group/groupApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useEffect } from "react";
import Loader from "../customUI/Loader";
import EmptyData from "../ui/EmptyData";

export default function GroupsInfo() {
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const { data, isLoading, isError, refetch } = useGetGroupReportQuery(
    Number(branchId),
    { skip: !branchId },
  );

  // 🔁 Har doim yangilanishi uchun
  useEffect(() => {
    if (!branchId) return; // guard: don't call refetch when query was skipped
    refetch();
  }, [refetch, branchId]);

  if (isLoading) {
    return (
      <p>
        <Loader />
      </p>
    );
  }

  const report = data?.data;

  // 🧩 Ma'lumotlar xavfsiz tarzda olinadi
  const counts = {
    group: report?._count?.group ?? 0,
    Teacher: report?._count?.Teacher ?? 0,
    student: report?._count?.student ?? 0,
  };

  const teacherAvatars =
    report?.teachers
      ?.filter((t: any) => t.photo)
      .slice(0, 5)
      .map((t: any) => `${BASE_URL_FILE}/${t.photo}`) || [];

  const studentAvatars =
    report?.students
      ?.filter((s: any) => s.photo)
      .slice(0, 5)
      .map((s: any) => `${BASE_URL_FILE}/${s.photo}`) || [];

  const cards = [
    { icon: Groups2, title: "Jami guruhlar", number: counts.group },
    {
      icon: Glases,
      title: "O'qituvchilar",
      number: counts.Teacher,
      avatars: teacherAvatars,
    },
    {
      icon: Education,
      title: "O'quvchilar",
      number: counts.student,
      avatars: studentAvatars,
    },
  ];

  return (
    <div className="grid xl:grid-cols-3 mt-[20px] md:grid-cols-2 grid-cols-1 gap-4">
      {cards.map((item, index) => {
        const Icon = item.icon;
        return (
          <Card
            key={index}
            className="py-[20px] px-[20px] border-none rounded-xl hover:shadow-md transition">
            <CardContent className="flex flex-col justify-between p-0 h-full">
              <div className="flex justify-between items-start">
                <div className="bg-gray-100 rounded-lg p-2">
                  <Icon />
                </div>
                <button className="text-gray-400">⋮</button>
              </div>
              <p className="text-sm text-gray-500 mt-[20px]">{item.title}</p>
              <div className="flex items-center justify-between">
                <div className="mt-[8px]">
                  <p className="text-[36px] font-bold text-[#181D27]">
                    {item.number}
                  </p>
                </div>
                {item.avatars && item.avatars.length > 0 && (
                  <div className="flex -space-x-2 mt-4">
                    {item.avatars.map((src, i) => (
                      <Avatar key={i} className="w-8 h-8 border-2 border-white">
                        <AvatarImage
                          src={src}
                          alt="avatar"
                          className="object-cover"
                        />
                        <AvatarFallback>U</AvatarFallback>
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
