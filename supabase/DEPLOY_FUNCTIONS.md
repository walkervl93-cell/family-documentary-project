# Turning the notification emails on

Nothing on the site emails anyone until this is done. Forms still work —
submissions land in the database and show up in `/admin` — but they land
silently, which for a consult request means someone is waiting for a call
nobody knows about.

Five functions send mail. All five read a row id, fetch the details with the
service role, and send through Titan. None of them accept an email address
from the caller, so none can be used to send mail from your address.

| Function | Fires when |
|---|---|
| `consult-request-notify` | someone asks for a consult |
| `community-event-notify` | a community asks for a pop-up |
| `intake-notify` | a client completes intake |
| `picture-this-notify` | someone signs up on `/picture-this` |
| `booking-notify` | a consult is booked (the old slot flow) |

## Once, on your Mac

These are terminal commands, not SQL. They go in Terminal, in the same window
you use for git — not in the Supabase SQL editor.

Install with npm, not Homebrew: there is no brew on this machine.

```bash
npm i -g supabase
supabase login                       # opens the browser to authorise
cd ~/family-documentary-project
supabase link --project-ref <your-project-ref>
```

If the install is refused over permissions, `npx supabase <command>` works for
all of these without installing anything.

The project ref is in your Supabase dashboard URL:
`supabase.com/dashboard/project/<this-bit>`.

## The secrets

The functions read these from Supabase, never from the repo. `SMTP_PASS` is
your Titan mailbox password, so it goes here and nowhere else — not in `.env`,
not in a commit.

On one line, so a paste cannot break across the backslashes. The single
quotes protect any punctuation in the password.

```bash
supabase secrets set SMTP_USER=info@familydocumentaryproject.com SMTP_PASS='<the Titan password>' STUDIO_EMAIL=info@familydocumentaryproject.com
```

`SMTP_HOST` and `SMTP_PORT` default to `smtp.titan.email` and `465`, so set
them only if Titan tells you otherwise. `SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` are provided automatically — do not set them.

Check what is stored, which prints names and never values:

```bash
supabase secrets list
```

## Deploy

```bash
supabase functions deploy consult-request-notify
supabase functions deploy community-event-notify
supabase functions deploy intake-notify
supabase functions deploy picture-this-notify
supabase functions deploy booking-notify
```

`--no-verify-jwt` is not wanted on any of them: the site calls these with the
anon key, which counts as a valid JWT, and turning the check off would let
anyone on the internet call them directly.

## Check it worked

Submit a consult request on the live site with your own email in it. Within a
few seconds you should get mail titled `Consult request: <name> (Weekday
mornings…)`, and replying to it should address the person who asked.

If nothing arrives:

```bash
supabase functions logs consult-request-notify
```

- `Missing requestId` — the site called the function wrongly; tell me.
- `Consult request not found` — the row is not there; the migration may not
  have run.
- An SMTP error naming authentication — `SMTP_USER` or `SMTP_PASS` is wrong.
  Titan sometimes needs the full mailbox address as the username.

The row's `notified_at` column is stamped only after the mail is accepted, so
`select full_name, created_at, notified_at from consult_requests order by
created_at desc` tells you exactly which requests got through and which
arrived while mail was broken.
