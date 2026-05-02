import CommonHeader from "../components/common/CommonHeader";
import Navbar from "../components/common/Navbar";
import PricingPlan from "../components/common/PrincingPlan";

export default function Plan() {
  return (
    <div className="px-6 min-h-screen ">
      <CommonHeader
        title={"Oylik tariflar"}
        desc={
          "Kerakli tarifni tanlang va to'lov qiling. EduCoin bilan ta'lim markazingizni rivojlantiring."
        }
      />
      <PricingPlan />
    </div>
  );
}
