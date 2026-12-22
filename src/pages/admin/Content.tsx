import { useState, type FormEvent } from 'react'
import { Plus, AlertTriangle, Eye, EyeOff, Trash2, RotateCcw, Layers, Star } from 'lucide-react'
import { useStore } from '@/data/store'
import { useI18n } from '@/i18n'
import type { Doctor, L10n, Package, Settings, Specialty } from '@/data/types'
import { api } from '@/lib/api'
import Img from '@/components/site/Img'
import { loginError, passwordProblem } from './auth'
import { A, Btn, Card, Field, Modal, PageHead, Toggle } from './ui'

function Bi({ label, v, onChange, area }: { label: string; v: L10n; onChange: (v: L10n) => void; area?: boolean }) {
  const I = area ? 'textarea' : 'input'
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={`${label} · عربي`}><I className="input" dir="rtl" rows={3} value={v.ar} onChange={(e) => onChange({ ...v, ar: e.target.value })} /></Field>
      <Field label={`${label} · English`}><I className="input" dir="ltr" rows={3} value={v.en} onChange={(e) => onChange({ ...v, en: e.target.value })} /></Field>
    </div>
  )
}

const DAYS = { ar: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }

export function Doctors() {
  const { doctors, specialties, upsert, remove, uid } = useStore()
  const { l, lang } = useI18n()
  const [edit, setEdit] = useState<Doctor | null>(null)
  const blank = (): Doctor => ({ id: uid(), name: { ar: 'د. ', en: 'Dr. ' }, title: { ar: '', en: '' }, bio: { ar: '', en: '' }, specialtyId: specialties[0].id, photo: '', onCamera: false, published: false, pendingConfirmation: true, days: [] })
  return (
    <>
      <PageHead title={l(A.doctors)} actions={<Btn variant="brand" onClick={() => setEdit(blank())}><Plus className="h-4 w-4" />{l(A.add)}</Btn>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {doctors.map((d) => (
          <Card key={d.id} className="flex gap-4">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl">
              {d.photo ? <Img src={d.photo} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center bg-ink font-display text-2xl text-brand">{l(d.name).replace(/^(د\.|Dr\.)\s*/, '')[0]}</div>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-xl">{l(d.name)}</h3>
                {d.published ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4 text-ink/30" />}
              </div>
              <div className="text-sm text-brand-deep">{l(specialties.find((s) => s.id === d.specialtyId)?.name)}</div>
              <div className="mt-2 flex flex-wrap gap-1">{d.days.map((x) => <span key={x} className="rounded bg-ink/5 px-1.5 py-0.5 text-[10px]">{DAYS[lang][x]}</span>)}</div>
              {d.pendingConfirmation && <div className="mt-2 flex items-center gap-1 text-xs text-amber-700"><AlertTriangle className="h-3.5 w-3.5" />{l(A.pending)}</div>}
              <div className="mt-3 flex gap-2"><Btn variant="ghost" onClick={() => setEdit(d)}>{l(A.edit)}</Btn></div>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={l(A.doctors)} wide>
        {edit && (
          <form onSubmit={(e) => { e.preventDefault(); upsert('doctors', edit); setEdit(null) }} className="space-y-4">
            <Bi label={l(A.name)} v={edit.name} onChange={(name) => setEdit({ ...edit, name })} />
            <Bi label={lang === 'ar' ? 'اللقب' : 'Title'} v={edit.title} onChange={(title) => setEdit({ ...edit, title })} />
            <Bi label={lang === 'ar' ? 'نبذة' : 'Bio'} v={edit.bio} onChange={(bio) => setEdit({ ...edit, bio })} area />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={l(A.specialty)}><select className="input" value={edit.specialtyId} onChange={(e) => setEdit({ ...edit, specialtyId: e.target.value })}>{specialties.map((s) => <option key={s.id} value={s.id}>{l(s.name)}</option>)}</select></Field>
              <Field label={lang === 'ar' ? 'لينك الصورة' : 'Photo URL'}><input className="input" dir="ltr" value={edit.photo} onChange={(e) => setEdit({ ...edit, photo: e.target.value })} placeholder="https://…" /></Field>
            </div>
            <Bi label={lang === 'ar' ? 'عن الدكتور (صفحة الدكتور)' : 'About (doctor page)'} v={edit.about ?? { ar: '', en: '' }} onChange={(about) => setEdit({ ...edit, about })} area />
            <Field label={lang === 'ar' ? 'بيعالج (سطر لكل بند: عربي | English)' : 'Treats (one per line: Arabic | English)'}>
              <textarea className="input" rows={4} value={(edit.focus ?? []).map((x) => `${x.ar} | ${x.en}`).join('\n')}
                onChange={(e) => setEdit({ ...edit, focus: e.target.value.split('\n').filter(Boolean).map((line) => { const [ar, en = ''] = line.split('|').map((x) => x.trim()); return { ar, en } }) })} />
            </Field>
            <Field label={lang === 'ar' ? 'المؤهلات (سطر لكل بند: عربي | English)' : 'Credentials (one per line: Arabic | English)'}>
              <textarea className="input" rows={4} value={(edit.credentials ?? []).map((x) => `${x.ar} | ${x.en}`).join('\n')}
                onChange={(e) => setEdit({ ...edit, credentials: e.target.value.split('\n').filter(Boolean).map((line) => { const [ar, en = ''] = line.split('|').map((x) => x.trim()); return { ar, en } }) })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={lang === 'ar' ? 'من الساعة' : 'From'}><input type="time" className="input" dir="ltr" value={edit.hours?.from ?? ''} onChange={(e) => setEdit({ ...edit, hours: { from: e.target.value, to: edit.hours?.to ?? '' } })} /></Field>
              <Field label={lang === 'ar' ? 'لحد الساعة' : 'To'}><input type="time" className="input" dir="ltr" value={edit.hours?.to ?? ''} onChange={(e) => setEdit({ ...edit, hours: { from: edit.hours?.from ?? '', to: e.target.value } })} /></Field>
              <Field label={lang === 'ar' ? 'اللغات' : 'Languages'}><input className="input" value={edit.languages ? l(edit.languages) : ''} placeholder={lang === 'ar' ? 'عربي، إنجليزي' : 'Arabic, English'} onChange={(e) => setEdit({ ...edit, languages: { ...(edit.languages ?? { ar: '', en: '' }), [lang]: e.target.value } })} /></Field>
            </div>
            <Field label={lang === 'ar' ? 'أيام العمل' : 'Working days'}>
              <div className="flex flex-wrap gap-1.5">
                {DAYS[lang].map((n, i) => (
                  <button type="button" key={i} onClick={() => setEdit({ ...edit, days: edit.days.includes(i) ? edit.days.filter((x) => x !== i) : [...edit.days, i].sort() })}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${edit.days.includes(i) ? 'bg-ink text-ivory' : 'bg-ink/5'}`}>{n}</button>
                ))}
              </div>
            </Field>
            <div className="flex flex-wrap gap-6">
              <Toggle on={edit.published} onChange={(published) => setEdit({ ...edit, published })} label={l(A.published)} />
              <Toggle on={edit.onCamera} onChange={(onCamera) => setEdit({ ...edit, onCamera })} label={lang === 'ar' ? 'بيظهر في الفيديوهات (موافقة مكتوبة)' : 'Appears on camera (written consent)'} />
              <Toggle on={edit.pendingConfirmation} onChange={(pendingConfirmation) => setEdit({ ...edit, pendingConfirmation })} label={l(A.pending)} />
            </div>
            <div className="flex justify-between gap-2 pt-2">
              <div className="flex gap-2"><Btn type="submit">{l(A.save)}</Btn><Btn variant="ghost" onClick={() => setEdit(null)}>{l(A.cancel)}</Btn></div>
              <Btn variant="danger" onClick={() => { if (confirm('Delete?')) { remove('doctors', edit.id); setEdit(null) } }}><Trash2 className="h-4 w-4" /></Btn>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}

export function Specialties() {
  const { specialties, upsert, remove, uid } = useStore()
  const { l, lang } = useI18n()
  const [edit, setEdit] = useState<Specialty | null>(null)
  const list = [...specialties].sort((a, b) => a.order - b.order)
  const blank = (): Specialty => ({ id: uid(), slug: '', order: specialties.length + 1, name: { ar: '', en: '' }, tagline: { ar: '', en: '' }, intro: { ar: '', en: '' }, services: [], faqs: [], image: '', doctorIds: [], consultFee: null, showPrice: false, featured: false, published: false, pendingConfirmation: true })
  return (
    <>
      <PageHead title={l(A.specialties)} sub={(lang === 'ar' ? `${list.filter((x) => x.published).length} من ${list.length} تخصصات ظاهرة على الموقع. شغّل أو اقفل أي تخصص من المفتاح، والتخصص المقفول بيختفي من الموقع والحجز. ` : `${list.filter((x) => x.published).length} of ${list.length} specialties are live. Use the switch to turn a specialty on or off; a switched-off specialty disappears from the site and the booking form. `) + (lang === 'ar' ? 'الأسعار مش بتظهر غير لو فعّلت «إظهار السعر».' : 'Prices only appear if “Show price” is on.')} actions={<Btn variant="brand" onClick={() => setEdit(blank())}><Plus className="h-4 w-4" />{l(A.add)}</Btn>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <Card key={s.id} className={`overflow-hidden !p-0 transition ${s.published ? '' : 'opacity-60'}`}>
            <div className={`relative h-36 ${s.published ? '' : 'grayscale'}`}><Img src={s.image} alt="" className="h-full w-full object-cover" /><span className="absolute start-4 top-4 rounded-full bg-ivory/90 px-2.5 py-1 font-[Barlow_Semi_Condensed] font-semibold text-sm">{String(s.order).padStart(2, '0')}</span></div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-xl">{l(s.name)}</h3>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`text-xs font-medium ${s.published ? 'text-emerald-700' : 'text-ink/45'}`}>{s.published ? (lang === 'ar' ? 'مفعّل' : 'On') : (lang === 'ar' ? 'مقفول' : 'Off')}</span>
                  <Toggle on={s.published} onChange={(published) => upsert('specialties', { ...s, published })} />
                </div>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-ink/55">{l(s.tagline)}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-ink/5 px-2.5 py-1">{s.services.length} {lang === 'ar' ? 'خدمة' : 'services'}</span>
                {s.consultFee && <span className="rounded-full bg-ink/5 px-2.5 py-1" dir="ltr">{s.consultFee} EGP {s.showPrice ? '· visible' : '· hidden'}</span>}
                {s.pendingConfirmation && <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-700"><AlertTriangle className="h-3 w-3" />{l(A.pending)}</span>}
              </div>
              <div className="mt-4"><Btn variant="ghost" onClick={() => setEdit(s)}>{l(A.edit)}</Btn></div>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={l(A.specialties)} wide>
        {edit && (
          <form onSubmit={(e) => { e.preventDefault(); upsert('specialties', { ...edit, slug: edit.slug || edit.name.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || edit.id }); setEdit(null) }} className="space-y-4">
            <Bi label={l(A.name)} v={edit.name} onChange={(name) => setEdit({ ...edit, name })} />
            <Bi label={lang === 'ar' ? 'الجملة المختصرة' : 'Tagline'} v={edit.tagline} onChange={(tagline) => setEdit({ ...edit, tagline })} />
            <Bi label={lang === 'ar' ? 'المقدمة' : 'Intro'} v={edit.intro} onChange={(intro) => setEdit({ ...edit, intro })} area />
            <Field label={lang === 'ar' ? 'الخدمات (سطر لكل خدمة: عربي | English)' : 'Services (one per line: Arabic | English)'}>
              <textarea className="input" rows={5} value={edit.services.map((x) => `${x.ar} | ${x.en}`).join('\n')}
                onChange={(e) => setEdit({ ...edit, services: e.target.value.split('\n').filter(Boolean).map((line) => { const [ar, en = ''] = line.split('|').map((x) => x.trim()); return { ar, en } }) })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={lang === 'ar' ? 'لينك الصورة' : 'Image URL'} className="sm:col-span-2"><input className="input" dir="ltr" value={edit.image} onChange={(e) => setEdit({ ...edit, image: e.target.value })} /></Field>
              <Field label={lang === 'ar' ? 'الترتيب' : 'Order'}><input type="number" className="input" value={edit.order} onChange={(e) => setEdit({ ...edit, order: +e.target.value })} /></Field>
              <Field label="Slug"><input className="input" dir="ltr" value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} /></Field>
              <Field label={lang === 'ar' ? 'سعر الكشف (جنيه)' : 'Consultation fee (EGP)'}><input type="number" className="input" value={edit.consultFee ?? ''} onChange={(e) => setEdit({ ...edit, consultFee: e.target.value === '' ? null : +e.target.value })} /></Field>
            </div>
            <div className="flex flex-wrap gap-6">
              <Toggle on={edit.published} onChange={(published) => setEdit({ ...edit, published })} label={l(A.published)} />
              <Toggle on={edit.showPrice} onChange={(showPrice) => setEdit({ ...edit, showPrice })} label={lang === 'ar' ? 'إظهار السعر على الموقع' : 'Show price on site'} />
              <Toggle on={edit.pendingConfirmation} onChange={(pendingConfirmation) => setEdit({ ...edit, pendingConfirmation })} label={l(A.pending)} />
            </div>
            <div className="flex justify-between gap-2 pt-2">
              <div className="flex gap-2"><Btn type="submit">{l(A.save)}</Btn><Btn variant="ghost" onClick={() => setEdit(null)}>{l(A.cancel)}</Btn></div>
              <Btn variant="danger" onClick={() => { if (confirm('Delete?')) { remove('specialties', edit.id); setEdit(null) } }}><Trash2 className="h-4 w-4" /></Btn>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}

export function Packages() {
  const { packages, specialties, upsert, remove, uid } = useStore()
  const { l, lang } = useI18n()
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const [edit, setEdit] = useState<Package | null>(null)
  const list = [...packages].sort((a, b) => a.order - b.order)
  const specs = [...specialties].sort((a, b) => a.order - b.order)
  const specName = (id: string) => l(specialties.find((s) => s.id === id)?.name) || id
  const offSpecs = (p: Package) => p.specialtyIds.filter((id) => !specialties.find((s) => s.id === id)?.published)
  const blank = (): Package => ({ id: uid(), order: packages.length + 1, name: { ar: '', en: '' }, tagline: { ar: '', en: '' }, specialtyIds: [], items: [], price: null, showPrice: false, featured: false, published: false, pendingConfirmation: true })
  return (
    <>
      <PageHead title={l(A.packages)}
        sub={tx(`${list.filter((p) => p.published).length} من ${list.length} باكدجات ظاهرة. الباكدج اللي فيها أكتر من عيادة بتتحجز كزيارة واحدة بمواعيد ورا بعض. الباكدج بتختفي لو أي عيادة فيها مقفولة.`, `${list.filter((p) => p.published).length} of ${list.length} packages are live. A package with several clinics is booked as one visit with back-to-back times. A package is hidden if any of its clinics is switched off.`)}
        actions={<Btn variant="brand" onClick={() => setEdit(blank())}><Plus className="h-4 w-4" />{l(A.add)}</Btn>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => {
          const off = offSpecs(p)
          return (
            <Card key={p.id} className={`flex flex-col transition ${p.published && !off.length ? '' : 'opacity-60'}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${p.specialtyIds.length > 1 ? 'bg-brand/15 text-brand-deep' : 'bg-ink/5 text-ink/60'}`}>
                    <Layers className="h-3 w-3" />{p.specialtyIds.length > 1 ? tx(`${p.specialtyIds.length} عيادات`, `${p.specialtyIds.length} clinics`) : tx('عيادة واحدة', 'Single clinic')}
                  </span>
                  <h3 className="font-display mt-3 text-xl">{l(p.name) || tx('بدون اسم', 'Untitled')}</h3>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`text-xs font-medium ${p.published ? 'text-emerald-700' : 'text-ink/45'}`}>{p.published ? tx('مفعّل', 'On') : tx('مقفول', 'Off')}</span>
                  <Toggle on={p.published} onChange={(published) => upsert('packages', { ...p, published })} />
                </div>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-ink/55">{l(p.tagline)}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                {p.specialtyIds.map((id) => <span key={id} className={`rounded-full px-2.5 py-1 ${off.includes(id) ? 'bg-red-50 text-red-700 line-through' : 'bg-ink/5'}`}>{specName(id)}</span>)}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-ink/5 px-2.5 py-1">{p.items.length} {tx('بند', 'items')}</span>
                {p.price != null && <span className="rounded-full bg-ink/5 px-2.5 py-1" dir="ltr">{p.price} EGP {p.showPrice ? '· visible' : '· hidden'}</span>}
                {p.featured && <span className="flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-brand-deep"><Star className="h-3 w-3" />{tx('مميزة', 'Featured')}</span>}
                {p.pendingConfirmation && <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-700"><AlertTriangle className="h-3 w-3" />{l(A.pending)}</span>}
              </div>
              {off.length > 0 && p.published && <p className="mt-3 text-xs text-red-700">{tx('مش ظاهرة على الموقع لأن فيها عيادة مقفولة.', 'Not shown on the site: it includes a switched-off clinic.')}</p>}
              <div className="mt-auto pt-4"><Btn variant="ghost" onClick={() => setEdit(p)}>{l(A.edit)}</Btn></div>
            </Card>
          )
        })}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={l(A.packages)} wide>
        {edit && (
          <form onSubmit={(e) => { e.preventDefault(); if (!edit.specialtyIds.length) return alert(tx('اختار عيادة واحدة على الأقل', 'Pick at least one clinic')); upsert('packages', edit); setEdit(null) }} className="space-y-4">
            <Bi label={l(A.name)} v={edit.name} onChange={(name) => setEdit({ ...edit, name })} />
            <Bi label={tx('الجملة المختصرة', 'Tagline')} v={edit.tagline} onChange={(tagline) => setEdit({ ...edit, tagline })} />
            <Field label={tx('العيادات في الباكدج (واحدة أو أكتر)', 'Clinics in the package (one or more)')}>
              <div className="flex flex-wrap gap-2">
                {specs.map((s) => {
                  const on = edit.specialtyIds.includes(s.id)
                  return (
                    <button type="button" key={s.id} onClick={() => setEdit({ ...edit, specialtyIds: on ? edit.specialtyIds.filter((x) => x !== s.id) : [...edit.specialtyIds, s.id] })}
                      className={`rounded-full border px-3 py-1.5 text-sm transition ${on ? 'border-ink bg-ink text-ivory' : 'border-ink/15 hover:border-ink/40'} ${s.published ? '' : 'opacity-50'}`}>
                      {l(s.name)}{!s.published && ` (${tx('مقفول', 'off')})`}
                    </button>
                  )
                })}
              </div>
            </Field>
            <Field label={tx('اللي جوه الباكدج (سطر لكل بند: عربي | English)', 'What is included (one per line: Arabic | English)')}>
              <textarea className="input" rows={5} value={edit.items.map((x) => `${x.ar} | ${x.en}`).join('\n')}
                onChange={(e) => setEdit({ ...edit, items: e.target.value.split('\n').filter(Boolean).map((line) => { const [ar, en = ''] = line.split('|').map((x) => x.trim()); return { ar, en } }) })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={tx('السعر (جنيه)', 'Price (EGP)')}><input type="number" className="input" value={edit.price ?? ''} onChange={(e) => setEdit({ ...edit, price: e.target.value === '' ? null : +e.target.value })} /></Field>
              <Field label={tx('الترتيب', 'Order')}><input type="number" className="input" value={edit.order} onChange={(e) => setEdit({ ...edit, order: +e.target.value })} /></Field>
            </div>
            <div className="flex flex-wrap gap-6">
              <Toggle on={edit.published} onChange={(published) => setEdit({ ...edit, published })} label={l(A.published)} />
              <Toggle on={edit.featured} onChange={(featured) => setEdit({ ...edit, featured })} label={tx('مميزة', 'Featured')} />
              <Toggle on={edit.showPrice} onChange={(showPrice) => setEdit({ ...edit, showPrice })} label={tx('إظهار السعر على الموقع', 'Show price on site')} />
              <Toggle on={edit.pendingConfirmation} onChange={(pendingConfirmation) => setEdit({ ...edit, pendingConfirmation })} label={l(A.pending)} />
            </div>
            <div className="flex justify-between gap-2 pt-2">
              <div className="flex gap-2"><Btn type="submit">{l(A.save)}</Btn><Btn variant="ghost" onClick={() => setEdit(null)}>{l(A.cancel)}</Btn></div>
              <Btn variant="danger" onClick={() => { if (confirm('Delete?')) { remove('packages', edit.id); setEdit(null) } }}><Trash2 className="h-4 w-4" /></Btn>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}

function PasswordCard() {
  const { lang } = useI18n()
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [f, setF] = useState({ current: '', next: '', again: '' })
  const [busy, setBusy] = useState(false)
  const tx = (ar: string, en: string) => (lang === 'ar' ? ar : en)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const problem = passwordProblem(f.next, f.again, lang)
    if (problem) return setMsg({ ok: false, text: problem })
    setBusy(true)
    try {
      await api.changePassword(f.current, f.next)
      setF({ current: '', next: '', again: '' })
      setMsg({ ok: true, text: tx('اتغيرت. الأجهزة التانية هتحتاج تدخل بالكلمة الجديدة.', 'Changed. Other devices must sign in with the new password.') })
    } catch (err) {
      setMsg({ ok: false, text: loginError(err, lang) })
    } finally { setBusy(false) }
  }
  const input = (k: 'current' | 'next' | 'again', label: string, auto: string) => (
    <Field label={label}><input required type="password" autoComplete={auto} className="input" dir="ltr" value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setMsg(null) }} /></Field>
  )
  return (
    <Card className="mt-8">
      <h3 className="font-semibold">{tx('كلمة سر لوحة التحكم', 'Dashboard password')}</h3>
      <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-3">
        {input('current', tx('الحالية', 'Current'), 'current-password')}
        {input('next', tx('الجديدة', 'New'), 'new-password')}
        {input('again', tx('الجديدة مرة تانية', 'New again'), 'new-password')}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3"><Btn type="submit" disabled={busy}>{tx('غيّر كلمة السر', 'Change password')}</Btn>{msg && <span role="status" className={`text-sm ${msg.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{msg.text}</span>}</div>
      </form>
    </Card>
  )
}

export function SiteSettings() {
  const { settings, setSettings, resetContent } = useStore()
  const { l, lang } = useI18n()
  const [s, setS] = useState<Settings>(settings)
  const [saved, setSaved] = useState(false)
  const up = (p: Partial<Settings>) => { setS({ ...s, ...p }); setSaved(false) }
  return (
    <>
      <PageHead title={l(A.settings)} sub={lang === 'ar' ? 'البيانات الناقصة من المركز (العنوان، الرقم، المواعيد) تتكتب هنا. التعديل بيظهر على الجهاز ده بس لحد ما نضيفه للموقع.' : 'Details still pending from the center (address, number, hours) go here. Changes show on this device only until they are added to the site.'} />
      <form onSubmit={(e) => { e.preventDefault(); setSettings(s); setSaved(true) }} className="space-y-4">
        <Card className="space-y-4">
          <Bi label={lang === 'ar' ? 'اسم المركز' : 'Center name'} v={s.brandName} onChange={(brandName) => up({ brandName })} />
          <Bi label={lang === 'ar' ? 'العنوان' : 'Address'} v={s.address} onChange={(address) => up({ address })} />
          <Bi label={lang === 'ar' ? 'المواعيد' : 'Hours'} v={s.hours} onChange={(hours) => up({ hours })} />
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={lang === 'ar' ? 'التليفون' : 'Phone'}><input className="input" dir="ltr" value={s.phone} onChange={(e) => up({ phone: e.target.value })} /></Field>
            <Field label="WhatsApp"><input className="input" dir="ltr" value={s.whatsapp} onChange={(e) => up({ whatsapp: e.target.value })} placeholder="01xxxxxxxxx" /></Field>
            <Field label={lang === 'ar' ? 'لينك الخريطة' : 'Map link'}><input className="input" dir="ltr" value={s.mapUrl} onChange={(e) => up({ mapUrl: e.target.value })} /></Field>
            <Field label="Instagram"><input className="input" dir="ltr" value={s.instagram} onChange={(e) => up({ instagram: e.target.value })} /></Field>
            <Field label="Facebook"><input className="input" dir="ltr" value={s.facebook} onChange={(e) => up({ facebook: e.target.value })} /></Field>
            <Field label={lang === 'ar' ? 'تاريخ الافتتاح' : 'Opening date'}><input type="date" className="input" value={s.openingDate} onChange={(e) => up({ openingDate: e.target.value })} /></Field>
          </div>
        </Card>
        <Card className="space-y-4">
          <Toggle on={s.showAnnouncement} onChange={(showAnnouncement) => up({ showAnnouncement })} label={lang === 'ar' ? 'شريط الإعلان أعلى الموقع' : 'Announcement bar'} />
          <Bi label={lang === 'ar' ? 'نص الإعلان' : 'Announcement'} v={s.announcement} onChange={(announcement) => up({ announcement })} />
        </Card>
        <div className="flex items-center gap-3"><Btn type="submit">{l(A.save)}</Btn>{saved && <span className="text-sm text-emerald-700">✓</span>}</div>
      </form>
      <PasswordCard />
      <Card className="mt-4 border-amber-200 bg-amber-50/50">
        <h3 className="font-semibold">{lang === 'ar' ? 'محتوى الموقع' : 'Site content'}</h3>
        <p className="mt-1 text-sm text-ink/60">{lang === 'ar' ? 'تعديلات الأطباء والتخصصات والباكدجات والإعدادات بتظهر على الجهاز ده بس. الحجوزات والاستفسارات محفوظة في قاعدة بيانات العيادة.' : 'Changes to doctors, specialties, packages and settings show on this device only. Bookings and enquiries are saved in the clinic database.'}</p>
        <Btn variant="ghost" className="mt-4" onClick={() => confirm(lang === 'ar' ? 'ترجع محتوى الموقع الأصلي على الجهاز ده؟ الحجوزات مش هتتأثر.' : 'Restore the original site content on this device? Bookings are not affected.') && resetContent()}><RotateCcw className="h-4 w-4" />{lang === 'ar' ? 'رجّع المحتوى الأصلي' : 'Restore original content'}</Btn>
      </Card>
    </>
  )
}
