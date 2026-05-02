import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import StudentLeftContentInfoSchl from "./StudentLeftContentInfoSchl";
import StudentLeftContentCoinSchl from "./StudentLeftContentCoinSchl";

export default function StudentLeftContentSchl() {
  return (
    <div className="lg:col-span-2 bg-white p-4 md:p-6 rounded-xl shadow-sm">
      <Tabs defaultValue="info" className="w-full">
        <TabsList className="grid w-full max-w-[280px] grid-cols-2 bg-gray-100 rounded-lg">
          <TabsTrigger value="info" className="text-xs md:text-sm">
            Ma'lumotlari
          </TabsTrigger>
          <TabsTrigger value="coin" className="text-xs md:text-sm">
            Coin
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4">
          <StudentLeftContentInfoSchl />
        </TabsContent>

        <TabsContent value="coin" className="mt-4">
          <StudentLeftContentCoinSchl />
        </TabsContent>
      </Tabs>
    </div>
  );
}

