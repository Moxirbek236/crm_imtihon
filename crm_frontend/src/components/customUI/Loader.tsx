import React from "react";
import { Spinner } from "../ui/spinner";

export default function Loader() {
  return (
    <div className="flex justify-center items-center h-screen">
      <div className="flex flex-col items-center gap-3">
        <Spinner className="w-10 h-10" />
        <p className="text-gray-600 text-sm">Ma’lumotlar yuklanmoqda...</p>
      </div>
    </div>
  );
}
