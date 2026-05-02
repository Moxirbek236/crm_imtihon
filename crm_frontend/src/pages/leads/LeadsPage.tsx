import LeadsHeader from "@/components/_leads/LeadsHeader";
import LeadsKanban from "@/components/_leads/LeadsKanban";

export default function LeadsPage() {
    return (
        <div className="px-6 py-4 min-h-screen ">
            <LeadsHeader />
            <LeadsKanban />
        </div>
    );
}
