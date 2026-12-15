"use client";

import Link from "next/link";
import { primaryCityLinks, legacyCityLinks } from "@/config/seo/cities";

export default function PrimaryCityLinks() {
  return (
    <nav
      aria-label="Saree collections by city"
      className="border-t border-neutral-200 bg-[#faf7f2] px-4 py-6 sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span className="font-semibold text-neutral-800">
          Shop sarees by city:
        </span>
        {[...primaryCityLinks, ...legacyCityLinks].map((city) => (
          <Link
            key={city.href}
            href={city.href}
            className="text-neutral-600 underline-offset-4 hover:text-neutral-950 hover:underline"
          >
            Sarees in {city.city}
          </Link>
        ))}
      </div>
    </nav>
  );
}
