import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Home, ArrowLeft } from "lucide-react";
import { NotFoundLogo } from "@/assets";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br p-4">
      <div className="w-full max-w-[1280px]">
        <CardContent className="pt-12 pb-12 px-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Left side - Text content */}
            <div className="flex-1 space-y-6">
              <div className="space-y-2">
                <p className="text-[16px] font-medium text-purple-600 uppercase tracking-wide">
                  404 xato
                </p>
                <h1 className="text-4xl mb-5 font-bold text-gray-900">
                  Page not found
                </h1>
                <p className="text-gray-600 text-base leading-relaxed">
                  Sorry, the page you are looking for does not exist.
                  The URL may be misspelled or the page may have been removed.
                </p>
              </div>

              <div className="space-y-3 pt-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={() => navigate(-1)}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft size={16} />
                    Orqaga qaytish
                  </Button>
                  <Button
                    onClick={() => navigate("/")}
                    className="flex items-center gap-2 bg-main"
                  >
                    <Home size={16} />
                    Bosh sahifa
                  </Button>
                </div>
              </div>
            </div>

            {/* Right side - Illustration */}
            <div className="flex-1 flex justify-center">
              <img src={NotFoundLogo} alt="Not Found" />
            </div>
          </div>
        </CardContent>
      </div>
    </div>
  );
}