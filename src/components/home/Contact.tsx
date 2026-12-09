"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, Instagram, Linkedin, Twitter, Facebook } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store";

interface Office {
  city: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  mapQuery: string;
}

const OFFICES: Office[] = [
  {
    city: "London",
    address: "1 Mayfair Place, Berkeley Square, London W1J 8AJ",
    phone: "+44 20 7946 0200",
    email: "london@haven.com",
    hours: "Mon–Fri 9am–7pm · Sat 10am–4pm",
    mapQuery: "1 Mayfair Place, Berkeley Square, London",
  },
  {
    city: "New York",
    address: "590 Madison Avenue, 21st Floor, New York, NY 10022",
    phone: "+1 212 555 0100",
    email: "newyork@haven.com",
    hours: "Mon–Fri 9am–7pm · Sat by appointment",
    mapQuery: "590 Madison Avenue, New York",
  },
  {
    city: "Dubai",
    address: "Gate Village 8, DIFC, Dubai, UAE",
    phone: "+971 4 555 0100",
    email: "dubai@haven.com",
    hours: "Sun–Thu 9am–7pm · Sat 10am–4pm",
    mapQuery: "DIFC Gate Village 8, Dubai",
  },
];

export function Contact() {
  const [tab, setTab] = useState(0);
  const office = OFFICES[tab];
  const setContactOpen = useUIStore((s) => s.setContactOpen);

  return (
    <section id="contact" className="py-24 bg-haven-off-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <span className="eyebrow text-gold">Get in touch</span>
          <h2 className="font-display text-4xl md:text-5xl text-haven-slate-900 mt-3">
            Speak with Haven
          </h2>
          <p className="text-haven-slate-600 mt-4 max-w-xl mx-auto">
            Three offices, one standard of service. Reach the team closest to
            your market, or send a message and we&apos;ll route it to the right
            adviser.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Left: Office cards + message CTA */}
          <div className="space-y-6">
            <div className="flex gap-2">
              {OFFICES.map((o, i) => (
                <button
                  key={o.city}
                  onClick={() => setTab(i)}
                  className={cn(
                    "flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-colors border",
                    tab === i
                      ? "bg-haven-slate-900 text-white border-haven-slate-900"
                      : "bg-white text-haven-slate-700 border-haven-slate-200 hover:border-gold"
                  )}
                >
                  {o.city}
                </button>
              ))}
            </div>

            <motion.div
              key={office.city}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl bg-white shadow-card p-6 space-y-4"
            >
              <h3 className="font-display text-2xl text-haven-slate-900">
                Haven {office.city}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-gold mt-0.5 flex-shrink-0" />
                  <span className="text-haven-slate-700">{office.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-gold flex-shrink-0" />
                  <a
                    href={`tel:${office.phone.replace(/\s/g, "")}`}
                    className="text-haven-slate-700 hover:text-gold transition-colors"
                  >
                    {office.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-gold flex-shrink-0" />
                  <a
                    href={`mailto:${office.email}`}
                    className="text-haven-slate-700 hover:text-gold transition-colors"
                  >
                    {office.email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-gold mt-0.5 flex-shrink-0" />
                  <span className="text-haven-slate-700">{office.hours}</span>
                </div>
              </div>
            </motion.div>

            <div className="rounded-2xl bg-haven-slate-900 text-white p-6">
              <h4 className="font-display text-xl text-white">
                Send us a message
              </h4>
              <p className="text-haven-slate-300 text-sm mt-1">
                Tell us what you&apos;re looking for and we&apos;ll respond
                within 24 hours.
              </p>
              <button
                onClick={() => setContactOpen(true)}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold text-white text-sm hover:bg-haven-gold-dark transition-colors"
              >
                <Mail className="h-4 w-4" /> Open contact form
              </button>
            </div>

            {/* Socials */}
            <div className="flex items-center gap-3 pt-2">
              <span className="text-xs text-haven-slate-500 uppercase tracking-wider">
                Follow Haven
              </span>
              {[Instagram, Linkedin, Twitter, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Haven social"
                  className="h-9 w-9 rounded-full border border-haven-slate-200 bg-white flex items-center justify-center text-haven-slate-600 hover:border-gold hover:text-gold transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Right: Google Maps embed */}
          <motion.div
            key={office.city + "-map"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl overflow-hidden shadow-elevated min-h-[420px] bg-haven-slate-100"
          >
            <iframe
              title={`Haven ${office.city} map`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(
                office.mapQuery
              )}&output=embed`}
              className="w-full h-full min-h-[420px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
