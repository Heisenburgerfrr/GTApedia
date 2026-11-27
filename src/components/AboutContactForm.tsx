"use client";

import type { FormEvent } from "react";
import { siteConfig } from "@/config/site";

const fieldClass = "w-full rounded-xl border border-vice-lavender/20 bg-vice-navy/70 px-3.5 py-3 text-base text-vice-lavender placeholder:text-vice-lavender-muted/65 focus:border-vice-pink focus:outline-2 focus:outline-vice-pink/40";

/** Opens the visitor’s email app with their subject and message filled in. */
export function AboutContactForm() {
  function openEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const subject = String(fields.get("subject") ?? "").trim();
    const body = String(fields.get("message") ?? "").trim().replace(/\r?\n/g, "\r\n");
    window.location.assign(`mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  }

  return (
    <form onSubmit={openEmail} aria-labelledby="about-contact" className="mt-5 space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-vice-lavender">Subject</span>
        <input name="subject" required maxLength={100} placeholder="What’s it about?" className={fieldClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-vice-lavender">Message</span>
        <textarea name="message" required maxLength={800} rows={3} className={`${fieldClass} resize-y`} />
      </label>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-vice-pink px-5 text-sm font-semibold text-vice-navy transition-colors hover:bg-vice-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vice-pink">
          Open email draft
        </button>
        <a href={`mailto:${siteConfig.email}`} className="min-w-0 text-sm text-vice-lavender-muted underline decoration-vice-pink/50 underline-offset-4 [overflow-wrap:anywhere] hover:text-vice-pink focus-visible:outline-2 focus-visible:outline-vice-pink">
          {siteConfig.email}
        </a>
      </div>
    </form>
  );
}
