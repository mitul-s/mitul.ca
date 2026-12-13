"use server";

import { createElement } from "react";
import { after } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { saveGuestbookEntry } from "@/app/actions";
import { EmailTemplate } from "@/components/email-template";
import { sanitizeSignature } from "@/lib/guestbook-signature";
import { sql } from "@vercel/postgres";

const GuestbookEntrySchema = z.object({
  created_by: z
    .string()
    .min(1, "pls fill out all fields")
    .max(50, "ur name is too long"),
  entry: z
    .string()
    .min(1, "pls fill out all fields")
    .max(200, "love ur long entry, but can u make it shorter?"),

  signature: z.string().optional(),
  local_entry_id: z.string().optional(),
  hasCreatedEntryBefore: z.string().optional(),
  local_created_by_id: z.string().optional(),
});

export async function validateAndSaveEntry(
  formData: FormData,
  validateOnly = false
) {
  try {
    const { created_by, entry } = GuestbookEntrySchema.parse(
      Object.fromEntries(formData)
    );

    if (validateOnly) {
      return { success: true };
    }

    await saveGuestbookEntry("", formData);

    // Runs after the response is sent; after() keeps the function alive
    // until the email goes out.
    after(() => notifyNewEntry({ created_by, entry }));

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error.flatten().fieldErrors };
    }
    return {
      success: false,
      errors: { form: ["An unexpected error occurred"] },
    };
  }
}

async function notifyNewEntry(entry: { created_by: string; entry: string }) {
  try {
    // Created here rather than at module scope: the constructor throws without
    // RESEND_API_KEY, which would take down the whole /visitors page.
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: "Guestbook <hi@daybloom.app>",
      to: ["mitulxshah@gmail.com"],
      subject: "New Submission!",
      react: createElement(EmailTemplate, { entry }),
    });

    if (error) {
      console.error("Failed to send guestbook email:", error);
    }
  } catch (error) {
    console.error("Error sending guestbook email:", error);
  }
}

export const getGuestbookEntries = async () => {
  const { rows } = await sql`
      SELECT * FROM "guestbook"
  WHERE approved = true AND id > (
    SELECT FLOOR(RANDOM() * (SELECT MAX(id) FROM guestbook WHERE approved = true))
  )
  ORDER BY id
  LIMIT 30;
  `;

  // Clean on the server so the client gets the small, safe version instead of
  // the raw drawing-pad markup.
  return rows.map((row) => ({
    ...row,
    signature: sanitizeSignature(row.signature),
  }));
};
