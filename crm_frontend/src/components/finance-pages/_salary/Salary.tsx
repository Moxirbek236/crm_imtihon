import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SalaryCalculationSection from "./salary-calculation-section";
import SalaryPeriodSection from "./salary-period-section";

export default function Salary() {
  return (
    <div>
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Tabs */}
          <Tabs
            aria-setsize={20}
            defaultValue="calculation"
            className="space-y-4">
            {/* Tab Triggers */}
            <TabsList className="bg-gray-100 rounded-lg p-6 border border-slate-200 w-fit">
              <TabsTrigger
                value="calculation"
                className="px-4 py-4 text-sm font-medium rounded transition-colors">
                Ish haqi kalkulyatorini sozlash
              </TabsTrigger>
              <TabsTrigger
                value="period"
                className="px-4 py-4 text-sm font-medium rounded transition-colors">
                Ish haqi hisoblash davri
              </TabsTrigger>
            </TabsList>

            {/* Tab Contents */}
            <TabsContent value="calculation">
              <div className="flex flex-col gap-4">
                <SalaryCalculationSection />
                <SalaryPeriodSection />
              </div>
            </TabsContent>
            <TabsContent value="period"></TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
