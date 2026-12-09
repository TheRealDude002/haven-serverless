import { NextResponse } from "next/server";
import type { Testimonial } from "@/types";

const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Eleanor V.",
    role: "Buyer, Mayfair",
    quote:
      "Haven found us a garden apartment on Mount Street that never even reached the portals. The discretion and the quality of the advice were faultless — they understood exactly what we wanted before we did.",
    rating: 5,
    city: "london",
  },
  {
    id: "t2",
    name: "Jonathan & Mei",
    role: "Buyers, Tribeca",
    quote:
      "We viewed nine lofts with three agencies. Haven was the only one who actually listened. They negotiated $400k off the asking price and the board package sailed through. We could not recommend them more highly.",
    rating: 5,
    city: "new-york",
  },
  {
    id: "t3",
    name: "R. Al Hashimi",
    role: "Investor, Palm Jumeirah",
    quote:
      "I have bought off-plan in Dubai for fifteen years. Aisha and her team are the most data-literate agents I have worked with in the Emirate. They told me when to walk away — and when to commit. That is rare.",
    rating: 5,
    city: "dubai",
  },
];

export async function GET() {
  return NextResponse.json({ data: TESTIMONIALS });
}
