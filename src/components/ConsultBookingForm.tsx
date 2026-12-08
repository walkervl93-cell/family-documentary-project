import { useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import type { BookingServiceType, ConsultType } from "../lib/database.types";
import { BRAND } from "../data/content";

/**
 * A consult request, not a booking.
 *
 * The old form sold fixed slots out of the database, which meant someone had
 * to keep a calendar of open times stocked by hand, and an empty calendar
 * turned the busiest moment on the site into "No open times right now". Here
 * the visitor says roughly when they are free and we call them. Nothing to
 * keep stocked, nothing to run out of, and the first contact is a person.
 *
 * The write goes through a SECURITY DEFINER function rather than an insert
 * policy, because a signed-out visitor has to be able to add a row and must
 * never be able to read one.
 *
 * The bookings table is untouched. A request becomes a booking by hand once a
 * time is agreed, so the portal and the reschedule flow carry on working.
 */

const WINDOWS = [
  { id: "weekday_morning", label: "Weekday mornings" },
  { id: "weekday_afternoon", label: "Weekday afternoons" },
  { id: "weekday_evening", label: "Weekday evenings" },
  { id: "weekend_morning", label: "Weekend mornings" },
  { id: "weekend_afternoon", label: "Weekend afternoons" },
  { id: "weekend_evening", label: "Weekend evenings" },
] as const;

function isEmail(v: string) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
}

function isUsPhone(v: string) {
  const d = v.replace(/\D/g, "");
  return d.length === 10 || (d.length === 11 && d.startsWith("1"));
}

export default function ConsultBookingForm({
  serviceType,
}: {
  serviceType: BookingServiceType;
  /** Accepted and ignored. The interview-style question belongs in intake,
   *  once there is a project; keeping the prop means no page needs editing. */
  showInterviewType?: boolean;
}) {
  const { pathname } = useLocation();

  const [consultType, setConsultType] = useState<ConsultType>("video");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [windows, setWindows] = useState<string[]>([]);
  const [availabilityNotes, setAvailabilityNotes] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // All four contact fields are wanted now, not just a name and an email.
  // The phone is checked by digit count rather than format, the same way the
  // database checks it: people write numbers every which way and rejecting a
  // real one over punctuation loses the enquiry.
  const complete =
    fullName.trim() !== "" &&
    isEmail(email) &&
    isUsPhone(phone) &&
    location.trim() !== "" &&
    windows.length > 0;

  function toggle(id: string) {
    setWindows((cur) =>
      cur.includes(id) ? cur.filter((w) => w !== id) : [...cur, id],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // A bot fills every field it finds, so one no person can see is the
    // cheapest filter there is. Pretend it worked and write nothing.
    if (website) {
      setDone(true);
      return;
    }
    if (!complete) {
      setError(
        "Please fill in every field, and tell us when you are usually available.",
      );
      return;
    }
    if (!isSupabaseConfigured) {
      setError(`Something is wrong at our end. Please call ${BRAND.phone}.`);
      return;
    }

    setSubmitting(true);
    setError(null);

    const { data: id, error: rpcError } = await supabase.rpc(
      "submit_consult_request",
      {
        p_full_name: fullName,
        p_email: email,
        p_service_type: serviceType,
        p_consult_type: consultType,
        p_phone: phone || null,
        p_location: location || null,
        p_availability: windows,
        p_availability_notes: availabilityNotes || null,
        p_notes: notes || null,
        p_source: pathname,
      },
    );

    setSubmitting(false);

    if (rpcError) {
      setError(rpcError.message);
      return;
    }

    // The request is saved by this point, so a mail failure must not surface
    // as a submission failure. Logged, and left for the dashboard to catch.
    if (id) {
      supabase.functions
        .invoke("consult-request-notify", { body: { requestId: id } })
        .catch((err) =>
          console.error("Consult request notification failed to send", err),
        );
    }

    setDone(true);
  }

  if (done) {
    return (
      <div className="border border-navy/25 bg-navy/5 p-8 text-center">
        <h3 className="font-serif text-2xl">Thank you</h3>
        <p className="mx-auto mt-3 max-w-md text-ink/70">
          We have your inquiry, and will be in touch within a day or two with a
          few times that fit. Nothing is booked yet.
        </p>
        <p className="mt-4 text-sm text-ink/55">
          If you would rather speak now, call {BRAND.phone}.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-x-8 gap-y-5 text-left sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-ink/55">
          Phone or video?
        </p>
        <div className="flex gap-2">
          {(["video", "phone"] as ConsultType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setConsultType(t)}
              aria-pressed={consultType === t}
              className={`rounded-none px-5 py-2 text-sm transition-colors ${
                consultType === t
                  ? "bg-navy text-cream"
                  : "border border-ink/20 text-ink hover:border-ink"
              }`}
            >
              {t === "video" ? "Video call" : "Phone call"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        <label className="block">
          <span className="text-xs text-ink/65">Your name</span>
          <input
            className="input-sm mt-1 w-full"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            required
          />
        </label>
        <label className="block">
          <span className="text-xs text-ink/65">Email</span>
          <input
            type="email"
            className="input-sm mt-1 w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="block">
          <span className="text-xs text-ink/65">Phone</span>
          <input
            type="tel"
            className="input-sm mt-1 w-full"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
            required
          />
        </label>
        <label className="block">
          <span className="text-xs text-ink/65">Where you are</span>
          <input
            className="input-sm mt-1 w-full"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, state"
            required
          />
        </label>
      </div>

      {/* When, and what about: the right column. Keeping these three
          together is what balances the two sides; with only the windows
          over here the card was as tall as the left column alone. */}
      <div className="grid gap-4">
        <fieldset>
          <legend className="text-xs text-ink/65">
            When are you usually available? Pick as many as you like.
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {WINDOWS.map((w) => {
              const on = windows.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggle(w.id)}
                  aria-pressed={on}
                  className={`border px-3 py-2 text-left text-sm transition-colors ${
                    on
                      ? "border-navy bg-navy/10 text-ink"
                      : "border-ink/15 text-ink/70 hover:border-ink/40"
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="block">
          <span className="text-xs text-ink/65">
            Anything more specific? (optional)
          </span>
          <input
            className="input-sm mt-1 w-full"
            value={availabilityNotes}
            onChange={(e) => setAvailabilityNotes(e.target.value)}
            placeholder="Not Tuesdays, after the 14th, your time zone…"
          />
        </label>

        <label className="block">
          <span className="text-xs text-ink/65">
            Who will be the focus of the documentary? (optional)
          </span>
          <textarea
            rows={2}
            className="input-sm mt-1 w-full"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="A sentence is plenty. We will ask the rest on the call."
          />
        </label>
      </div>

      {/* Hidden from people, irresistible to bots. */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
      />

      {error && <p className="text-sm text-red-700 sm:col-span-2">{error}</p>}

      <div className="sm:col-span-2">
        <button
          type="submit"
          className="btn-primary"
          disabled={submitting || !complete}
        >
          {submitting ? "Sending…" : "Request a Consult"}
        </button>
        <p className="mt-2 text-xs text-ink/55">
          Nothing is booked by sending this. We will write back with a few times
          that fit.
        </p>
      </div>
    </form>
  );
}
