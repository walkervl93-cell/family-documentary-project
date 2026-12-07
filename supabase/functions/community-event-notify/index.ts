// Emails the studio when a community asks us to bring a pop-up to them.
//
// The Giving Back form had no notification at all: a sign-up landed in the
// database and nobody heard about it. Same shape as the others — takes only a
// row id and reads the details with the service role, because the page has no
// login and taking the details from the caller would make this an open relay
// for sending mail from the studio's own address.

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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { leadId } = await req.json()
    if (!leadId) throw new Error('Missing leadId')

    const { data: lead, error } = await supabaseAdmin
      .from('community_event_leads')
      .select('id, full_name, community, phone, email, notes, source, created_at')
      .eq('id', leadId)
      .single()
    if (error || !lead) throw new Error('Lead not found')

    const lines = [
      'Giving Back: a community is asking for a pop-up',
      '',
      `Name: ${lead.full_name}`,
      `Community: ${lead.community}`,
      `Phone: ${lead.phone}`,
      `Email: ${lead.email}`,
      ...(lead.notes ? ['', 'What they said:', lead.notes] : []),
      '',
      `Came from: ${lead.source || 'no tag on the link'}`,
      `Received: ${new Date(lead.created_at).toLocaleString('en-US', {
        timeZone: 'America/New_York',
        dateStyle: 'full',
        timeStyle: 'short',
      })}`,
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
      subject: `Pop-up request: ${lead.community}`,
      content: lines,
      replyTo: lead.email,
    })

    await client.close()

    await supabaseAdmin
      .from('community_event_leads')
      .update({ notified_at: new Date().toISOString() })
      .eq('id', lead.id)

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
