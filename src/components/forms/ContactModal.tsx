"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUIStore } from "@/store";
import { apiUrl } from "@/lib/api";
const schema = z.object({
  name: z.string().min(1, "Please enter your name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional(),
  cityOfInterest: z.string().optional(),
  message: z.string().min(1, "Please enter a message"),
});

type FormValues = z.infer<typeof schema>;

export function ContactModal() {
  const contactOpen = useUIStore((s) => s.contactOpen);
  const setContactOpen = useUIStore((s) => s.setContactOpen);

  const [submitted, setSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      cityOfInterest: "",
      message: "",
    },
  });

  const cityValue = watch("cityOfInterest");

  // Reset form state when modal closes.
  React.useEffect(() => {
    if (!contactOpen) {
      const t = setTimeout(() => {
        setSubmitted(false);
        reset();
      }, 300);
      return () => clearTimeout(t);
    }
  }, [contactOpen, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Failed to send");
      setSubmitted(true);
      setTimeout(() => {
        setContactOpen(false);
      }, 2000);
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <Dialog open={contactOpen} onOpenChange={setContactOpen}>
      <DialogContent
        showCloseButton
        className="max-w-md p-0 rounded-2xl gap-0 overflow-hidden"
      >
        <DialogTitle className="sr-only">
          Speak to a Haven adviser
        </DialogTitle>
        <DialogDescription className="sr-only">
          Send a message to a Haven adviser and we&apos;ll respond within 24
          hours.
        </DialogDescription>

        {/* Header */}
        <div className="p-6 bg-haven-slate-900 text-white">
          <h2 className="font-display text-2xl text-white leading-none">
            Speak to a Haven adviser
          </h2>
          <p className="text-haven-slate-300 text-sm mt-2">
            We&apos;ll respond within 24 hours.
          </p>
        </div>

        {/* Body */}
        {submitted ? (
          <div className="p-8 flex flex-col items-center justify-center text-center min-h-[300px]">
            <CheckCircle className="h-12 w-12 text-gold" />
            <p className="font-display text-xl text-haven-slate-900 mt-4">
              Message sent — we&apos;ll be in touch.
            </p>
            <p className="text-sm text-haven-slate-500 mt-2">
              A Haven adviser will reach out within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="contact-name"
                className="text-haven-slate-700"
              >
                Name <span className="text-gold">*</span>
              </Label>
              <Input
                id="contact-name"
                {...register("name")}
                placeholder="Your name"
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <p className="text-xs text-haven-error">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="contact-email"
                className="text-haven-slate-700"
              >
                Email <span className="text-gold">*</span>
              </Label>
              <Input
                id="contact-email"
                type="email"
                {...register("email")}
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
              />
              {errors.email && (
                <p className="text-xs text-haven-error">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="contact-phone"
                className="text-haven-slate-700"
              >
                Phone
              </Label>
              <Input
                id="contact-phone"
                {...register("phone")}
                placeholder="Optional"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-haven-slate-700">
                City of interest
              </Label>
              <Select
                value={cityValue}
                onValueChange={(v) => setValue("cityOfInterest", v)}
              >
                <SelectTrigger className="w-full" aria-label="City of interest">
                  <SelectValue placeholder="Select a city" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="london">London</SelectItem>
                  <SelectItem value="new-york">New York</SelectItem>
                  <SelectItem value="dubai">Dubai</SelectItem>
                  <SelectItem value="not-sure">Not sure</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="contact-message"
                className="text-haven-slate-700"
              >
                Message <span className="text-gold">*</span>
              </Label>
              <Textarea
                id="contact-message"
                {...register("message")}
                placeholder="How can we help?"
                rows={4}
                aria-invalid={!!errors.message}
              />
              {errors.message && (
                <p className="text-xs text-haven-error">
                  {errors.message.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gold text-white hover:bg-gold-dark"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send message"
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default ContactModal;
