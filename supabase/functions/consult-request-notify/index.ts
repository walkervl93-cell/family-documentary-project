// Emails the studio when someone asks for a consult.
//
// This is the one that matters most: a consult request is a person waiting to
// be called back, and without this it lands in the database silently and is
// only found by someone remembering to open /admin.
//
// Same shape as picture-this-notify and intake-notify: takes only a row id
// and reads the details with the service role. The form has no login, so this
// has to be callable anonymously, and taking the details from the caller
// would make it an open relay for sending mail from the studio's own address.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { SMTPClient } from 'https://deno.land/x/denomailer@1.6.0/mod.ts'

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)

const SMTP_HOST = Deno.env.get('SMTP_HOST') ?? 'smtp.titan.email'
const SMTP_PORT = Number(Deno.env.get('SMTP_PORT') ?? '465')
const SMTP_USER = Deno.env.get('SMTP_USER')!
const SMTP_PASS = Deno.env.get('SMTP_PASS')!
const STUDIO_EMAIL = Deno.env.get('STUDIO_EMAIL') ?? 'info@familydocumentaryproject.com'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const WINDOWS: Record<string, string> = {
  weekday_morning: 'Weekday mornings',
  weekday_afternoon: 'Weekday afternoons',
  weekday_evening: 'Weekday evenings',
  weekend_morning: 'Weekend mornings',
  weekend_afternoon: 'Weekend afternoons',
  weekend_evening: 'Weekend evenings',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { requestId } = await req.json()
    if (!requestId) throw new Error('Missing requestId')

    const { data: r, error } = await supabaseAdmin
      .from('consult_requests')
      .select(
        'id, full_name, email, phone, location, consult_type, service_type, availability, availability_notes, notes, source, created_at',
      )
      .eq('id', requestId)
      .single()
    if (error || !r) throw new Error('Consult request not found')

    const windows: string[] = (r.availability ?? []).map((w: string) => WINDOWS[w] ?? w)

    const lines = [
      'New consult request',
      '',
      `Name: ${r.full_name}`,
      `Email: ${r.email}`,
      `Phone: ${r.phone || 'not given'}`,
      `Where: ${r.location || 'not given'}`,
      '',
      `Wants: a ${r.consult_type} call`,
      `Free: ${windows.length ? windows.join(', ') : 'did not say'}`,
      ...(r.availability_notes ? [`Timing notes: ${r.availability_notes}`] : []),
      ...(r.notes ? ['', 'About the documentary:', r.notes] : []),
      '',
      `Asked from: ${r.source || 'unknown page'}`,
      `Received: ${new Date(r.created_at).toLocaleString('en-US', {
        timeZone: 'America/New_York',
        dateStyle: 'full',
        timeStyle: 'short',
      })}`,
      '',
      'Nothing is booked. Reply to this email to offer them a time.',
    ].join('\n')

    const client = new SMTPClient({
      connection: {
        hostname: SMTP_HOST,
        port: SMTP_PORT,
        tls: true,
        auth: { username: SMTP_USER, password: SMTP_PASS },
      },
    })

    await client.send({
      from: SMTP_USER,
      to: STUDIO_EMAIL,
      // The windows go in the subject so the phone screen shows whether this
      // is someone to ring at lunchtime or after supper.
      subject: `Consult request: ${r.full_name}${windows.length ? ` (${windows.join(', ')})` : ''}`,
      content: lines,
      // So hitting reply goes to the person asking, not to ourselves.
      replyTo: r.email,
    })

    await client.close()

    // Stamped so it is possible to tell which requests were mailed out and
    // which arrived while SMTP was down.
    await supabaseAdmin
      .from('consult_requests')
      .update({ notified_at: new Date().toISOString() })
      .eq('id', r.id)

    return new Response(JSON.stringify({ sent: 1 }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unknown error' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }
})
