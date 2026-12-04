import { MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '@/data/store'
import { useI18n } from '@/i18n'

export default function WhatsAppFab() {
  const { settings } = useStore()
  const { t } = useI18n()
  const num = settings.whatsapp.replace(/\D/g, '')
  const cls = 'fixed bottom-5 left-5 z-40 hidden md:flex items-center gap-2 rounded-full border border-white/10 bg-ink py-3 ps-3 pe-5 text-sm font-semibold text-white shadow-[0_16px_40px_-16px_rgba(34,40,49,.6)] transition hover:-translate-y-0.5'
  const inner = (<><span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-ink"><MessageCircle className="h-4 w-4" /></span>{t('whatsapp')}</>)
  // Until the approved WhatsApp number is set in the dashboard, route to the booking form.
  return num
    ? <a href={`https://wa.me/${num.startsWith('20') ? num : '2' + num}`} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
    : <Link to="/book" className={cls}>{inner}</Link>
}
