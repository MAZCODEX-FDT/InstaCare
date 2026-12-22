import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarCheck, Users, Timer, TrendingUp, UserX, MessageCircle, Plus, Download, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { useStore } from '@/data/store'
import { useI18n } from '@/i18n'
import type { Booking, BookingStatus, Enquiry, EnquiryOutcome } from '@/data/types'
import { A, Btn, Card, Check, Field, Modal, OUTCOME, PageHead, SOURCES, STATUS, TimeSelect, download, toCSV } from './ui'
import { time12 } from '@/lib/time'
import { CONDITIONS, NO_CONDITION, toggleCondition } from '@/data/health'

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
const wa = (phone: string, text = '') => `https://wa.me/2${phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
const BRAND = ['#00a6c0', '#222831', '#00788b', '#5f6b73', '#e0f3f6', '#283b48', '#7fd0dc', '#3b4f5e', '#d8d7ce', '#33b8cc']

function Kpi({ Icon, label, value, hint, tone = 'default' }: { Icon: typeof Users; label: string; value: string | number; hint?: string; tone?: 'default' | 'warn' }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink/55">{label}</span>
        <span className={`grid h-10 w-10 place-items-center rounded-2xl ${tone === 'warn' ? 'bg-amber-100 text-amber-700' : 'bg-brand/15 text-brand-deep'}`}><Icon className="h-5 w-5" /></span>
      </div>
      <div className="mt-4 font-[Barlow_Semi_Condensed] font-semibold text-4xl" dir="ltr">{value}</div>
      {hint && <div className="mt-1 text-xs text-ink/45">{hint}</div>}
    </Card>
  )
}

export function Overview() {
  const { bookings, enquiries, specialties } = useStore()
  const { l, lang } = useI18n()
  const name = (id: string) => l(specialties.find((s) => s.id === id)?.name)

  const k = useMemo(() => {
    const booked = enquiries.filter((e) => e.booked).length
    const attendedE = enquiries.filter((e) => e.booked && e.attended).length
    const resp = enquiries.filter((e) => e.responseMinutes != null).map((e) => e.responseMinutes!)
    const avg = resp.length ? Math.round(resp.reduce((a, b) => a + b, 0) / resp.length) : 0
    const slow = resp.filter((m) => m > 15).length
    const noShow = bookings.filter((b) => b.status === 'no_show').length
    const done = bookings.filter((b) => ['attended', 'no_show'].includes(b.status)).length
    return { booked, attendedE, avg, slow, noShow, done }
  }, [bookings, enquiries])

  const bySpec = useMemo(() => specialties.map((s) => ({
    name: l(s.name), enquiries: enquiries.filter((e) => e.specialtyId === s.id).length,
    bookings: bookings.filter((b) => b.specialtyId === s.id && b.status !== 'cancelled').length,
  })).filter((x) => x.enquiries || x.bookings), [specialties, enquiries, bookings, l])

  const bySource = useMemo(() => {
    const m: Record<string, number> = {}
    enquiries.forEach((e) => { m[e.source] = (m[e.source] || 0) + 1 })
    return Object.entries(m).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [enquiries])

  const daily = useMemo(() => {
    const m: Record<string, number> = {}
    bookings.filter((b) => b.status !== 'cancelled').forEach((b) => { m[b.date] = (m[b.date] || 0) + 1 })
    return Object.entries(m).sort().map(([d, v]) => ({ d: d.slice(5), v }))
  }, [bookings])

  const upcoming = [...bookings].filter((b) => ['new', 'confirmed'].includes(b.status) && b.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot)).slice(0, 6)

  return (
    <>
      <PageHead title={l(A.overview)} sub={lang === 'ar' ? 'أرقام الاستفسارات والحجوزات زي شيت التتبع بالظبط، بتتحسب لوحدها.' : 'Enquiry and booking numbers, calculated automatically like the tracking sheet.'} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi Icon={MessageCircle} label={l(A.enquiries)} value={enquiries.length} />
        <Kpi Icon={CalendarCheck} label={lang === 'ar' ? 'نسبة الحجز' : 'Booking rate'} value={pct(k.booked, enquiries.length) + '%'} hint={`${k.booked} / ${enquiries.length}`} />
        <Kpi Icon={TrendingUp} label={lang === 'ar' ? 'نسبة الحضور من الحجز' : 'Show-up rate'} value={pct(k.attendedE, k.booked) + '%'} />
        <Kpi Icon={Timer} label={lang === 'ar' ? 'متوسط وقت الرد' : 'Avg. response'} value={k.avg + 'm'} hint={lang === 'ar' ? `${k.slow} رد أبطأ من 15 دقيقة` : `${k.slow} replies slower than 15 min`} tone={k.avg > 15 ? 'warn' : 'default'} />
        <Kpi Icon={UserX} label={lang === 'ar' ? 'ما حضروش' : 'No-shows'} value={k.noShow} hint={`${pct(k.noShow, k.done)}%`} tone={k.noShow ? 'warn' : 'default'} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h3 className="font-semibold">{lang === 'ar' ? 'الحجوزات اليومية' : 'Daily bookings'}</h3>
          <div className="mt-4 h-64" dir="ltr">
            <ResponsiveContainer>
              <AreaChart data={daily} margin={{ left: -20, right: 8 }}>
                <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#00a6c0" stopOpacity={0.4} /><stop offset="1" stopColor="#00a6c0" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#22283110" vertical={false} />
                <XAxis dataKey="d" tick={{ fontSize: 11 }} stroke="#22283155" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#22283155" />
                <Tooltip contentStyle={{ borderRadius: 14, border: '1px solid #22283114' }} />
                <Area type="monotone" dataKey="v" name={l(A.bookings)} stroke="#00788b" strokeWidth={2.5} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold">{lang === 'ar' ? 'المصدر' : 'Sources'}</h3>
          <div className="mt-4 h-64" dir="ltr">
            <ResponsiveContainer>
              <BarChart data={bySource} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} stroke="#22283155" />
                <Tooltip contentStyle={{ borderRadius: 14 }} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>{bySource.map((_, i) => <Cell key={i} fill={BRAND[i % BRAND.length]} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h3 className="font-semibold">{lang === 'ar' ? 'حسب التخصص' : 'By specialty'}</h3>
          <div className="mt-4 h-72" dir="ltr">
            <ResponsiveContainer>
              <BarChart data={bySpec} margin={{ left: -20 }}>
                <CartesianGrid stroke="#22283110" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#22283155" interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#22283155" />
                <Tooltip contentStyle={{ borderRadius: 14 }} />
                <Bar dataKey="enquiries" name={l(A.enquiries)} fill="#d8d7ce" radius={[8, 8, 0, 0]} />
                <Bar dataKey="bookings" name={l(A.bookings)} fill="#222831" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold">{lang === 'ar' ? 'المواعيد الجاية' : 'Upcoming'}</h3>
          <ul className="mt-4 divide-y divide-ink/5">
            {upcoming.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-medium">{b.name}</div>
                  <div className="text-xs text-ink/50">{name(b.specialtyId)} · <span dir="ltr">{b.date} <bdi>{time12(b.slot, lang)}</bdi></span></div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${STATUS[b.status].c}`}>{l(STATUS[b.status].l)}</span>
              </li>
            ))}
            {!upcoming.length && <li className="py-6 text-sm text-ink/45">{l(A.empty)}</li>}
          </ul>
        </Card>
      </div>
    </>
  )
}

/** What the patient said about their health, under their name in the bookings table. */
function Health({ b }: { b: Booking }) {
  const { l } = useI18n()
  const list = b.conditions || []
  if (!list.length && !b.pregnant && !b.notes) return null
  return (
    <div className="mt-1.5 max-w-[260px] space-y-1">
      <div className="flex flex-wrap gap-1">
        {b.pregnant && <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">{l(A.pregnant)}</span>}
        {list.map((id) => id === NO_CONDITION
          ? <span key={id} className="rounded bg-ink/5 px-1.5 py-0.5 text-[11px] text-ink/60">{l(A.conditions)}: {l(CONDITIONS[0].name)}</span>
          : <span key={id} className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">{l(CONDITIONS.find((c) => c.id === id)?.name) || id}</span>)}
      </div>
      {b.notes && <p className="whitespace-pre-line break-words text-xs text-ink/60">{b.notes}</p>}
    </div>
  )
}

function BookingForm({ initial, onSave, onClose }: { initial?: Booking; onSave: (b: Booking) => void; onClose: () => void }) {
  const { specialties, doctors, uid } = useStore()
  const { l } = useI18n()
  const [b, setB] = useState<Booking>(initial || { id: uid(), createdAt: new Date().toISOString(), name: '', phone: '', specialtyId: specialties[0]?.id, date: new Date().toISOString().slice(0, 10), slot: '12:00', firstVisit: true, source: 'WhatsApp', status: 'confirmed', reminderSent: false })
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(b) }} className="grid gap-4 sm:grid-cols-2">
      <Field label={l(A.name)}><input required className="input" value={b.name} onChange={(e) => setB({ ...b, name: e.target.value })} /></Field>
      <Field label={l(A.phone)}><input required className="input" dir="ltr" value={b.phone} onChange={(e) => setB({ ...b, phone: e.target.value })} /></Field>
      <Field label={l(A.specialty)}><select className="input" value={b.specialtyId} onChange={(e) => setB({ ...b, specialtyId: e.target.value, doctorId: undefined })}>{specialties.map((s) => <option key={s.id} value={s.id}>{l(s.name)}</option>)}</select></Field>
      <Field label={l(A.doctor)}><select className="input" value={b.doctorId || ''} onChange={(e) => setB({ ...b, doctorId: e.target.value || undefined })}><option value="">—</option>{doctors.filter((d) => d.specialtyId === b.specialtyId).map((d) => <option key={d.id} value={d.id}>{l(d.name)}</option>)}</select></Field>
      <Field label={l(A.date)}><input type="date" className="input" value={b.date} onChange={(e) => setB({ ...b, date: e.target.value })} /></Field>
      <Field label={l(A.time)}><TimeSelect value={b.slot} onChange={(slot) => setB({ ...b, slot })} /></Field>
      <Field label={l(A.source)}><select className="input" value={b.source} onChange={(e) => setB({ ...b, source: e.target.value })}>{['WhatsApp', ...SOURCES].map((s) => <option key={s}>{s}</option>)}</select></Field>
      <Field label={l(A.status)}><select className="input" value={b.status} onChange={(e) => setB({ ...b, status: e.target.value as BookingStatus })}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{l(v.l)}</option>)}</select></Field>
      <div className="sm:col-span-2">
        <span className="text-xs font-semibold text-ink/55">{l(A.conditions)}</span>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CONDITIONS.map((c) => {
            const on = !!b.conditions?.includes(c.id)
            return <button key={c.id} type="button" aria-pressed={on} onClick={() => { const next = toggleCondition(b.conditions || [], c.id); setB({ ...b, conditions: next.length ? next : undefined }) }} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${on ? 'bg-ink text-ivory' : 'bg-ink/5 text-ink/60'}`}>{l(c.name)}</button>
          })}
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!b.pregnant} onChange={(e) => setB({ ...b, pregnant: e.target.checked })} className="h-4 w-4 accent-[#00a6c0]" /> {l(A.pregnant)}</label>
      </div>
      <Field label={l(A.notes)} className="sm:col-span-2"><textarea className="input" rows={2} value={b.notes || ''} onChange={(e) => setB({ ...b, notes: e.target.value })} /></Field>
      <div className="flex gap-2 sm:col-span-2"><Btn type="submit">{l(A.save)}</Btn><Btn variant="ghost" onClick={onClose}>{l(A.cancel)}</Btn></div>
    </form>
  )
}

export function Bookings() {
  const { bookings, specialties, doctors, packages, upsert, remove } = useStore()
  const { l, lang } = useI18n()
  const [q, setQ] = useState('')
  const group = (b: Booking) => (b.groupId ? bookings.filter((x) => x.groupId === b.groupId && x.status !== 'cancelled').sort((x, y) => x.slot.localeCompare(y.slot)) : [b])
  const [st, setSt] = useState<'' | BookingStatus>('')
  const [sp, setSp] = useState('')
  const [edit, setEdit] = useState<Booking | null | undefined>(undefined)
  const rows = bookings
    .filter((b) => (!st || b.status === st) && (!sp || b.specialtyId === sp) && (!q || b.name.includes(q) || b.phone.includes(q)))
    .sort((a, b) => (b.date + b.slot).localeCompare(a.date + a.slot))
  const sname = (id: string) => l(specialties.find((s) => s.id === id)?.name)
  const reminder = (b: Booking) => {
    const g = group(b)
    if (g.length > 1) {
      const list = g.map((x) => `${sname(x.specialtyId)} ${time12(x.slot, lang)}`).join(lang === 'ar' ? '، ' : ', ')
      return lang === 'ar'
        ? `أهلًا ${b.name}، بنفكّر حضرتك بمواعيدك في مركز Insta care الطبي · المقطم يوم ${b.date}: ${list}. لو محتاج تغيّر أي ميعاد ابعتلنا هنا.`
        : `Hello ${b.name}, a reminder of your appointments at Insta care Medical Center on ${b.date}: ${list}.`
    }
    return lang === 'ar'
      ? `أهلًا ${b.name}، بنفكّر حضرتك بميعادك في مركز Insta care الطبي · المقطم (${sname(b.specialtyId)}) يوم ${b.date} الساعة ${time12(b.slot, 'ar')}. لو محتاج تغيّر الميعاد ابعتلنا هنا.`
      : `Hello ${b.name}, a reminder of your ${sname(b.specialtyId)} appointment at Insta care Medical Center on ${b.date} at ${time12(b.slot, 'en')}.`
  }

  return (
    <>
      <PageHead title={l(A.bookings)} sub={`${rows.length} / ${bookings.length}`} actions={<>
        <Btn variant="ghost" onClick={() => download('bookings.csv', toCSV(rows.map((b) => ({ date: b.date, time: time12(b.slot, 'en'), name: b.name, phone: b.phone, specialty: sname(b.specialtyId), visit: b.groupId || '', package: b.packageId || '', status: b.status, source: b.source, reminder: b.reminderSent }))))}><Download className="h-4 w-4" />{l(A.export)}</Btn>
        <Btn variant="brand" onClick={() => setEdit(null)}><Plus className="h-4 w-4" />{l(A.add)}</Btn>
      </>} />
      <Card className="!p-0">
        <div className="flex flex-wrap gap-2 border-b border-ink/5 p-4">
          <input className="input max-w-xs" placeholder={l(A.search)} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input max-w-[200px]" value={sp} onChange={(e) => setSp(e.target.value)}><option value="">{l(A.specialty)}: {l(A.all)}</option>{specialties.map((s) => <option key={s.id} value={s.id}>{l(s.name)}</option>)}</select>
          <div className="flex flex-wrap gap-1">
            {(['', ...Object.keys(STATUS)] as ('' | BookingStatus)[]).map((s) => (
              <button key={s} onClick={() => setSt(s)} className={`rounded-full px-3 py-2 text-xs font-semibold ${st === s ? 'bg-ink text-ivory' : 'bg-ink/5 text-ink/60'}`}>{s ? l(STATUS[s].l) : l(A.all)}</button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-[900px] text-sm">
            <thead className="text-start text-xs text-ink/45"><tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-start [&>th]:font-semibold">
              <th>{l(A.date)}</th><th>{l(A.name)}</th><th>{l(A.specialty)}</th><th>{l(A.source)}</th><th>{l(A.status)}</th><th>{l(A.reminder)}</th><th></th>
            </tr></thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((b) => (
                <tr key={b.id} className="hover:bg-sand/40 [&>td]:px-4 [&>td]:py-3">
                  <td dir="ltr" className="whitespace-nowrap text-start rtl:text-right"><b>{b.date}</b> <bdi className="text-ink/50">{time12(b.slot, lang)}</bdi></td>
                  <td><div className="font-medium">{b.name} {b.firstVisit && <span className="ms-1 rounded bg-brand/15 px-1.5 py-0.5 text-[10px] text-brand-deep">{lang === 'ar' ? 'جديد' : 'NEW'}</span>}</div><div className="text-xs text-ink/50 rtl:text-right" dir="ltr">{b.phone}</div><Health b={b} /></td>
                  <td>{sname(b.specialtyId)}<div className="text-xs text-ink/45">{l(doctors.find((d) => d.id === b.doctorId)?.name)}</div>
                    {(b.groupId || b.packageId) && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {b.groupId && <span title={group(b).map((x) => `${time12(x.slot, lang)} ${sname(x.specialtyId)}`).join(' · ')} className="rounded bg-brand/15 px-1.5 py-0.5 text-[10px] text-brand-deep">{lang === 'ar' ? `زيارة ${group(b).length} عيادات` : `${group(b).length}-clinic visit`}</span>}
                        {b.packageId && <span className="rounded bg-ink/5 px-1.5 py-0.5 text-[10px] text-ink/60">{l(packages.find((p) => p.id === b.packageId)?.name) || b.packageId}</span>}
                      </div>
                    )}
                  </td>
                  <td className="text-ink/60">{b.source}</td>
                  <td>
                    <select value={b.status} onChange={(e) => upsert('bookings', { ...b, status: e.target.value as BookingStatus })} className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold ${STATUS[b.status].c}`}>
                      {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{l(v.l)}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Check v={b.reminderSent} onChange={(v) => upsert('bookings', { ...b, reminderSent: v })} />
                      <a href={wa(b.phone, reminder(b))} target="_blank" rel="noreferrer" onClick={() => upsert('bookings', { ...b, reminderSent: true })} className="rounded-full bg-[#1f8a5b]/10 px-2.5 py-1 text-xs font-semibold text-[#1f8a5b] hover:bg-[#1f8a5b]/20">WhatsApp</a>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-end">
                    <button onClick={() => setEdit(b)} className="rounded-full px-3 py-1.5 text-xs hover:bg-ink/5">{l(A.edit)}</button>
                    <button onClick={() => confirm('Delete?') && remove('bookings', b.id)} className="rounded-full p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="p-10 text-center text-ink/45">{l(A.empty)}</p>}
        </div>
      </Card>
      <Modal open={edit !== undefined} onClose={() => setEdit(undefined)} title={edit ? l(A.edit) : l(A.add)} wide>
        <BookingForm initial={edit || undefined} onClose={() => setEdit(undefined)} onSave={(b) => { upsert('bookings', b); setEdit(undefined) }} />
      </Modal>
    </>
  )
}

export function Enquiries() {
  const { enquiries, specialties, upsert, uid, remove } = useStore()
  const { l, lang } = useI18n()
  const [sp, setSp] = useState('')
  const [adding, setAdding] = useState(false)
  const blank = (): Enquiry => ({ id: uid(), createdAt: new Date().toISOString(), name: '', phone: '', specialtyId: specialties[0].id, source: SOURCES[0], firstTime: true, responseMinutes: null, outcome: 'awaiting', booked: false, attended: null, followUp24h: false, reminderDayBefore: false, reviewRequested: false, referralAsked: false })
  const [draft, setDraft] = useState<Enquiry>(blank)
  const rows = enquiries.filter((e) => !sp || e.specialtyId === sp).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const sname = (id: string) => l(specialties.find((s) => s.id === id)?.name)
  const set = (e: Enquiry, p: Partial<Enquiry>) => upsert('enquiries', { ...e, ...p })

  const summary = specialties.map((s) => {
    const list = enquiries.filter((e) => e.specialtyId === s.id)
    const b = list.filter((e) => e.booked).length
    const a = list.filter((e) => e.booked && e.attended).length
    return { s, n: list.length, b, a }
  }).filter((x) => x.n)

  return (
    <>
      <PageHead title={l(A.enquiries)} sub={lang === 'ar' ? 'كل محادثة WhatsApp أو مكالمة = سطر. نفس أعمدة شيت التتبع، ووقت الرد أكتر من 15 دقيقة بيتلوّن.' : 'Every WhatsApp chat or call is one row, with the same columns as the tracking sheet. Replies over 15 minutes are flagged.'}
        actions={<>
          <Btn variant="ghost" onClick={() => download('enquiries.csv', toCSV(rows.map((e) => ({ date: e.createdAt.slice(0, 10), time: e.createdAt.slice(11, 16), name: e.name, phone: e.phone, specialty: sname(e.specialtyId), source: e.source, first: e.firstTime, response_min: e.responseMinutes, outcome: l(OUTCOME[e.outcome]), booked: e.booked, appointment: e.appointment, attended: e.attended, followup_24h: e.followUp24h, reminder: e.reminderDayBefore, review: e.reviewRequested, referral: e.referralAsked, notes: e.notes }))))}><Download className="h-4 w-4" />{l(A.export)}</Btn>
          <Btn variant="brand" onClick={() => { setDraft(blank()); setAdding(true) }}><Plus className="h-4 w-4" />{l(A.add)}</Btn>
        </>} />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map(({ s, n, b, a }) => (
          <Card key={s.id} className="!p-5">
            <div className="text-sm font-semibold">{l(s.name)}</div>
            <div className="mt-3 flex items-end justify-between">
              <span className="font-[Barlow_Semi_Condensed] font-semibold text-3xl">{n}</span>
              <span className="text-xs text-ink/50">{lang === 'ar' ? 'حجز' : 'booked'} <bdi>{pct(b, n)}%</bdi> · {lang === 'ar' ? 'حضور' : 'show'} <bdi>{pct(a, b)}%</bdi></span>
            </div>
          </Card>
        ))}
      </div>

      <Card className="!p-0">
        <div className="border-b border-ink/5 p-4">
          <select className="input max-w-[220px]" value={sp} onChange={(e) => setSp(e.target.value)}><option value="">{l(A.specialty)}: {l(A.all)}</option>{specialties.map((s) => <option key={s.id} value={s.id}>{l(s.name)}</option>)}</select>
        </div>
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-[1250px] text-sm">
            <thead className="text-xs text-ink/45"><tr className="[&>th]:px-3 [&>th]:py-3 [&>th]:text-start [&>th]:font-semibold">
              <th>{l(A.date)}</th><th>{l(A.name)}</th><th>{l(A.specialty)}</th><th>{l(A.source)}</th><th>{l(A.first)}</th><th>{l(A.response)}</th><th>{l(A.outcome)}</th><th>{l(A.attended)}</th><th>{l(A.followup)}</th><th>{l(A.dayBefore)}</th><th>{l(A.review)}</th><th>{l(A.referral)}</th><th></th>
            </tr></thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((e) => (
                <tr key={e.id} className="hover:bg-sand/40 [&>td]:px-3 [&>td]:py-2.5">
                  <td dir="ltr" className="whitespace-nowrap text-xs">{e.createdAt.slice(0, 10)} <span className="text-ink/45">{e.createdAt.slice(11, 16)}</span></td>
                  <td><div className="font-medium">{e.name}</div><a href={wa(e.phone)} target="_blank" rel="noreferrer" className="text-xs text-ink/50 hover:text-brand-deep" dir="ltr">{e.phone}</a></td>
                  <td>{sname(e.specialtyId)}</td>
                  <td className="text-xs text-ink/60">{e.source}</td>
                  <td><Check v={e.firstTime} onChange={(v) => set(e, { firstTime: v })} /></td>
                  <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${e.responseMinutes != null && e.responseMinutes > 15 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{e.responseMinutes ?? '—'}</span></td>
                  <td>
                    <select value={e.outcome} onChange={(ev) => { const o = ev.target.value as EnquiryOutcome; set(e, { outcome: o, booked: o === 'booked' }) }} className="rounded-lg border border-ink/10 bg-white px-2 py-1 text-xs">
                      {Object.entries(OUTCOME).map(([k, v]) => <option key={k} value={k}>{l(v)}</option>)}
                    </select>
                  </td>
                  <td>{e.booked ? <Check v={!!e.attended} onChange={(v) => set(e, { attended: v })} /> : <span className="text-ink/25">—</span>}</td>
                  <td><Check v={e.followUp24h} onChange={(v) => set(e, { followUp24h: v })} /></td>
                  <td><Check v={e.reminderDayBefore} onChange={(v) => set(e, { reminderDayBefore: v })} /></td>
                  <td><Check v={e.reviewRequested} onChange={(v) => set(e, { reviewRequested: v })} /></td>
                  <td><Check v={e.referralAsked} onChange={(v) => set(e, { referralAsked: v })} /></td>
                  <td><button onClick={() => confirm('Delete?') && remove('enquiries', e.id)} className="rounded-full p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={adding} onClose={() => setAdding(false)} title={l(A.add)} wide>
        <form onSubmit={(ev) => { ev.preventDefault(); upsert('enquiries', draft); setAdding(false) }} className="grid gap-4 sm:grid-cols-2">
          <Field label={l(A.name)}><input required className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
          <Field label={l(A.phone)}><input required className="input" dir="ltr" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></Field>
          <Field label={l(A.specialty)}><select className="input" value={draft.specialtyId} onChange={(e) => setDraft({ ...draft, specialtyId: e.target.value })}>{specialties.map((s) => <option key={s.id} value={s.id}>{l(s.name)}</option>)}</select></Field>
          <Field label={l(A.source)}><select className="input" value={draft.source} onChange={(e) => setDraft({ ...draft, source: e.target.value })}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label={l(A.response)}><input type="number" min={0} className="input" value={draft.responseMinutes ?? ''} onChange={(e) => setDraft({ ...draft, responseMinutes: e.target.value === '' ? null : +e.target.value })} /></Field>
          <Field label={l(A.outcome)}><select className="input" value={draft.outcome} onChange={(e) => { const o = e.target.value as EnquiryOutcome; setDraft({ ...draft, outcome: o, booked: o === 'booked' }) }}>{Object.entries(OUTCOME).map(([k, v]) => <option key={k} value={k}>{l(v)}</option>)}</select></Field>
          <Field label={l(A.notes)} className="sm:col-span-2"><textarea className="input" rows={2} value={draft.notes || ''} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></Field>
          <div className="flex gap-2 sm:col-span-2"><Btn type="submit">{l(A.save)}</Btn><Btn variant="ghost" onClick={() => setAdding(false)}>{l(A.cancel)}</Btn></div>
        </form>
      </Modal>
    </>
  )
}

export function Schedule() {
  const { bookings, specialties, settings } = useStore()
  const { l, lang } = useI18n()
  // Opens on this week, or on the opening week while the center is not open yet
  const today = new Date().toISOString().slice(0, 10)
  const first = settings.openingDate > today ? settings.openingDate : today
  const [start, setStart] = useState(() => { const d = new Date(first + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); return d }) // week starts Saturday
  const days = Array.from({ length: 7 }, (_, i) => new Date(start.getTime() + i * 864e5))
  const shift = (n: number) => setStart(new Date(start.getTime() + n * 7 * 864e5))
  const color = (id: string) => ['bg-brand/15 border-brand', 'bg-indigo-50 border-indigo-300', 'bg-emerald-50 border-emerald-300', 'bg-amber-50 border-amber-300'][specialties.findIndex((s) => s.id === id) % 4]
  const Prev = lang === 'ar' ? ChevronRight : ChevronLeft
  const Next = lang === 'ar' ? ChevronLeft : ChevronRight
  return (
    <>
      <PageHead title={l(A.schedule)} actions={<><Btn variant="ghost" onClick={() => shift(-1)}><Prev className="h-4 w-4" /></Btn><Btn variant="ghost" onClick={() => shift(1)}><Next className="h-4 w-4" /></Btn></>} />
      <div className="grid gap-3 overflow-x-auto md:grid-cols-7" data-lenis-prevent>
        {days.map((d) => {
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
          const list = bookings.filter((b) => b.date === key && b.status !== 'cancelled').sort((a, b) => a.slot.localeCompare(b.slot))
          return (
            <Card key={key} className="min-h-[420px] !p-3">
              <div className="mb-3 px-1">
                <div className="text-xs text-ink/50">{d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long' })}</div>
                <div className="font-[Barlow_Semi_Condensed] font-semibold text-2xl">{d.getDate()}</div>
              </div>
              <div className="space-y-2">
                {list.map((b) => (
                  <div key={b.id} className={`rounded-xl border-s-4 p-2.5 text-xs ${color(b.specialtyId)}`}>
                    <div className="font-semibold">{time12(b.slot, lang)}</div>
                    <div className="truncate">{b.name}</div>
                    <div className="truncate text-ink/50">{l(specialties.find((s) => s.id === b.specialtyId)?.name)}</div>
                  </div>
                ))}
                {!list.length && <div className="px-1 text-xs text-ink/30">—</div>}
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}
