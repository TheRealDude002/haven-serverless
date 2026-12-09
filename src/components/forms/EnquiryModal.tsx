"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  CheckCircle,
  Loader2,
  Mail,
  Phone,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { Property } from "@/types";
import { cn, fakeDelay } from "@/lib/utils";
import { useUIStore } from "@/store";
import { apiUrl } from "@/lib/api";
// ============================================================
// Schema
// ============================================================
const enquirySchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  viewingDate: z.date().optional(),
  message: z.string().min(5, "Please tell us a little more"),
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

// ============================================================
// Component
// ============================================================
export function EnquiryModal() {
  const slug = useUIStore((s) => s.enquiryPropertySlug);
  const openEnquiry = useUIStore((s) => s.openEnquiry);

  const [property, setProperty] = React.useState<Property | null>(null);
  const [loadingProp, setLoadingProp] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  const open = Boolean(slug);

  const defaultMessage = React.useMemo(() => {
    if (property) {
      return `I would like to arrange a viewing of ${property.title}.`;
    }
    return "I would like more information about your properties.";
  }, [property]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const viewingDate = watch("viewingDate");

  // Fetch property info when slug changes
  React.useEffect(() => {
    if (!slug) {
      setProperty(null);
      return;
    }
    let mounted = true;
    setLoadingProp(true);
    setProperty(null);
    fakeDelay(200, 500).then(() =>
      fetch(apiUrl(`/api/properties/${slug}`))
        .then((r) => r.json())
        .then((res) => {
          if (!mounted) return;
          setProperty(res.data ?? null);
        })
        .catch(() => {})
        .finally(() => mounted && setLoadingProp(false))
    );
    return () => {
      mounted = false;
    };
  }, [slug]);

  // Pre-fill message once property arrives
  React.useEffect(() => {
    if (property) {
      setValue("message", defaultMessage);
    }
  }, [property, defaultMessage, setValue]);

  // Reset form whenever modal opens
  React.useEffect(() => {
    if (open) {
      reset({
        name: "",
        email: "",
        phone: "",
        message: "",
        viewingDate: undefined,
      });
      setSuccess(false);
    }
  }, [open, reset]);

  const onSubmit = async (values: EnquiryFormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        propertySlug: property?.slug ?? null,
        propertyTitle: property?.title ?? null,
        name: values.name,
        email: values.email,
        phone: values.phone ?? null,
        message: values.message,
        viewingDate: values.viewingDate
          ? values.viewingDate.toISOString()
          : null,
        source: "website",
      };
      const res = await fetch(apiUrl("/api/enquiries"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Server error");
      }
      setSuccess(true);
      setTimeout(() => {
        openEnquiry(null);
      }, 2000);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = (o: boolean) => {
    if (!o) openEnquiry(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        showCloseButton={false}
        className="max-w-lg gap-0 overflow-hidden rounded-2xl border-haven-slate-200 p-0"
      >
        <DialogTitle className="sr-only">
          {property ? `Enquire about ${property.title}` : "Make an enquiry"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Submit your contact details and our team will respond within 24 hours.
        </DialogDescription>

        {/* Custom close */}
        <button
          type="button"
          aria-label="Close enquiry form"
          onClick={() => openEnquiry(null)}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-haven-slate-600 shadow transition-colors hover:bg-haven-off-white"
        >
          <X className="h-4 w-4" />
        </button>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="p-6"
        >
          {/* Header */}
          <div className="pr-8">
            <p className="eyebrow text-haven-gold">Book a viewing</p>
            <h2 className="mt-1 font-display text-2xl text-haven-slate-900">
              {property
                ? property.title
                : loadingProp
                ? "Loading…"
                : "Make an enquiry"}
            </h2>
            {property && (
              <p className="mt-1 text-sm text-haven-slate-600">
                Our team will respond within 24 hours.
              </p>
            )}
          </div>

          {success ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-8 flex flex-col items-center justify-center gap-3 py-10 text-center"
            >
              <CheckCircle className="h-12 w-12 text-haven-gold" />
              <p className="max-w-xs font-display text-lg text-haven-slate-900">
                Enquiry received
              </p>
              <p className="max-w-xs text-sm text-haven-slate-600">
                Our team will be in touch within 24 hours.
              </p>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-5 space-y-4"
              noValidate
            >
              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="enquiry-name" className="text-haven-slate-700">
                  Full name <span className="text-haven-gold">*</span>
                </Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-haven-slate-400" />
                  <Input
                    id="enquiry-name"
                    autoComplete="name"
                    placeholder="Jane Doe"
                    className="pl-9"
                    {...register("name")}
                    aria-invalid={Boolean(errors.name)}
                  />
                </div>
                {errors.name && (
                  <p className="text-xs text-haven-error">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="enquiry-email" className="text-haven-slate-700">
                  Email <span className="text-haven-gold">*</span>
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-haven-slate-400" />
                  <Input
                    id="enquiry-email"
                    type="email"
                    autoComplete="email"
                    placeholder="jane@example.com"
                    className="pl-9"
                    {...register("email")}
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-haven-error">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <Label htmlFor="enquiry-phone" className="text-haven-slate-700">
                  Phone <span className="text-haven-slate-400">(optional)</span>
                </Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-haven-slate-400" />
                  <Input
                    id="enquiry-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+1 555 000 1234"
                    className="pl-9"
                    {...register("phone")}
                  />
                </div>
              </div>

              {/* Preferred viewing date */}
              <div className="space-y-1.5">
                <Label className="text-haven-slate-700">
                  Preferred viewing date{" "}
                  <span className="text-haven-slate-400">(optional)</span>
                </Label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        "h-9 w-full justify-start border-haven-slate-200 bg-transparent text-left font-normal text-haven-slate-700 hover:bg-haven-off-white",
                        !viewingDate && "text-haven-slate-400"
                      )}
                    >
                      <CalendarIcon className="h-4 w-4 text-haven-gold" />
                      {viewingDate
                        ? format(viewingDate, "PPP")
                        : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={viewingDate}
                      onSelect={(d) => {
                        setValue("viewingDate", d);
                        setCalendarOpen(false);
                      }}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="enquiry-message"
                  className="text-haven-slate-700"
                >
                  Message <span className="text-haven-gold">*</span>
                </Label>
                <Textarea
                  id="enquiry-message"
                  rows={4}
                  placeholder="Tell us what you're looking for…"
                  {...register("message")}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && (
                  <p className="text-xs text-haven-error">
                    {errors.message.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={submitting}
                className="h-11 w-full bg-haven-gold text-white hover:bg-haven-gold-dark"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  "Send enquiry"
                )}
              </Button>

              <p className="text-center text-xs text-haven-slate-500">
                By submitting, you agree to be contacted by a Haven advisor.
              </p>
            </form>
          )}
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}

export default EnquiryModal;
