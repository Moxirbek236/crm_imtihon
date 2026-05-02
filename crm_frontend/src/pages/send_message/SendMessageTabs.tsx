import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SendMessageGrid from "./SendMessageGrid";
import TelegramSubscribersTable from "./TelegramSubscribersTable";

export default function SendMessageTabs() {
    return (
        <div className="w-full bg-white rounded-[12px] p-6 shadow-xs border border-[#EAECF0]">
            <Tabs defaultValue="send-message" className="w-full">
                <TabsList className="flex justify-start gap-8 border-b border-[#F2F4F7] bg-transparent h-auto p-0 mb-6 rounded-none">
                    <TabsTrigger
                        value="send-message"
                        className="text-[14px] md:text-[15px] pb-4 px-1 transition-all relative font-[600] rounded-none border-b-2 border-transparent data-[state=active]:border-b-main data-[state=active]:text-main data-[state=active]:bg-transparent shadow-none data-[state=active]:shadow-none"
                    >
                        Xabar yuborish
                    </TabsTrigger>
                    <TabsTrigger
                        value="telegram-subscribers"
                        className="text-[14px] md:text-[15px] pb-4 px-1 transition-all relative font-[600] rounded-none border-b-2 border-transparent data-[state=active]:border-b-main data-[state=active]:text-main data-[state=active]:bg-transparent shadow-none data-[state=active]:shadow-none"
                    >
                        Telegram botga ulanganlar
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="send-message" className="mt-0 outline-none">
                    <SendMessageGrid />
                </TabsContent>
                <TabsContent value="telegram-subscribers" className="mt-0 outline-none">
                    <TelegramSubscribersTable />
                </TabsContent>
            </Tabs>
        </div>
    );
}
