# RPI IELTS Academic Practice Platform: setup guide

This puts the platform on its own website with its own database. Staff sign in with their **@rpi.edu.sa** email; everything they do is saved under their name; admins see everyone in the **Admin** and **Records** tabs.

Allow about 30–45 minutes. Nothing here needs programming: you copy, paste, click and drag.

## What is in this package

| File or folder | What it is |
|---|---|
| `rpi-ielts/` | The website. You upload this folder to Netlify. |
| `rpi-ielts/config.js` | The only file you edit: your Supabase address and key go here. |
| `setup.sql` | Creates the database, the security rules and the admin list. Pasted into Supabase once. |
| `supabase/functions/grade/index.ts` | The AI grading service for Writing and Speaking. Pasted into Supabase. |

---

## Step 1: Create the database (Supabase)

1. Go to **supabase.com**, sign up (free), and click **New project**.
2. Name it `rpi-ielts`, choose a strong database password (keep it safe), and choose the region closest to Saudi Arabia that is offered. Click **Create**. Wait about two minutes.
3. Open `setup.sql` in a text editor. Near the top, find this line and check the admin email:
   `insert into public.admins(email) values ('mohamed.taglawey@rpi.edu.sa')`
   To add more admins, copy that line and change the email (lower case).
4. In Supabase, open **SQL Editor** → **New query**. Paste the whole of `setup.sql` and click **Run**. You should see "Success. No rows returned".
5. Check: **Table Editor** now shows the tables `docs`, `docs_history`, `profiles`, `admins`, `settings` and `grading_log`.

## Step 2: Set up sign-in by email code

1. In Supabase open **Authentication** → **Sign In / Providers**. Make sure **Email** is enabled.
2. Open **Authentication** → **Email Templates** → **Magic Link**. Replace the message with:

   ```
   <h2>Your RPI IELTS sign-in code</h2>
   <p>Your code is: <b>{{ .Token }}</b></p>
   <p>Or click here to sign in: <a href="{{ .ConfirmationURL }}">Sign in</a></p>
   ```

   Do the same for the **Confirm signup** template. Click **Save**.
3. **Important: connect an email sender.** Supabase's built-in email is for testing only and sends very few emails per hour, which is not enough for staff. Open **Authentication** → **Emails** → **SMTP Settings**, turn on **Custom SMTP**, and enter the details of one of:
   - **RPI's Office 365 mailbox** (ask RPI IT for an SMTP account, e.g. `ielts@rpi.edu.sa`, host `smtp.office365.com`, port `587`), or
   - a free email service such as **Brevo** or **Resend** (sign up, copy their SMTP host, port, user and password).
   Then raise the email limit under **Authentication** → **Rate Limits**.

   *Optional:* if RPI uses Microsoft 365, RPI IT can also enable **Azure (Microsoft)** sign-in under Sign In / Providers. Tell Claude if you want a "Sign in with Microsoft" button added.

## Step 3: AI grading for Writing and Speaking

1. Go to **console.anthropic.com**, create an account for RPI, add billing, and create an **API key**. Keep it secret: never send it by email or chat.
2. In Supabase open **Edge Functions** → **Deploy a new function** → **Via Editor**. Name it exactly `grade`.
3. Delete the sample code, paste the whole of `supabase/functions/grade/index.ts`, and click **Deploy**.
4. Open **Edge Functions** → **Secrets** (or **Project Settings** → **Edge Functions**). Add a secret named `ANTHROPIC_API_KEY` with your key as the value. Save.

Each person can request up to 30 AI gradings a day. To change this, run in the SQL Editor:
`update public.settings set value = '50' where key = 'daily_grading_limit';`

If AI grading is not set up, the platform still works: Writing gets an automatic estimate, Speaking gets self-assessment, and teachers mark both from the Admin tab.

## Step 4: Connect the website to the database

1. In Supabase open **Project Settings** → **API** (or **Data API** / **API Keys**). Copy:
   - the **Project URL** (looks like `https://abcdefgh.supabase.co`), and
   - the **anon public** key (or the **publishable** key, starting `sb_publishable_`).
   Never use the `service_role` or secret key.
2. Open `rpi-ielts/config.js` in a text editor and paste them between the quotes:

   ```
   supabaseUrl: "https://abcdefgh.supabase.co",
   supabaseAnonKey: "eyJhbGciOi...",
   ```

   Save the file.

## Step 5: Put the website online (Netlify)

1. Go to **app.netlify.com**, sign up (free), and choose **Add new site** → **Deploy manually**.
2. Drag the whole **`rpi-ielts`** folder onto the page. After a few seconds you get a link like `https://random-name.netlify.app`.
3. **Site configuration** → **Change site name**: for example `rpi-ielts` → `https://rpi-ielts.netlify.app`.
4. Back in Supabase, open **Authentication** → **URL Configuration**. Set **Site URL** to your Netlify link, and add the same link under **Redirect URLs**. Save.
5. *Optional:* RPI IT can point a web address such as `ielts.rpi.edu.sa` at the Netlify site (Netlify: **Domain management** → **Add a domain**). If you do, add it to Supabase **Redirect URLs** too.

To update the website later, drag the new folder onto **Deploys** in Netlify. The data stays in Supabase and is not affected.

## Step 6: Check it works (10 minutes)

1. Open your link. You see the sign-in screen.
2. Enter a non-RPI email: it is refused.
3. Enter your RPI email, get the code by email, sign in. Fill in the welcome form.
4. You see the **Admin** and **Records** tabs (because your email is on the admin list).
5. Ask one colleague to sign in and finish a short drill. Refresh your **Admin** tab: they appear by name with the result.
6. In Supabase **Table Editor** → `docs`, you can see their record.

---

## How reliable is it?

- **Database:** Supabase runs PostgreSQL, a professional database used by banks and universities.
- **Security is enforced by the database itself:** each staff member can only read and write their own records; teacher marks can only be written by admins; signed-out visitors and non-RPI emails get nothing.
- **No lost work when something goes wrong:** if the internet drops, the server has a problem, or a sign-in has expired, results are kept on the device and saved automatically as soon as possible (after signing in again, if needed). The footer shows "All changes saved" or how many changes are waiting.
- **No overwriting between devices:** if the same person uses two devices, every save is checked against the latest version and merged.
- **Safety copies:** an hourly snapshot of each record while it changes is kept for 90 days in `docs_history`, so an earlier version can be restored if anything is ever saved wrongly. Snapshots are limited to one per hour per person so the database stays small.
- **Built to stay within limits:** records are only downloaded again when they have changed, and each record is capped in size. Expect roughly 15–30 MB of database space per 100 active staff per month.

### One honest limitation

Practice results are calculated in the staff member's own browser and saved to their own record. A technically skilled person could, in principle, edit their own practice results. They can never see or change anyone else's data, teacher marks, feedback or readiness decisions. For readiness, rely on teacher-marked Writing and Speaking and a supervised mock exam, as the readiness checklist already requires.

### Two things to know about the free Supabase plan

- **Free projects are paused after about a week with no activity.** If nobody uses the platform for a week (e.g. during holidays), the first visitor afterwards sees errors until you click **Restore** in Supabase. No data is lost.
- **Free projects have no automatic daily backups you can restore yourself.**

**For 100% reliability, upgrade the Supabase project to the Pro plan** (Supabase dashboard → Billing). It is never paused and includes daily backups. Also, from the Admin tab, export the CSV files monthly as your own copy.

## Adding or removing admins later

In Supabase **SQL Editor**:

- Add: `insert into public.admins(email) values ('name@rpi.edu.sa');`
- Remove: `delete from public.admins where email = 'name@rpi.edu.sa';`

## Allowing another email domain

`update public.settings set value = 'rpi.edu.sa,other.edu.sa' where key = 'allowed_domains';`
and add it to `allowedDomains` in `config.js`.
