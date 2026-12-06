/** What every admin save action sends back to the page. */
export type ActionResult = { ok?: string; error?: string; fieldErrors?: Record<string, string> };
