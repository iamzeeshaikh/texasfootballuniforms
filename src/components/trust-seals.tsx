import { PencilRuler, ShieldCheck, LockKeyhole, Truck } from "lucide-react";

/**
 * Guarantee seals + "We accept PayPal" (sports-site standard: the PayPal
 * invoice emailed after proof approval is the only payment method, so no card
 * logos). Every line restates something the site already promises: free US
 * shipping (Merchant shipping settings), the remake/refund cover in
 * /return-policy/, and the free mockup before anything is invoiced.
 */
const SEALS = [
  { icon: LockKeyhole, title: "Secure Checkout", sub: "SSL encrypted, no card taken here" },
  { icon: ShieldCheck, title: "Our Mistake, Our Cost", sub: "Free remake or refund" },
  { icon: Truck, title: "Free US Shipping", sub: "2 to 5 business days after dispatch" },
  { icon: PencilRuler, title: "Free Mockup", sub: "Approve before you pay" },
];

export function TrustSeals({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div
      aria-label="Our guarantees"
      className={
        dark
          ? "flex flex-col items-center gap-4"
          : "flex flex-col gap-4 rounded-2xl border border-[rgba(11,31,58,0.1)] bg-white px-4 py-4"
      }
    >
      <div
        className={
          dark
            ? "flex flex-wrap justify-center gap-x-8 gap-y-4"
            : "grid grid-cols-1 gap-3 sm:grid-cols-2"
        }
      >
        {SEALS.map(({ icon: Icon, title, sub }) => (
          <div key={title} className="flex items-center gap-2.5">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                dark ? "bg-white/10 text-[var(--color-gold)]" : "bg-[var(--color-navy)] text-[var(--color-gold)]"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <strong className={`text-sm font-bold ${dark ? "text-white" : "text-[var(--color-navy)]"}`}>
                {title}
              </strong>
              <small className={`text-xs ${dark ? "text-white/60" : "text-[var(--color-navy-soft)]"}`}>
                {sub}
              </small>
            </span>
          </div>
        ))}
      </div>
      <div className={`flex items-center gap-2 text-sm ${dark ? "text-white/60" : "text-[var(--color-navy-soft)]"}`}>
        <span>We accept</span>
        <span role="img" aria-label="PayPal" className="text-lg font-extrabold italic leading-none tracking-tight">
          <span className={dark ? "text-white" : "text-[#253b80]"}>Pay</span>
          <span className={dark ? "text-[#2fb4ff]" : "text-[#179bd7]"}>Pal</span>
        </span>
      </div>
    </div>
  );
}
