import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Clock, Layers, Loader2, Sparkles, Wand2 } from 'lucide-react'
import { useI18n } from '@/i18n'
import { useStore } from '@/data/store'
import { api, ApiError, type Taken } from '@/lib/api'
import { telLink, waLink } from '@/lib/contact'
import { time12 } from '@/lib/time'
import { CONDITIONS, toggleCondition } from '@/data/health'
import type { Booking } from '@/data/types'

export const SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00']
/** The clinic opens at 2 PM on Fridays. Keep both lines in step with public/api/index.php. */
const FRIDAY_FROM = '14:00'
const isFriday = (date: string) => new Date(date + 'T12:00:00').getDay() === 5
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/**
 * Booking flow. One visit can hold several clinics on the same day:
 * each clinic gets its own time (never the same hour twice), and the
 * bookings share a groupId so the dashboard shows them as one visit.
 * Requests are saved in the clinic's database (public/api); "received" is
 * shown only after the server has confirmed it.
 */
export default function BookPage() {
  const { t, l, lang } = useI18n()
  const { specialties, doctors, packages, settings } = useStore()
  const [params] = useSearchParams()
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)

  const live = specialties.filter((s) => s.published).sort((a, b) => a.order - b.order)
  const livePackages = packages.filter((p) => p.published && p.specialtyIds.every((id) => live.some((s) => s.id === id))).sort((a, b) => a.order - b.order)

  const initial = () => {
    const pkg = livePackages.find((p) => p.id === params.get('p'))
    const specs = pkg ? [...pkg.specialtyIds] : (params.get('s') || '').split(',').filter((id) => live.some((s) => s.id === id))
    const doc = params.get('d') || ''
    return { specs, packageId: pkg?.id || '', doctorBy: specs.length === 1 && doc ? { [specs[0]]: doc } : {} as Record<string, string>, date: params.get('date') || '' }
  }
  const [sel, setSel] = useState(initial)
  const [slotBy, setSlotBy] = useState<Record<string, string>>({})
  const [step, setStep] = useState(() => (sel.specs.length && (params.get('d') || params.get('date')) ? 1 : 0))
  const [done, setDone] = useState<Booking[] | null>(null)
  const [err, setErr] = useState('')
  const [me, setMe] = useState({ name: '', phone: '', firstVisit: true, notes: '', conditions: [] as string[], pregnant: false })
  const [website, setWebsite] = useState('') // hidden field: only bots fill it in
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [taken, setTaken] = useState<Taken[]>([])
  const wanted = useRef('')

  /** Times already booked on the chosen day (no names or numbers). The server checks again on submit. */
  const loadTaken = useCallback(async (date: string) => {
    wanted.current = date
    const list = date ? await api.taken(date).catch(() => []) : []
    if (wanted.current === date) setTaken(list)
  }, [])
  useEffect(() => { setTaken([]); void loadTaken(sel.date) }, [sel.date, loadTaken])

  // One code per distinct request: sending the same one again after a lost connection cannot book twice
  const request = JSON.stringify([sel, slotBy, me.phone])
  const ref = useMemo(() => crypto.getRandomValues(new Uint32Array(4)).join('-').slice(0, 40), [request]) // eslint-disable-line react-hooks/exhaustive-deps

  // "Book now" pressed on the confirmation screen: same URL, new navigation → start a new booking
  const { key } = useLocation()
  useEffect(() => {
    if (!done) return
    setDone(null); setSel({ specs: [], packageId: '', doctorBy: {}, date: '' }); setSlotBy({}); setStep(0); setErr(''); setFailed(false)
    // Same person or a relative: keep the contact details, never carry health answers over
    setMe((m) => ({ ...m, notes: '', conditions: [], pregnant: false }))
    window.scrollTo(0, 0)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSpec = (id: string) => {
    setSel((s) => ({ ...s, packageId: '', specs: s.specs.includes(id) ? s.specs.filter((x) => x !== id) : [...s.specs, id] }))
    setSlotBy({})
  }
  const pickPackage = (id: string) => {
    const p = livePackages.find((x) => x.id === id)
    if (!p) return
    setSel((s) => (s.packageId === id ? { ...s, packageId: '', specs: [] } : { ...s, packageId: id, specs: [...p.specialtyIds] }))
    setSlotBy({})
  }

  const chosenDocs = sel.specs.map((id) => doctors.find((d) => d.id === sel.doctorBy[id])).filter(Boolean)
  const days = useMemo(() => {
    const out: Date[] = []
    const start = new Date(Math.max(Date.now(), new Date('2027-01-01T00:00:00').getTime()))
    start.setHours(0, 0, 0, 0)
    for (let i = 0; out.length < 14 && i < 90; i++) {
      const d = new Date(start.getTime() + i * 864e5)
      // every chosen doctor must be in that day; otherwise every day, as the clinic opens daily
      const ok = chosenDocs.every((doc) => doc!.days.includes(d.getDay()))
      if (ok) out.push(d)
    }
    return out
  }, [chosenDocs.map((d) => d!.id).join()]) // eslint-disable-line react-hooks/exhaustive-deps

  const slotsFor = (specId: string) => {
    const h = doctors.find((d) => d.id === sel.doctorBy[specId])?.hours
    const open = sel.date && isFriday(sel.date) ? SLOTS.filter((x) => x >= FRIDAY_FROM) : SLOTS
    return h?.from && h?.to ? open.filter((x) => x >= h.from && x < h.to) : open
  }
  /** A doctor who is not in on the chosen day clears the day, so the patient picks one of theirs. */
  const pickDoctor = (specId: string, id: string) => {
    const doc = doctors.find((d) => d.id === id)
    const away = !!doc && !!sel.date && !doc.days.includes(new Date(sel.date + 'T12:00:00').getDay())
    setSel({ ...sel, doctorBy: { ...sel.doctorBy, [specId]: id }, date: away ? '' : sel.date })
    setSlotBy(away ? {} : { ...slotBy, [specId]: '' })
    setErr(away ? tx(`${l(doc.name)}: مفيش مواعيد في اليوم ده، اختار يوم من الأيام المتاحة.`, `${l(doc.name)} is not in on that day. Please pick one of the days shown.`) : '')
  }
  const takenFor = (specId: string) => new Set(taken.filter((b) => b.specialtyId === specId
    && (!sel.doctorBy[specId] || !b.doctorId || b.doctorId === sel.doctorBy[specId])).map((b) => b.slot))
  const isPast = (slot: string) => { const n = new Date(); return sel.date === iso(n) && slot <= `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}` }
  const usedElsewhere = (specId: string) => new Set(Object.entries(slotBy).filter(([k]) => k !== specId).map(([, v]) => v))

  /** Earliest run of consecutive free hours, one clinic after another. */
  const backToBack = () => {
    const n = sel.specs.length
    for (let i = 0; i + n <= SLOTS.length; i++) {
      const run = SLOTS.slice(i, i + n)
      if (run.every((slot, k) => slotsFor(sel.specs[k]).includes(slot) && !takenFor(sel.specs[k]).has(slot) && !isPast(slot))) {
        setSlotBy(Object.fromEntries(sel.specs.map((id, k) => [id, run[k]])))
        return
      }
    }
    setErr(tx('مفيش مواعيد ورا بعض في اليوم ده، اختار يوم تاني أو رتّب المواعيد بنفسك.', 'No back-to-back times that day: pick another day or choose the times yourself.'))
  }

  const fmt = (d: Date) => d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  const specName = (id: string) => l(specialties.find((s) => s.id === id)?.name)
  const ordered = [...sel.specs].sort((a, b) => (slotBy[a] || '').localeCompare(slotBy[b] || ''))

  const submit = async () => {
    if (sending) return
    setErr(''); setFailed(false)
    const phone = me.phone.replace(/\s/g, '')
    if (!me.name.trim()) return setErr(t('b_err_name'))
    if (!/^01[0125]\d{8}$/.test(phone)) return setErr(t('b_err_phone'))
    setSending(true)
    try {
      const made = await api.book({
        ref, name: me.name.trim(), phone, notes: me.notes, conditions: me.conditions, pregnant: me.pregnant, firstVisit: me.firstVisit, date: sel.date, packageId: sel.packageId || undefined, website,
        visits: sel.specs.map((specId) => ({ specialtyId: specId, doctorId: sel.doctorBy[specId] || undefined, slot: slotBy[specId] })),
      })
      setDone(made)
      window.scrollTo(0, 0)
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'offline'
      if (code === 'taken') {
        await loadTaken(sel.date)
        setSlotBy({}); setStep(1)
        setErr(tx('الميعاد ده لسه محجوز حالًا، اختار ساعة تانية من فضلك.', 'That time has just been taken. Please choose another.'))
      } else if (code === 'name') setErr(t('b_err_name'))
      else if (code === 'phone') setErr(t('b_err_phone'))
      else setFailed(true)
    } finally {
      setSending(false)
    }
  }

  const canNext = [sel.specs.length > 0, !!sel.date && sel.specs.every((id) => !!slotBy[id]), true][step]
  const Prev = lang === 'ar' ? ArrowRight : ArrowLeft
  const Next = lang === 'ar' ? ArrowLeft : ArrowRight
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm transition ${on ? 'border-brand bg-brand text-ink' : 'border-ivory/15 hover:border-ivory/40'}`

  return (
    <section className="grain relative min-h-[100svh] overflow-hidden bg-ink pb-32 pt-36 text-ivory md:pb-24">
      <div className="pointer-events-none absolute -top-32 end-0 h-[500px] w-[600px] rounded-full bg-brand/20 blur-[120px]" />
      <div className="relative mx-auto max-w-[1000px] px-6">
        <div className="eyebrow text-brand">{t('book')}</div>
        <h1 className="font-display mt-4 text-5xl md:text-7xl">{t('b_title')}</h1>
        <p className="mt-4 max-w-xl text-ivory/60">{tx('اختار عيادة واحدة أو أكتر في نفس اليوم، أو باكدج جاهزة، وهنأكد معاك على واتساب.', 'Choose one clinic or several on the same day, or a ready package, and we will confirm on WhatsApp.')}</p>

        {done ? (
          <div className="glass mt-12 rounded-[18px] p-8 text-center md:p-14">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand text-ink"><Check className="h-9 w-9" /></div>
            <h2 className="font-display mt-8 text-4xl">{t('b_done_t')}</h2>
            <p className="mx-auto mt-3 max-w-md text-ivory/70">{t('b_done_d')}</p>
            <ul className="mx-auto mt-8 max-w-sm space-y-2 text-start">
              {[...done].sort((a, b) => a.slot.localeCompare(b.slot)).map((b) => (
                <li key={b.id} className="flex items-center justify-between rounded-2xl border border-ivory/10 px-5 py-3">
                  <span>{specName(b.specialtyId)}</span><span className="font-[Barlow_Semi_Condensed] font-semibold text-brand">{time12(b.slot, lang)}</span>
                </li>
              ))}
            </ul>
            <Link to="/" className="mt-10 inline-flex rounded-full border border-ivory/20 px-7 py-3 hover:border-brand hover:text-brand">{t('nav_home')}</Link>
          </div>
        ) : (
          <div className="glass mt-12 rounded-[18px] p-5 md:p-10">
            <ol className="flex gap-2">
              {[tx('العيادات', 'Clinics'), t('b_step2'), t('b_step3')].map((x, i) => (
                <li key={i} className={`flex-1 border-t-2 pt-3 text-sm transition ${i <= step ? 'border-brand text-ivory' : 'border-ivory/15 text-ivory/40'}`}>
                  <span className="me-2 font-[Barlow_Semi_Condensed] font-semibold">0{i + 1}</span>{x}
                </li>
              ))}
            </ol>

            <div className="mt-10 min-h-[320px]">
              {step === 0 && (
                <div>
                  <div className="flex items-center gap-2 text-sm text-ivory/55"><Layers className="h-4 w-4 text-brand" />{tx('اختار عيادة أو أكتر، كلهم في نفس اليوم', 'Pick one clinic or more, all on the same day')}</div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {live.map((s) => {
                      const on = sel.specs.includes(s.id)
                      return (
                        <button key={s.id} onClick={() => toggleSpec(s.id)}
                          className={`flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-start transition ${on ? 'border-brand bg-brand/10' : 'border-ivory/10 hover:border-ivory/30'}`}>
                          <span><span className="block text-lg">{l(s.name)}</span><span className="text-xs text-ivory/50">{l(s.tagline)}</span></span>
                          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border transition ${on ? 'border-brand bg-brand text-ink' : 'border-ivory/25'}`}>{on && <Check className="h-4 w-4" />}</span>
                        </button>
                      )
                    })}
                  </div>
                  {livePackages.length > 0 && (
                    <div className="mt-10">
                      <div className="flex items-center gap-2 text-sm text-ivory/55"><Sparkles className="h-4 w-4 text-brand" />{tx('أو اختار باكدج', 'Or choose a package')}</div>
                      <div data-lenis-prevent-touch className="rail -mx-5 mt-4 flex gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:px-0">
                        {livePackages.map((p) => {
                          const on = sel.packageId === p.id
                          return (
                            <button key={p.id} onClick={() => pickPackage(p.id)}
                              className={`w-[70%] shrink-0 rounded-2xl border p-4 text-start transition md:w-auto ${on ? 'border-brand bg-brand/10' : 'border-ivory/10 hover:border-ivory/30'}`}>
                              <span className="block font-semibold">{l(p.name)}</span>
                              <span className="mt-2 flex flex-wrap gap-1">{p.specialtyIds.map((id) => <span key={id} className="rounded-full bg-ivory/10 px-2 py-0.5 text-[0.7rem] text-ivory/70">{specName(id)}</span>)}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 1 && (
                <div>
                  {sel.specs.length > 1 && <p className="mb-6 rounded-2xl bg-brand/10 px-4 py-3 text-sm text-ivory/80">{tx(`${sel.specs.length} عيادات في نفس اليوم: اختار اليوم، وبعدين ساعة لكل عيادة.`, `${sel.specs.length} clinics on one day: pick the day, then a time for each.`)}</p>}
                  <div className="text-sm text-ivory/50">{t('b_date')}</div>
                  <div className="rail mt-3 flex gap-2 overflow-x-auto pb-2" data-lenis-prevent-touch>
                    {days.map((d) => {
                      const v = iso(d)
                      return <button key={v} onClick={() => { setSel({ ...sel, date: v }); setSlotBy({}); setErr('') }} className={`shrink-0 rounded-2xl border px-4 py-3 text-sm transition ${sel.date === v ? 'border-brand bg-brand text-ink' : 'border-ivory/15 hover:border-ivory/40'}`}>{fmt(d)}</button>
                    })}
                  </div>

                  {!sel.date && err && <p role="alert" className="mt-4 text-sm text-red-300">{err}</p>}
                  {sel.date && (
                    <>
                      {sel.specs.length > 1 && (
                        <button onClick={() => { setErr(''); backToBack() }} className="mt-6 inline-flex items-center gap-2 rounded-full border border-brand/50 px-5 py-2.5 text-sm text-brand transition hover:bg-brand hover:text-ink">
                          <Wand2 className="h-4 w-4" />{tx('رتّبهم ورا بعض أوتوماتيك', 'Arrange back to back for me')}
                        </button>
                      )}
                      <div className="mt-6 space-y-5">
                        {sel.specs.map((specId) => {
                          const docs = doctors.filter((d) => d.published && d.specialtyId === specId)
                          const taken = takenFor(specId)
                          const used = usedElsewhere(specId)
                          return (
                            <div key={specId} className="rounded-2xl border border-ivory/10 p-4 md:p-5">
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-display text-xl">{specName(specId)}</span>
                                {slotBy[specId] && <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-sm font-semibold text-ink"><Clock className="h-3.5 w-3.5" />{time12(slotBy[specId], lang)}</span>}
                              </div>
                              {!docs.length && <p className="mt-2 text-sm text-ivory/55">{t('doctor_confirm')}</p>}
                              {docs.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {[{ id: '', name: { ar: t('b_any_doctor'), en: t('b_any_doctor') } }, ...docs].map((d) => (
                                    <button key={d.id} onClick={() => pickDoctor(specId, d.id)} className={chip((sel.doctorBy[specId] || '') === d.id)}>{l(d.name)}</button>
                                  ))}
                                </div>
                              )}
                              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                                {slotsFor(specId).map((s) => {
                                  const off = taken.has(s) || used.has(s) || isPast(s)
                                  return (
                                    <button key={s} disabled={off} onClick={() => setSlotBy({ ...slotBy, [specId]: s })}
                                      className={`whitespace-nowrap rounded-xl border py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-25 ${used.has(s) ? '' : 'disabled:line-through'} ${slotBy[specId] === s ? 'border-brand bg-brand text-ink' : 'border-ivory/15 hover:border-ivory/40'}`}>{time12(s, lang)}</button>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      {err && <p className="mt-4 text-sm text-red-300">{err}</p>}
                    </>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="rounded-2xl bg-ivory/5 p-4 sm:col-span-2">
                    <div className="text-xs text-ivory/50">{sel.date && fmt(new Date(sel.date + 'T12:00:00'))}{sel.packageId && ' · ' + l(livePackages.find((p) => p.id === sel.packageId)?.name)}</div>
                    <ul className="mt-2 space-y-1.5">
                      {ordered.map((id) => (
                        <li key={id} className="flex items-center justify-between text-sm">
                          <span>{specName(id)}{sel.doctorBy[id] ? ' · ' + l(doctors.find((d) => d.id === sel.doctorBy[id])?.name) : ''}</span>
                          <span className="font-[Barlow_Semi_Condensed] font-semibold text-brand">{time12(slotBy[id], lang)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <label className="block"><span className="text-sm text-ivory/60">{t('b_name')}</span>
                    <input value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} className="mt-2 w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 outline-none focus:border-brand" /></label>
                  <label className="block"><span className="text-sm text-ivory/60">{t('b_phone')}</span>
                    <input value={me.phone} onChange={(e) => setMe({ ...me, phone: e.target.value })} inputMode="tel" dir="ltr" placeholder="01xxxxxxxxx" className="mt-2 w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 text-start outline-none focus:border-brand rtl:text-right" /></label>
                  <fieldset className="sm:col-span-2">
                    <legend className="text-sm text-ivory/60">{t('b_conditions')}</legend>
                    <p id="conditions-hint" className="mt-1 text-xs text-ivory/50">{t('b_conditions_hint')}</p>
                    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-describedby="conditions-hint">
                      {CONDITIONS.map((c) => {
                        const on = me.conditions.includes(c.id)
                        return (
                          <button key={c.id} type="button" aria-pressed={on} onClick={() => setMe({ ...me, conditions: toggleCondition(me.conditions, c.id) })} className={`inline-flex items-center gap-1.5 ${chip(on)}`}>
                            {on && <Check className="h-4 w-4" />}{l(c.name)}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                  <label className="block sm:col-span-2"><span className="text-sm text-ivory/60">{t('b_notes')}</span>
                    <textarea maxLength={1000} placeholder={t('b_notes_ph')} value={me.notes} onChange={(e) => setMe({ ...me, notes: e.target.value })} rows={3} className="mt-2 w-full rounded-2xl border border-ivory/15 bg-ivory/5 px-5 py-4 outline-none focus:border-brand" /></label>
                  <label className="flex items-center gap-3 text-ivory/80">
                    <input type="checkbox" checked={me.firstVisit} onChange={(e) => setMe({ ...me, firstVisit: e.target.checked })} className="h-5 w-5 accent-[#00a6c0]" /> {t('b_first')}
                  </label>
                  <label className="flex items-center gap-3 text-ivory/80">
                    <input type="checkbox" checked={me.pregnant} onChange={(e) => setMe({ ...me, pregnant: e.target.checked })} className="h-5 w-5 accent-[#00a6c0]" /> {t('b_pregnant')}
                  </label>
                  <label className="absolute -start-[9999px]" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
                  {err && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{err}</p>}
                  {failed && (
                    <div role="alert" className="rounded-2xl border border-red-300/30 bg-red-300/10 p-4 text-sm sm:col-span-2">
                      <p>{tx('الحجز ما اتسجلش. جرّب تاني، أو احجز معانا مباشرة:', 'Your booking was not saved. Please try again, or book with us directly:')}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {settings.whatsapp && <a href={waLink(settings.whatsapp)} target="_blank" rel="noreferrer" className={chip(false)}>WhatsApp</a>}
                        {settings.phone && <a href={telLink(settings.phone)} className={chip(false)}><bdi dir="ltr">{settings.phone}</bdi></a>}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-ivory/10 pt-6">
              <button onClick={() => { setErr(''); setStep((s) => Math.max(0, s - 1)) }} className={`inline-flex items-center gap-2 text-ivory/60 hover:text-ivory ${step === 0 ? 'invisible' : ''}`}><Prev className="h-4 w-4" />{t('back')}</button>
              {step < 2 ? (
                <button disabled={!canNext} onClick={() => { setErr(''); setStep((s) => s + 1) }} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 font-semibold text-ink transition disabled:opacity-30">
                  {t('next')}{step === 0 && sel.specs.length > 1 ? ` (${sel.specs.length})` : ''} <Next className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={submit} disabled={sending} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 font-semibold text-ink transition disabled:opacity-60">
                  {sending && <Loader2 className="h-4 w-4 animate-spin" />}{sending ? tx('بنسجّل الحجز…', 'Saving…') : t('confirm')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
