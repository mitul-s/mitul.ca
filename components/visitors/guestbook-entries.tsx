"use client";

import { useEffect } from "react";
import { useAtom } from "jotai";
import { useHydrateAtoms } from "jotai/utils";
import Note from "@/components/visitors/note";
import { sanitizeSignature } from "@/lib/guestbook-signature";
import {
  type Entry,
  allEntriesAtom,
  localEntriesAtom,
  serverEntriesAtom,
} from "@/atoms/guestbook";

function GuestbookEntries({ initialEntries }: { initialEntries: Entry[] }) {
  useHydrateAtoms([[serverEntriesAtom, initialEntries]]);
  const [allEntries] = useAtom(allEntriesAtom);
  const [, setLocalEntries] = useAtom(localEntriesAtom);

  useEffect(() => {
    // if initialEntries contains an approved entry that matches an entry in
    // localEntries, remove it
    setLocalEntries((prev) =>
      prev.filter((localEntry) => {
        // Server signatures arrive sanitized, so compare against the
        // sanitized form of the locally stored one.
        const localSignature = sanitizeSignature(localEntry.signature);
        return !initialEntries.some(
          (entry) =>
            entry.approved &&
            (entry.local_entry_id === localEntry.local_entry_id ||
              (localSignature !== "" && entry.signature === localSignature))
        );
      })
    );
  }, [initialEntries, setLocalEntries]);

  return allEntries.map((entry) => (
    <Note
      key={entry.id}
      name={entry.created_by}
      content={entry.body}
      signature={entry.signature}
      initialX={entry.initialX}
      initialY={entry.initialY}
      seed={String(entry.id)}
    />
  ));
}

export default GuestbookEntries;
