import { christmasStatus } from "@/lib/delivery";
import { isHoliday } from "@/data/holiday";

// The slim ribbon: promises the store can stand behind, and the real Christmas order-by date.
function messages() {
  const xmas = christmasStatus();
  return [
    "Free tracked shipping on every order",
    xmas.inTime ? `Order by ${xmas.cutoffLabel} with Express for Christmas delivery` : "Free delivery in as quick as 8 days",
    "30-day money-back guarantee",
    "3 paper rolls + colour pens in the box",
  ];
}

export default function AnnouncementBar() {
  const list = messages();
  const xmas = isHoliday();

  // The list is rendered twice so the strip loops seamlessly as it slides left.
  return (
    <div className={xmas ? "candy-stripe text-white" : "bg-evergreen text-cream/90"}>
      <div className="marquee-viewport flex h-8 items-center overflow-hidden sm:h-9">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {list.map((message) => (
                <span
                  key={message}
                  className="flex shrink-0 items-center whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.18em] sm:text-[11px]"
                >
                  <span className="px-6 sm:px-9">{message}</span>
                  <span className={xmas ? "text-[13px] text-white" : "text-gold/70"}>{xmas ? "❄" : "·"}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
