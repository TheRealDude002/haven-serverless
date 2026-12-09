"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, CheckCircle, Loader2, Instagram, Linkedin, Twitter, Facebook, ChevronRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { toast } from "sonner";
import { apiUrl } from "@/lib/api";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  cityOfInterest: z.string().optional(),
  message: z.string().min(1, "Message is required"),
});

type FormValues = z.infer<typeof schema>;

const OFFICES = [
  { city: "Lagos", shortCity: "Lagos", address: "14 Gerard Road, Ikoyi, Lagos", phone: "+234 1 270 0001", email: "lagos@haven.com", hours: "Mon–Fri 9am–7pm · Sat 10am–4pm", mapQuery: "14 Gerard Road, Ikoyi, Lagos" },
  { city: "New York", shortCity: "New York", address: "590 Madison Avenue, 21st Floor, New York, NY 10022", phone: "+1 212 555 0100", email: "newyork@haven.com", hours: "Mon–Fri 9am–7pm · Sat by appointment", mapQuery: "590 Madison Avenue, New York" },
  { city: "London", shortCity: "London", address: "1 Mayfair Place, Berkeley Square, London W1J 8AJ", phone: "+44 20 7946 0200", email: "london@haven.com", hours: "Mon–Fri 9am–7pm · Sat 10am–4pm", mapQuery: "1 Mayfair Place, Berkeley Square, London" },
  { city: "Dubai", shortCity: "Dubai", address: "Gate Village 8, DIFC, Dubai, UAE", phone: "+971 4 555 0100", email: "dubai@haven.com", hours: "Sun–Thu 9am–7pm · Sat 10am–4pm", mapQuery: "DIFC Gate Village 8, Dubai" },
  { city: "Paris", shortCity: "Paris", address: "18 Avenue Montaigne, 75008 Paris, France", phone: "+33 1 55 00 0100", email: "paris@haven.com", hours: "Mon–Fri 9am–7pm · Sat by appointment", mapQuery: "18 Avenue Montaigne, Paris" },
  { city: "Los Angeles", shortCity: "LA", address: "9200 Sunset Boulevard, West Hollywood, CA 90069", phone: "+1 310 555 0100", email: "losangeles@haven.com", hours: "Mon–Fri 9am–7pm · Sat by appointment", mapQuery: "9200 Sunset Boulevard, West Hollywood" },
];

const SOCIALS = [Instagram, Linkedin, Twitter, Facebook];

export default function ContactPage() {
  const [tab, setTab] = useState(0);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const office = OFFICES[tab];

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch(apiUrl("/api/contact"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error();
      setSuccess(true);
      reset();
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title="Speak with Haven"
        subtitle="Six offices, one standard of service. Reach the team closest to your market."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <section className="bg-background py-8 sm:py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Mobile: stacked form on top, offices below; Desktop: 2-col grid */}
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">

            {/* ─── FORM CARD ─── */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-card">
              <h2 className="font-display text-xl sm:text-2xl text-card-foreground">Send us a message</h2>
              <p className="mt-1 text-sm text-muted-foreground">We&apos;ll respond within 24 hours.</p>

              {success ? (
                <div className="mt-8 flex flex-col items-center justify-center py-12 text-center">
                  <CheckCircle className="h-16 w-16 text-gold" />
                  <p className="mt-4 font-display text-xl text-card-foreground">Message sent</p>
                  <p className="mt-1 text-sm text-muted-foreground">We&apos;ll be in touch within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-5 sm:mt-6 space-y-3 sm:space-y-4">
                  {/* iOS Safari zooms on input focus when font-size < 16px. text-base prevents this. */}
                  <div>
                    <input
                      {...register("name")}
                      placeholder="Full name"
                      className="h-12 sm:h-11 w-full rounded-lg border border-border bg-background px-4 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
                    />
                    {errors.name && <p className="mt-1 text-xs text-haven-error">{errors.name.message}</p>}
                  </div>
                  <div>
                    <input
                      {...register("email")}
                      type="email"
                      inputMode="email"
                      placeholder="Email address"
                      className="h-12 sm:h-11 w-full rounded-lg border border-border bg-background px-4 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
                    />
                    {errors.email && <p className="mt-1 text-xs text-haven-error">{errors.email.message}</p>}
                  </div>
                  <input
                    {...register("phone")}
                    type="tel"
                    inputMode="tel"
                    placeholder="Phone (optional)"
                    className="h-12 sm:h-11 w-full rounded-lg border border-border bg-background px-4 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
                  />
                  <select
                    {...register("cityOfInterest")}
                    className="h-12 sm:h-11 w-full rounded-lg border border-border bg-background px-4 text-base sm:text-sm text-foreground focus:border-gold focus:outline-none"
                  >
                    <option value="">City of interest (optional)</option>
                    <option value="lagos">Lagos</option>
                    <option value="abuja">Abuja</option>
                    <option value="port-harcourt">Port Harcourt</option>
                    <option value="new-york">New York</option>
                    <option value="los-angeles">Los Angeles</option>
                    <option value="london">London</option>
                    <option value="dubai">Dubai</option>
                    <option value="paris">Paris</option>
                  </select>
                  <div>
                    <textarea
                      {...register("message")}
                      placeholder="Your message"
                      rows={5}
                      className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none resize-none min-h-[120px]"
                    />
                    {errors.message && <p className="mt-1 text-xs text-haven-error">{errors.message.message}</p>}
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full h-12 sm:h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-medium text-white transition-colors hover:bg-gold-dark disabled:opacity-60"
                  >
                    {submitting ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
                    ) : (
                      <>Send message <ChevronRight className="h-4 w-4" /></>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* ─── OFFICES PANEL ─── */}
            <div className="space-y-4 sm:space-y-6">

              {/* Office selector — wraps into 2 cols on mobile, 3 cols on sm+, full row on lg */}
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Select an office
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OFFICES.map((o, i) => (
                    <button
                      key={o.city}
                      type="button"
                      onClick={() => setTab(i)}
                      className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        tab === i
                          ? "bg-foreground text-background"
                          : "border border-border bg-card text-foreground hover:border-gold hover:text-gold"
                      }`}
                    >
                      {o.shortCity}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected office details */}
              <motion.div
                key={office.city}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl bg-card p-5 sm:p-6 shadow-card"
              >
                <h3 className="font-display text-xl sm:text-2xl text-card-foreground">Haven {office.city}</h3>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" />
                    <span className="text-muted-foreground">{office.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 flex-shrink-0 text-gold" />
                    <a href={`tel:${office.phone.replace(/\s/g, "")}`} className="text-muted-foreground hover:text-gold break-all">{office.phone}</a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 flex-shrink-0 text-gold" />
                    <a href={`mailto:${office.email}`} className="text-muted-foreground hover:text-gold break-all">{office.email}</a>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" />
                    <span className="text-muted-foreground">{office.hours}</span>
                  </div>
                </div>
              </motion.div>

              {/* Map */}
              <motion.div
                key={office.city + "-map"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden rounded-2xl shadow-elevated"
              >
                <iframe
                  title={`Haven ${office.city} map`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(office.mapQuery)}&output=embed`}
                  className="h-64 sm:h-72 w-full border-0"
                  loading="lazy"
                />
              </motion.div>

              {/* Socials */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Follow Haven</span>
                <div className="flex gap-2">
                  {SOCIALS.map((Icon, i) => (
                    <a
                      key={i}
                      href="#"
                      onClick={(e) => e.preventDefault()}
                      aria-label="Haven social"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-gold hover:text-gold"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hours table */}
      <section className="bg-muted py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="rounded-2xl bg-card p-5 sm:p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg sm:text-xl text-card-foreground">Business Hours</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex items-center justify-between border-b border-border pb-3 sm:border-0 sm:pb-0">
                <span className="text-sm text-muted-foreground">Monday – Friday</span>
                <span className="text-sm font-medium text-foreground">9am – 7pm</span>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-3 sm:border-0 sm:pb-0">
                <span className="text-sm text-muted-foreground">Saturday</span>
                <span className="text-sm font-medium text-foreground">10am – 4pm</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Sunday</span>
                <span className="text-sm font-medium text-foreground">Closed</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
