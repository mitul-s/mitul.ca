"use server";
import { sql } from "@vercel/postgres";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import { sanitizeSignature } from "@/lib/guestbook-signature";

export type ModerationResult = { ok: true } | { ok: false; error: string };

export async function saveGuestbookEntry(state: unknown, formData: FormData) {
  const local_entry_id = formData.get("local_entry_id")?.toString();
  const created_by = formData.get("created_by")?.toString() || "";
  const signature = sanitizeSignature(formData.get("signature")?.toString());
  const hasCreatedEntryBefore = formData
    .get("hasCreatedEntryBefore")
    ?.toString();
  const local_created_by_id = formData.get("local_created_by_id")?.toString();
  const entry = formData.get("entry")?.toString() || "";
  const body = entry.slice(0, 500);

  await sql`
    INSERT INTO "guestbook" (created_by, body, last_modified, signature, hasCreatedEntryBefore, local_created_by_id, local_entry_id) 
    VALUES (${created_by}, ${body}, ${new Date().toISOString()}, ${signature}, ${hasCreatedEntryBefore}, ${local_created_by_id}, ${local_entry_id});
  `;

  revalidatePath("/visitors");
}

// Server actions are public endpoints, so moderation checks the admin cookie
// itself rather than trusting that the caller came from /visitors/gang.
export async function approveGuestbookEntry(
  id: string
): Promise<ModerationResult> {
  if (!(await isAdmin())) return { ok: false, error: "Signed out." };

  await sql`
    UPDATE "guestbook" SET approved = true WHERE id = ${id};
  `;

  revalidatePath("/visitors");
  return { ok: true };
}

export async function declineGuestbookEntry(
  id: string
): Promise<ModerationResult> {
  if (!(await isAdmin())) return { ok: false, error: "Signed out." };

  await sql`
    DELETE FROM "guestbook" WHERE id = ${id};
  `;

  revalidatePath("/visitors");
  return { ok: true };
}
