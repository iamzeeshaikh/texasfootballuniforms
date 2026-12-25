"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

import { DESIGN_SPEC_STORAGE_KEY } from "@/components/design-your-uniform";
import {
  FieldErrors,
  FileField,
  FormAlert,
  SubmitButton,
  TextAreaField,
  TextField,
  isEmail,
  isPhone,
  leavingForSubmit,
} from "@/components/form-fields";
import { ARTWORK_ACCEPT, MAX_ARTWORK_BYTES, artworkTooLargeMessage, readArtwork } from "@/lib/artwork";
import type { ColorChip } from "@/lib/design-tool";
import { company } from "@/lib/site";

/**
 * "Design your football gloves" — the glove version of DesignYourUniform.
 *
 * The uniform tool opens on jerseys, jersey fabrics and sizes to 5XL, none of
 * which apply to a glove. This one asks only what a glove order needs. The
 * price is the product's published starting price, passed in from the catalog.
 */
type Props = {
  colors: ColorChip[];
  price: number;
  minimum: number;
  /** A photo with the back of the hand on its left half and the palm on its right. */
  photo: string;
};

type Option = { label: string; hint: string };

const BACKS: Option[] = [
  { label: "Team logo", hint: "One large mark below the knuckles" },
  { label: "Initials", hint: "Thick block letters" },
  { label: "Mascot", hint: "A bold, simple shape" },
  { label: "Stripes or pattern", hint: "Repeats your jersey trim" },
  { label: "Solid color", hint: "No artwork on the back" },
];

const PALMS: Option[] = [
  { label: "Solid color", hint: "No artwork on the palm" },
  { label: "One logo", hint: "The same mark on each palm" },
  { label: "Split logo", hint: "Joins up when the hands meet" },
];

const SIZES: Option[] = [
  { label: "Youth", hint: "Youth S to Youth XL" },
  { label: "Adult", hint: "Adult S to Adult XL" },
  { label: "Youth and adult", hint: "Both in one order" },
];

const PAIRS = [10, 15, 20, 25, 35, 50];
const MAX_COLORS = 3;

const money = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const EMPTY = { name: "", email: "", phone: "", organization: "", timeline: "", notes: "" };
type Contact = typeof EMPTY;

function validate(contact: Contact): FieldErrors {
  const errors: FieldErrors = {};
  if (!contact.name.trim()) errors.name = "Tell us who to reply to.";
  if (!contact.email.trim()) errors.email = "Add an email so we can send your mockup.";
  else if (!isEmail(contact.email)) errors.email = "That email address does not look right.";
  if (contact.phone.trim() && !isPhone(contact.phone)) errors.phone = "Check the phone number, or leave it blank.";
  return errors;
}

const focusRing =
  "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-navy)]";

export function DesignYourGloves({ colors, price, minimum, photo }: Props) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const mockupRef = useRef(false);

  const [picked, setPicked] = useState<string[]>([]);
  const [otherColors, setOtherColors] = useState("");
  const [back, setBack] = useState("");
  const [palm, setPalm] = useState("");
  const [size, setSize] = useState("");
  const [pairs, setPairs] = useState(0);
  const [customPairs, setCustomPairs] = useState("");
  const [contact, setContact] = useState<Contact>(EMPTY);
  const [artwork, setArtwork] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [open, setOpen] = useState(false);

  // Same phone behavior as the uniform tool: the summary is a pinned bar shown
  // only while this section is on screen.
  useEffect(() => {
    const section = sectionRef.current;
    const panel = section?.querySelector<HTMLElement>("[data-summary-panel]");
    if (!section || !panel || !window.matchMedia("(max-width: 1023px)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        panel.setAttribute("data-visible", String(entry.isIntersecting));
        document.documentElement.dataset.designBar = String(entry.isIntersecting);
      },
      { rootMargin: "-5% 0px -10% 0px" },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      delete document.documentElement.dataset.designBar;
    };
  }, []);

  const count = customPairs ? Number(customPairs) : pairs;
  const tooFew = count > 0 && count < minimum;
  const colorList = [...picked, ...(otherColors.trim() ? [otherColors.trim()] : [])];
  const rows = [
    { label: "Colors", value: colorList.join(", ") },
    { label: "Back of hand", value: back },
    { label: "Palm", value: palm },
    { label: "Sizes", value: size },
    { label: "Pairs", value: count ? String(count) : "" },
    { label: "Needed by", value: contact.timeline },
  ];
  const chosen = rows.filter((row) => row.value).length;

  function update(key: keyof Contact, value: string) {
    const next = { ...contact, [key]: value };
    setContact(next);
    setErrors((prev) => (prev[key] ? { ...prev, [key]: validate(next)[key] ?? "" } : prev));
  }

  function blur(key: "name" | "email" | "phone", event: React.FocusEvent<HTMLInputElement>) {
    if (leavingForSubmit(event)) return;
    setErrors((prev) => ({ ...prev, [key]: validate(contact)[key] ?? "" }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const requestType = mockupRef.current ? "Free mockup request" : "Price check / specification";
    mockupRef.current = false;

    const found = validate(contact);
    const firstBad = Object.keys(found)[0];
    if (firstBad) {
      const field = form.querySelector<HTMLElement>(`[name="gloves-${firstBad}"]`);
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center", behavior: "smooth" });
      setErrors(found);
      setError("Check the highlighted fields so we can send your quote back.");
      return;
    }

    setError("");
    setSending(true);
    const spec = [
      { label: "Product", value: "Football gloves" },
      ...rows.filter((row) => row.value),
      { label: "Price shown on site", value: `From ${money(price)} per pair at ${minimum} pairs` },
      { label: "Request type", value: requestType },
      ...(contact.notes ? [{ label: "Notes", value: contact.notes }] : []),
    ];

    try {
      const res = await fetch("/api/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: `${requestType === "Free mockup request" ? "Free mockup request" : "Glove design spec"}: Football gloves`,
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          organization: contact.organization,
          product: "Football gloves",
          requestType,
          // A filled honeypot is labelled "[Possible spam]" by the API, never dropped.
          website: String(new FormData(form).get("website") ?? ""),
          spec,
          message: spec.map((row) => `${row.label}: ${row.value}`).join("\n"),
          artwork: await readArtwork(artwork),
        }),
      });
      if (res.ok) {
        try {
          window.sessionStorage.setItem(
            DESIGN_SPEC_STORAGE_KEY,
            JSON.stringify({ requestType, rows: spec, at: Date.now() }),
          );
        } catch {
          // Blocked storage: the thank-you page copes without it.
        }
        router.push("/thank-you/");
        return;
      }
      const body = await res.json().catch(() => null);
      setError(
        (body && typeof body.error === "string" && body.error) ||
          "That did not send. Please try again or call us directly.",
      );
    } catch {
      setError("Could not send. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function markMockup() {
    mockupRef.current = true;
    formRef.current?.setAttribute("data-ga-event", "mockup_request");
    window.setTimeout(() => formRef.current?.setAttribute("data-ga-event", "design_tool_submit"), 0);
  }

  const step = (number: number, title: string, note?: string) => (
    <legend className="flex flex-wrap items-center gap-3 text-lg font-semibold text-[var(--color-navy)]">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-navy)] text-xs text-white">
        {number}
      </span>
      {title}
      {note ? <span className="text-sm font-normal text-[var(--color-navy-soft)]">{note}</span> : null}
    </legend>
  );

  const choices = (group: string, list: Option[], value: string, set: (next: string) => void) => (
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      {list.map((option) => (
        <label
          key={option.label}
          className={`flex min-h-[4.25rem] cursor-pointer flex-col justify-center rounded-2xl border-2 border-[var(--color-border)] bg-white px-4 py-2.5 transition hover:border-[var(--color-navy-soft)] has-[:checked]:border-[var(--color-red)] has-[:checked]:bg-[rgba(200,16,46,0.04)] ${focusRing}`}
        >
          <input
            type="radio"
            name={group}
            value={option.label}
            checked={value === option.label}
            onChange={() => set(option.label)}
            className="sr-only"
          />
          <span className="text-sm font-semibold text-[var(--color-navy)]">{option.label}</span>
          <span className="text-xs text-[var(--color-navy-soft)]">{option.hint}</span>
        </label>
      ))}
    </div>
  );

  /** Half of the glove photo beside the step it explains. */
  const face = (side: "left" | "right", alt: string) => (
    <div className="relative mx-auto h-44 w-[7.4rem] shrink-0 overflow-hidden rounded-2xl sm:mx-0">
      <Image
        src={photo}
        alt={alt}
        width={480}
        height={480}
        sizes="240px"
        className={`absolute -top-6 h-60 w-60 max-w-none ${side === "left" ? "left-0" : "right-0"}`}
      />
    </div>
  );

  return (
    <section id="design-your-gloves" ref={sectionRef} className="mt-12 scroll-mt-24">
      <div className="max-w-2xl">
        <h2 className="text-4xl text-[var(--color-navy)] sm:text-5xl">Design your football gloves</h2>
        <p className="mt-3 text-[var(--color-navy-soft)]">
          Pick your colors, the artwork for each side of the glove, your sizes and how many pairs you
          need. If you only have a logo and a rough idea, send that, and we will draw the rest.
        </p>
      </div>

      <form
        id="design-your-gloves-form"
        ref={formRef}
        onSubmit={handleSubmit}
        data-ga-event="design_tool_submit"
        noValidate
        className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start"
      >
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

        <div className="grid min-w-0 gap-4">
          <fieldset className="surface-card min-w-0 p-4 sm:p-5">
            {step(1, "Team colors", `Up to ${MAX_COLORS}`)}
            <div className="mt-4 flex flex-wrap gap-2">
              {colors.map((chip) => {
                const checked = picked.includes(chip.name);
                const full = !checked && picked.length >= MAX_COLORS;
                return (
                  <label
                    key={chip.name}
                    className={`flex min-h-11 items-center gap-2 rounded-full border-2 border-[var(--color-border)] bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-[var(--color-navy)] transition has-[:checked]:border-[var(--color-red)] has-[:checked]:bg-[rgba(200,16,46,0.05)] ${focusRing} ${
                      full ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-[var(--color-navy-soft)]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="gloves-colors"
                      value={chip.name}
                      checked={checked}
                      disabled={full}
                      onChange={() =>
                        setPicked(checked ? picked.filter((name) => name !== chip.name) : [...picked, chip.name])
                      }
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="h-6 w-6 rounded-full border border-[rgba(11,31,58,0.18)]"
                      style={{ backgroundColor: chip.hex }}
                    />
                    {chip.name}
                  </label>
                );
              })}
            </div>
            <label className="mt-4 grid gap-2 text-sm text-[var(--color-navy-soft)]">
              <span>Other colors, or a Pantone reference</span>
              <input
                className="input-shell"
                name="gloves-other-colors"
                placeholder="e.g. PMS 288 C, school gold"
                value={otherColors}
                onChange={(event) => setOtherColors(event.target.value)}
              />
            </label>
          </fieldset>

          <fieldset className="surface-card min-w-0 p-4 sm:p-5">
            {step(2, "Back of the hand")}
            <div className="mt-4 grid gap-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
              {face("left", "Back of a gold football glove")}
              {choices("gloves-back", BACKS, back, setBack)}
            </div>
          </fieldset>

          <fieldset className="surface-card min-w-0 p-4 sm:p-5">
            {step(3, "Palm")}
            <div className="mt-4 grid gap-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
              {face("right", "Grip palm of a gold football glove")}
              {choices("gloves-palm", PALMS, palm, setPalm)}
            </div>
          </fieldset>

          <fieldset className="surface-card min-w-0 p-4 sm:p-5">
            {step(4, "Sizes")}
            <div className="mt-4">{choices("gloves-size", SIZES, size, setSize)}</div>
          </fieldset>

          <fieldset className="surface-card min-w-0 p-4 sm:p-5">
            {step(5, "How many pairs", `Minimum ${minimum} per design, sizes mixed`)}
            <div className="mt-4 flex flex-wrap gap-2.5">
              {PAIRS.map((value) => (
                <label
                  key={value}
                  className={`flex min-h-11 cursor-pointer items-center rounded-full border-2 border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-navy)] transition hover:border-[var(--color-red)] has-[:checked]:border-[var(--color-navy)] has-[:checked]:bg-[var(--color-navy)] has-[:checked]:text-white ${focusRing}`}
                >
                  <input
                    type="radio"
                    name="gloves-pairs"
                    value={value}
                    checked={pairs === value && !customPairs}
                    onChange={() => {
                      setPairs(value);
                      setCustomPairs("");
                    }}
                    className="sr-only"
                  />
                  {value}
                </label>
              ))}
            </div>
            <label className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[var(--color-navy-soft)]">
              Or enter your pair count
              <input
                className="input-shell max-w-[160px]"
                inputMode="numeric"
                name="gloves-pairs-custom"
                placeholder="e.g. 42"
                value={customPairs}
                onChange={(event) => setCustomPairs(event.target.value.replace(/[^0-9]/g, "").slice(0, 5))}
              />
            </label>
            {tooFew ? (
              <p role="status" className="mt-3 text-sm font-semibold text-[var(--color-red)]">
                The minimum is {minimum} pairs per design. You can still send this and we will talk it through.
              </p>
            ) : null}
          </fieldset>

          <fieldset className="surface-card min-w-0 p-4 sm:p-5">
            {step(6, "Where do we send it")}
            <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
              <TextField label="Your name" name="gloves-name" required autoComplete="name" value={contact.name}
                onChange={(value) => update("name", value)} onBlur={(event) => blur("name", event)} error={errors.name || undefined} />
              <TextField label="Email address" name="gloves-email" type="email" required autoComplete="email" value={contact.email}
                onChange={(value) => update("email", value)} onBlur={(event) => blur("email", event)} error={errors.email || undefined} />
              <TextField label="Phone number" name="gloves-phone" type="tel" autoComplete="tel" value={contact.phone}
                onChange={(value) => update("phone", value)} onBlur={(event) => blur("phone", event)} error={errors.phone || undefined} />
              <TextField label="School or club" name="gloves-organization" autoComplete="organization" value={contact.organization}
                onChange={(value) => update("organization", value)} />
              <TextField label="When do you need them?" name="gloves-timeline" wide autoComplete="off" placeholder="e.g. first game August 22"
                value={contact.timeline} onChange={(value) => update("timeline", value)} />
              <TextAreaField label="Anything else we should know?" name="gloves-notes" wide rows={4}
                placeholder="Artwork ideas, a jersey you want matched, size counts…" value={contact.notes}
                onChange={(value) => update("notes", value)} />
              <FileField label="Upload your logo" name="artwork" wide accept={ARTWORK_ACCEPT} fileName={artwork?.name}
                hint="PNG, JPG, PDF, AI or SVG up to 3 MB."
                onSelect={(input) => {
                  const file = input.files?.[0] ?? null;
                  if (file && file.size > MAX_ARTWORK_BYTES) {
                    setArtwork(null);
                    setError(artworkTooLargeMessage(company.email));
                    input.value = "";
                    return;
                  }
                  setError("");
                  setArtwork(file);
                }} />
            </div>
          </fieldset>
        </div>

        <aside data-summary-panel data-open={open} className="design-summary min-w-0 lg:sticky lg:top-24">
          <div className="design-summary-card surface-card overflow-hidden">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="gloves-summary-body"
              className="flex w-full items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3 text-left lg:pointer-events-none"
            >
              <span className="text-sm font-semibold text-[var(--color-navy)]">Your glove design</span>
              <span className="text-xs font-semibold text-[var(--color-red)] lg:hidden">
                {chosen ? `${chosen} chosen · ` : ""}
                {open ? "Hide" : "Show"}
              </span>
            </button>
            <div id="gloves-summary-body" className="design-summary-body" data-open={open}>
              <dl className="px-4">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] py-2.5 last:border-0"
                  >
                    <dt className="text-sm text-[var(--color-navy-soft)]">{row.label}</dt>
                    <dd
                      className={`max-w-[62%] text-right text-sm [overflow-wrap:anywhere] ${
                        row.value ? "font-semibold text-[var(--color-navy)]" : "italic text-[var(--color-navy-soft)]"
                      }`}
                    >
                      {row.value || "Not chosen"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="design-summary-foot">
              <div className="design-summary-price m-4 overflow-hidden rounded-2xl bg-[var(--color-navy)] px-4 py-4 text-center text-white">
                <p className="design-summary-label text-sm font-semibold text-[var(--color-gold)]">Starting from</p>
                <p className="design-summary-amount mt-1.5 text-[30px] font-extrabold leading-none tracking-tight text-white">
                  {money(price)}
                  <span className="ml-1.5 align-baseline text-[0.46em] font-semibold text-white">per pair</span>
                </p>
                <p className="design-summary-fineprint mt-2.5 border-t border-white/15 pt-2.5 text-xs leading-5 text-white/80">
                  This is the price at {minimum} pairs. Larger orders pay less per pair. We email a PayPal
                  invoice after you approve your design.
                </p>
              </div>
              <div className="design-summary-actions px-4 pb-4">
                {error ? <FormAlert message={error} /> : null}
                <div className={error ? "mt-3" : undefined}>
                  <SubmitButton sending={sending} label="Send my design" />
                </div>
                <div className="design-summary-mockup mt-2">
                  <SubmitButton sending={sending} variant="outline" label="Request a free mockup" onClick={markMockup}>
                    <Sparkles className="h-4 w-4" aria-hidden />
                  </SubmitButton>
                </div>
                <p className="design-summary-note mt-3 text-center text-xs leading-5 text-[var(--color-navy-soft)]">
                  Free mockup within 24 hours. Nothing is made until you approve it. Need jerseys too?{" "}
                  <Link href="/design-your-uniform/" className="font-semibold text-[var(--color-red)] underline">
                    Design your uniform
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </section>
  );
}
