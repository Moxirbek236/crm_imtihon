import { Search, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface EmptyDataProps {
  onRetry?: () => Promise<any> | void;
}

export default function EmptyData({ onRetry }: EmptyDataProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    if (!onRetry) return;

    try {
      setIsRetrying(true);
      await onRetry(); // refetch()
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] text-center text-gray-600">
      <div className="p-4 bg-gray-100 rounded-full mb-4">
        <Search className="w-10 h-10 text-gray-400" />
      </div>

      <h2 className="text-lg font-semibold text-gray-900 mb-1">
        Ma'lumot topilmadi
      </h2>

      <p className="text-sm text-gray-500 max-w-sm mb-4">
        Ma'lumotlar yuklanmadi yoki bo‘sh. Qayta urinib ko‘ring.
      </p>

      {onRetry && (
        <Button
          variant="outline"
          onClick={handleRetry}
          disabled={isRetrying}
          className="flex items-center gap-2 min-w-[150px]"
        >
          {isRetrying ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Yuklanmoqda...
            </>
          ) : (
            <>
              <RefreshCw size={16} />
              Qayta urinish
            </>
          )}
        </Button>
      )}
    </div>
  );
}
