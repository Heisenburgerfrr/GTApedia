"use client";

import Link from "next/link";
import { PageStatus, statusPrimaryAction, statusSecondaryAction } from "@/components/PageStatus";

/** Allows visitors to retry after an unexpected page error. */
export default function PageError({ retry }: { retry: () => void }) {
  return (
    <PageStatus label="Page error" title="Couldn’t load this page">
      <p>Try loading this page again, or head back to the city.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={retry} className={`${statusPrimaryAction} cursor-pointer`}>Try again</button>
        <Link href="/" className={statusSecondaryAction}>Back to the city</Link>
      </div>
    </PageStatus>
  );
}
