import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

const StudentsList = ({ students, loading, selectedClass }) => {
  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-4">
        {loading
          ? "Talabalar yuklanmoqda..."
          : `${students.length} ta talaba (sinfi: ${selectedClass})`}
      </h2>

      {/* Skeleton Loader */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="animate-pulse bg-gray-100 h-20 rounded-lg"
            ></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <Card key={student.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage
                    src={
                      student.photo
                        ? `${import.meta.env.VITE_BASE_URL_FILE}/${student.photo}`
                        : undefined
                    }
                  />
                  <AvatarFallback>
                    {student.fullname?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <p className="font-medium">{student.fullname}</p>
                  <p className="text-sm text-gray-500">{student.phone}</p>
                </div>
              </div>

              <Button variant="ghost" size="icon">
                <MoreVertical className="h-5 w-5 text-gray-400" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </Card>
  );
};

export default StudentsList;
