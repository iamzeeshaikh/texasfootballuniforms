import type { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { createMetadata } from "@/lib/seo";
import { company } from "@/lib/site";

/**
 * Every number on this page must equal the Merchant Center shipping settings
 * for account 5888572519: free, US only, 5 to 10 business days handling,
 * 2 to 5 business days transit, business days Monday to Friday, 5 pm Central
 * order cutoff. Change Merchant and this page together, never one alone.
 */
const LAST_UPDATED = "November 25, 2026";

export const metadata: Metadata = createMetadata({
  title: "Shipping Policy | Texas Football Uniforms",
  description:
    "Free shipping on every US order. Custom football uniforms are made in 5 to 10 business days after you approve the mockup and arrive 2 to 5 business days after dispatch.",
  path: "/shipping-policy/",
});

const summary = [
  { title: "Free, every order", text: "No shipping charge at any quantity, to any address in the 50 states." },
  { title: "United States only", text: "We do not ship outside the US, so checkout only accepts US addresses." },
  { title: "5–10 business days", text: "Production time after you approve the mockup and the invoice is paid." },
  { title: "2–5 business days", text: "Time in transit once the order leaves us, by tracked carrier." },
];

const timeline = [
  {
    title: "You order and we send the mockup",
    text: "Place the order online at the listed starting-from price, or ask for a quote. A free digital mockup follows, normally within 24 hours. The shipping clock has not started yet: nothing is made until you approve.",
  },
  {
    title: "You approve and pay the PayPal invoice",
    text: "Once you approve the mockup we email a PayPal invoice. That is the only way to pay, and no card details are taken on this website.",
  },
  {
    title: "Production: 5 to 10 business days",
    text: "Printing, cutting, sewing and the size-count check against your roster. Most jersey orders sit at the short end; full uniform programs and large rosters at the long end.",
  },
  {
    title: "Transit: 2 to 5 business days",
    text: "The order ships by tracked carrier and you get the tracking number by email the day it leaves. Most Texas addresses are at the short end of that window.",
  },
];

export default function ShippingPolicyPage() {
  return (
    <section className="section-space">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="surface-card p-6 sm:p-10">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Shipping Policy", path: "/shipping-policy/" },
            ]}
          />
          <div className="flex items-center gap-3">
            <Truck className="h-8 w-8 shrink-0 text-[var(--color-red)]" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-red)]">
              Delivery &amp; Timing
            </p>
          </div>
          <h1 className="mt-5 text-4xl text-[var(--color-navy)] sm:text-6xl">Shipping Policy</h1>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-navy-soft)]">
            Last updated {LAST_UPDATED} · Applies to every order delivered in the United States
          </p>
          <p className="mt-6 text-lg">
            Every uniform is made for one roster, so delivery has two parts: the days we spend
            making it and the days the carrier spends bringing it to you. This page gives both,
            what shipping costs (nothing) and where we ship (the US).
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {summary.map((item) => (
              <div
                key={item.title}
                className="rounded-[22px] border border-[var(--color-border)] bg-white/70 p-5"
              >
                <p className="font-display text-xl uppercase tracking-[0.06em] text-[var(--color-navy)]">
                  {item.title}
                </p>
                <p className="mt-2 text-sm">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card mt-8 p-6 sm:p-10">
          <h2 className="text-3xl text-[var(--color-navy)] sm:text-4xl">Where We Ship</h2>
          <p className="mt-4">
            We ship to addresses in all 50 US states: a school athletic office, a field house, a
            club treasurer&rsquo;s home or a business address. We do not ship to other countries,
            and checkout only accepts a US delivery address.
          </p>

          <h2 className="mt-10 text-3xl text-[var(--color-navy)] sm:text-4xl">What Shipping Costs</h2>
          <p className="mt-4">
            Nothing. Shipping is free on every order with no minimum order value, whether it is ten
            practice jerseys or a full varsity program. The starting-from price on each product page
            and the total on your invoice already include delivery, and prices are in US dollars.
          </p>

          <h2 className="mt-10 text-3xl text-[var(--color-navy)] sm:text-4xl">How Long Delivery Takes</h2>
          <p className="mt-4">
            Business days are Monday to Friday, excluding US public holidays. Orders approved and
            paid after 5 pm Central Time count from the next business day.
          </p>
          <ol className="mt-6 space-y-5">
            {timeline.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-navy)] font-display text-2xl text-[var(--color-gold)]">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-2xl text-[var(--color-navy)]">{step.title}</h3>
                  <p className="mt-2">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6">
            From approval to your door that is usually 7 to 15 business days. If you have a first
            game or a media day, put the date in the needed-by field at checkout and we plan the
            production run back from it.
          </p>

          <h2 className="mt-10 text-3xl text-[var(--color-navy)] sm:text-4xl">Tracking and Packing</h2>
          <ul className="mt-4 list-disc space-y-2 pl-6">
            <li>The tracking number is emailed to you the day the order ships.</li>
            <li>Garments are packed by size, with the size count checked against your roster.</li>
          </ul>

          <h2 className="mt-10 text-3xl text-[var(--color-navy)] sm:text-4xl">Address Changes and Missed Deliveries</h2>
          <p className="mt-4">
            Check the delivery address when you approve the mockup. We can change it free of charge
            until the order ships. If a parcel comes back to us because the address was incomplete,
            we contact you and send it again.
          </p>

          <h2 className="mt-10 text-3xl text-[var(--color-navy)] sm:text-4xl">Damaged or Lost Parcels</h2>
          <p className="mt-4">
            Tell us within 7 calendar days of delivery, with photos of the box and the garments. If
            the carrier damaged or lost the order, we remake or refund it as set out in our{" "}
            <Link
              href="/return-policy/"
              className="font-semibold text-[var(--color-red)] underline decoration-[var(--color-gold)] underline-offset-4"
            >
              return policy for defective items
            </Link>
            .
          </p>

          <h2 className="mt-10 text-3xl text-[var(--color-navy)] sm:text-4xl">Questions About Delivery</h2>
          <p className="mt-4">
            Email{" "}
            <a href={`mailto:${company.email}`} className="font-semibold text-[var(--color-red)]">
              {company.email}
            </a>{" "}
            or call{" "}
            <a href={company.phoneHref} className="font-semibold text-[var(--color-red)]">
              {company.phoneDisplay}
            </a>
            . Mailing address: {company.addressLines.join(", ")}.
          </p>
        </div>
      </div>
    </section>
  );
}
