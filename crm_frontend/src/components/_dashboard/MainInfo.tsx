import { useEffect, type JSX } from "react";
import Aos from "aos";
import Chart from "./Charts";
import Cards from "./Cards";
import Schedule from "./Schedule";

export default function MainInfo(): JSX.Element {
  useEffect(() => {
    Aos.init({
      duration: 1000,
      once: true,
    });
  }, []);

  return (
    <div className="flex flex-col gap-3 mt-3 w-full max-w-full overflow-hidden">
      <Cards />
      <div className="grid grid-cols-1 w-full">
        <div className="w-full min-w-0 overflow-hidden">
          <Chart />
        </div>
      </div>
      <div className="w-full min-w-0 overflow-hidden">
        <Schedule />
      </div>
    </div>
  );
}
