import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import React from "react";

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 text-center px-4">
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full">
        <div className="flex justify-center mb-4">
          <div className="bg-red-100 p-4 rounded-full">
            <Lock className="w-10 h-10 text-red-600" />
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
          Kirish taqiqlangan
        </h1>
        <p className="text-gray-600 mb-6">
          Sizda ushbu sahifaga kirish uchun yetarli huquq yo‘q.
        </p>

        <div className="flex gap-3 justify-center">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="rounded-xl px-6">
            ⬅️ Orqaga
          </Button>

          <Button
            onClick={() => navigate("/login")}
            className="rounded-xl px-6 bg-red-600 hover:bg-red-700">
            🔑 Login sahifasiga
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
