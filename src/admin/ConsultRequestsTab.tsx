import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface ConsultRequest {
  id: string
  created_at: string
  service_type: string
  consult_type: string
  full_name: string
  email: string
  phone: string | null
  location: string | null
  availability: string[]
  availability_notes: string | null
  notes: string | null
  status: string
}

const WINDOW_LABELS: Record<string, string> = {
  weekday_morning: 'Weekday AM',
  weekday_afternoon: 'Weekday PM',
  weekday_evening: 'Weekday eve',
  weekend_morning: 'Weekend AM',
  weekend_afternoon: 'Weekend PM',
  weekend_evening: 'Weekend eve',
}

const STATUSES = ['new', 'contacted', 'scheduled', 'closed'] as const

/**
 * People who asked us to call them, newest first.
 *
 * The status is the whole workflow: a request arrives as "new", becomes
 * "contacted" when someone has written back, "scheduled" once a time is
 * agreed and a booking exists, and "closed" when it goes nowhere. Nothing
 * else moves it, so a request cannot quietly fall out of the list.
 */
export default function ConsultRequestsTab() {
  const [rows, setRows] = useState<ConsultRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('consult_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setRows((data ?? []) as ConsultRequest[])
        setLoading(false)
      })
  }, [])

  async function setStatus(id: string, status: string) {
    setSaving(id)
    const { error } = await supabase.from('consult_requests').update({ status }).eq('id', id)
    setSaving(null)
    if (error) {
      alert(error.message)
      return
    }
    setRows((cur) => cur.map((r) => (r.id === id ? { ...r, status } : r)))
  }

  if (loading) return <p className="text-ink/60">Loading…</p>
  if (rows.length === 0) return <p className="text-ink/60">No consult requests yet.</p>

  return (
    <div className="grid gap-4">
      {rows.map((r) => (
        <article key={r.id} className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="font-serif text-xl">{r.full_name}</h3>
            <p className="text-sm text-ink/50">
              {new Date(r.created_at).toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          </div>

          <p className="mt-2 text-sm">
            <a className="underline hover:text-navy" href={`mailto:${r.email}`}>
              {r.email}
            </a>
            {r.phone && (
              <>
                {' · '}
                <a className="underline hover:text-navy" href={`tel:${r.phone}`}>
                  {r.phone}
                </a>
              </>
            )}
            {r.location && <> · {r.location}</>}
            {' · '}
            <span className="capitalize">{r.consult_type} call</span>
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {r.availability.map((w) => (
              <span
                key={w}
                className="rounded-full bg-navy/10 px-3 py-1 text-xs tracking-wide text-ink/80"
              >
                {WINDOW_LABELS[w] ?? w}
              </span>
            ))}
          </div>

          {r.availability_notes && (
            <p className="mt-3 text-sm text-ink/70">
              <span className="text-ink/45">Timing: </span>
              {r.availability_notes}
            </p>
          )}
          {r.notes && <p className="mt-2 text-sm text-ink/70">{r.notes}</p>}

          <div className="mt-4 flex flex-wrap gap-1.5">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                disabled={saving === r.id}
                onClick={() => setStatus(r.id, s)}
                className={`rounded-full px-3 py-1 text-xs uppercase tracking-wide transition-colors disabled:opacity-50 ${
                  r.status === s
                    ? 'bg-navy text-cream'
                    : 'border border-ink/20 text-ink/60 hover:border-ink'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </article>
      ))}
    </div>
  )
}
