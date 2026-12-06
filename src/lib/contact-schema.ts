import { z } from "zod";

/** Rules for the contact form. Used on the server, so they can't be bypassed. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120, "That name is too long."),
  email: z.string().trim().max(254, "That email is too long.").email("Please enter a valid email address."),
  company: z.string().trim().max(160, "That company name is too long.").optional().transform((v) => v || null),
  subject: z.string().trim().min(3, "Please add a short subject.").max(200, "Please shorten the subject."),
  message: z.string().trim().min(10, "Please write a little more (at least 10 characters).").max(5000, "Please shorten your message (5,000 characters max)."),
});

export type ContactField = keyof z.infer<typeof contactSchema>;

export type ContactState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
  /** What the visitor typed, so it isn't lost if something needs fixing. */
  values?: Partial<Record<ContactField, string>>;
};
