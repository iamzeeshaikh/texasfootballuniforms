import type { Metadata } from "next";

import Link from "next/link";

import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Terms and Conditions | Texas Football Uniforms",
  description:
    "Terms for ordering custom football uniforms online or by quote: free mockup, PayPal invoice after approval, free US shipping and defective-item returns.",
  path: "/terms-conditions/",
});

export default function TermsConditionsPage() {
  return (
    <section className="section-space">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="surface-card p-8 sm:p-10">
          <h1 className="text-5xl text-[var(--color-navy)] sm:text-6xl">Terms &amp; Conditions</h1>
          <div className="mt-8 space-y-6">
            <p>
              These terms cover the use of this website and every order placed through it, whether
              you order online or ask for a quote first.
            </p>
            <h2 className="text-3xl text-[var(--color-navy)]">How Ordering Works</h2>
            <p>
              You can order online: pick the product, set the quantity (minimum 10 per design) and
              check out at the listed starting-from price per piece. You can also ask for a quote
              and we reply with a price for your exact scope. Either way, every order gets a free
              digital mockup before anything is made.
            </p>
            <p>
              Nothing is charged on this website. Once you approve the mockup we email a PayPal
              invoice for the order, and production starts after that invoice is paid. PayPal is
              the only payment method.
            </p>
            <h2 className="text-3xl text-[var(--color-navy)]">Your Approval</h2>
            <p>
              Artwork, colors, names, numbers, size breakdowns, and order quantities should be
              reviewed carefully before you approve the mockup. Your approval of the mockup is the
              final order approval: production is built to it, and production timelines begin
              after it.
            </p>
            <h2 className="text-3xl text-[var(--color-navy)]">Product Details and Scope</h2>
            <p>
              Final specifications, production details, and delivery dates are confirmed on the
              mockup and invoice for your order. Decoration methods and fabric options can depend
              on the garment and the artwork, and we tell you before approval if your design needs
              a change to be produced.
            </p>
            <h2 className="text-3xl text-[var(--color-navy)]">Shipping and Returns</h2>
            <p>
              We ship free to addresses in the United States only. Delivery times are in our{" "}
              <Link href="/shipping-policy/" className="font-semibold text-[var(--color-red)]">
                shipping policy
              </Link>
              . Because every order is made to order, we accept returns of defective or incorrect
              items only, as set out in our{" "}
              <Link href="/return-policy/" className="font-semibold text-[var(--color-red)]">
                return policy
              </Link>
              .
            </p>
            <h2 className="text-3xl text-[var(--color-navy)]">Use of This Site</h2>
            <p>
              By using this site, you agree not to misuse the content or submit misleading
              information, and not to treat general website copy as a substitute for the approved
              mockup and invoice of your own order.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
