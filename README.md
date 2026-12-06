# Charith Milinda — Portfolio Website

Your public website (Phase 3) and its admin panel (Phase 4). Everything — projects,
photos, services, statistics, testimonials, homepage text and contact details — lives in
your Supabase database (set up in Phase 2) and is edited at **/admin**.

---

## Run it on your computer (about 15 minutes the first time)

### 1. Install Node.js (one time only)

1. Go to <https://nodejs.org> and download the **LTS** version.
2. Open the downloaded file and click through the installer (keep the default options).

### 2. Unzip the project

Unzip `charith-milinda-portfolio.zip` somewhere easy to find, for example your
**Documents** folder. You now have a folder called `portfolio`.

### 3. Add your Supabase keys

1. Open the `portfolio` folder.
2. Find the file called **`.env.example`**. (On a Mac, press **Cmd + Shift + .** to
   show files whose names start with a dot. On Windows, turn on
   **View → Show → Hidden items** in File Explorer.)
3. Make a copy of it and name the copy exactly **`.env.local`**.
4. Open `.env.local` in a text editor (Notepad on Windows, TextEdit on Mac) and replace the
   three example values with the ones you saved in step 6 of the Phase 2 guide:
   - `NEXT_PUBLIC_SUPABASE_URL` → your **Project URL**
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → your **publishable key** (`sb_publishable_…`)
   - `SUPABASE_SECRET_KEY` → your **secret key** (`sb_secret_…`)
5. Save the file. It stays on your computer only and is never uploaded anywhere.

### 4. Open a terminal in the folder

- **Windows:** open the `portfolio` folder, click the address bar at the top, type `cmd`
  and press Enter.
- **Mac:** right-click the `portfolio` folder → **New Terminal at Folder**. (If you don't
  see it: System Settings → Keyboard → Keyboard Shortcuts → Services → Files and Folders →
  tick "New Terminal at Folder".)

### 5. Install and start

Type these two commands, pressing Enter after each one:

```
npm install
npm run dev
```

The first command downloads the building blocks (1–3 minutes, only needed once).
The second starts the website. When you see `Ready`, open
<http://localhost:3000> in your browser.

To stop the website, click in the terminal and press **Ctrl + C**.
Next time, you only need `npm run dev`.

---

## What you'll see

Until you add content, the website shows its layout with your homepage text,
services and contact form. Sections without real content stay hidden:

| Section | Appears when |
| --- | --- |
| Featured work, Projects | at least one project is **published** |
| Statistics | at least one statistic has a real number |
| Testimonials | at least one testimonial is switched **on** |
| Contact details (email, phone…) | you fill them in |
| Your portrait | you upload one |

Add content in the admin panel (below). Saved changes appear on the website straight away.

---

## The admin panel

Open <http://localhost:3000/admin> and sign in with the admin email and password you
created in step 4 of the Phase 2 guide. There is no sign-up page: only that account can
get in, and every save is checked on the server, not just in the browser.

| Menu | What you do there |
| --- | --- |
| Overview | Counts, recently edited projects, newest messages, shortcuts |
| Projects | Search, filter, star (feature), duplicate, archive / restore, delete, bulk archive, **Reorder** |
| Project editor | 6 tabs: Basic Information, Project Details, Project Gallery, Project Template, SEO Settings, Publishing |
| Categories, Services, Statistics, Testimonials | Add, edit, show/hide, delete, drag to reorder |
| About / Profile | Homepage hero text and photo, philosophy text, your biography and photo |
| Contact Information | Email, phone, location, LinkedIn, other links |
| Inquiries | Messages from the contact form: read, reply by email, mark replied, archive, delete |
| Website Settings | Name, website title, Google description, favicon, social sharing image |

**Adding a project:** Projects → New project → fill in the tabs → Project Gallery: drag
photos in (as many as you like; big photos are shrunk and converted automatically, with a
progress bar for each) → drag to reorder, click a photo to add a caption or make it the
cover → **Publish…** opens a preview with a quick checklist, then asks you to confirm.
Drafts and archived projects never appear on the public website.

**Forgot your password?** Click "Forgot password?" on the sign-in page. For the email link to
work, Supabase must know your website's address: Supabase → Authentication → URL
Configuration (you did this in step 3 of the Phase 2 guide; add your live address there too
when the site goes online in Phase 6).

## Pages

| Address | Page |
| --- | --- |
| `/` | Homepage |
| `/projects` | All published projects, with category filters |
| `/projects/your-project-slug` | One project, laid out with its chosen template, with a full-screen photo viewer |
| `/about` | About page |
| `/contact` | Contact form |
| `/sitemap.xml`, `/robots.txt` | For search engines (made automatically) |
| `/admin` | Admin panel (sign-in required; hidden from search engines) |

---

## For developers

- Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, Supabase.
- `src/lib/data.ts` — every database read, cached with `"use cache"` and tagged
  (`projects`, `settings`, …) so the admin panel can refresh pages instantly.
- `src/lib/supabase/public.ts` — publishable-key client (security rules apply).
- `src/lib/supabase/admin.ts` — secret-key client, `server-only`, used for saving
  contact messages after validation, honeypot, time check and a 5-per-hour limit.
- `src/lib/templates.ts` + `src/components/project/Templates.tsx` — the 5 project
  templates and their photo groups. Add a template by adding an entry in both and a row
  in the `project_templates` table.
- Admin: `src/app/admin` (`(auth)` sign-in pages, `(panel)` the panel, `preview/[id]` draft preview).
  `src/proxy.ts` refreshes the Supabase session cookie and redirects signed-out visitors;
  `src/lib/auth.ts` `requireAdmin()` re-checks the user and `profiles.role = 'admin'` in every
  admin page and every server action (`src/actions/admin/*`). Writes use the signed-in user's
  session, so the database's RLS rules apply as a second lock.
- Photos are compressed in the browser (`src/lib/upload-client.ts`, longest side 2560 px, WebP)
  and uploaded straight to Storage with the user's token; the server action then records the row.
  Deleting a photo/project removes the Storage files first.
- After each save, `updateTag()` refreshes the matching cached data on the public site.
- Admin UI primitives in `src/components/ui` follow shadcn/ui conventions (Radix + cva +
  tailwind-merge), styled with the site's own colour tokens.
- `npm run build` — production build; `npm run lint` — code checks.
