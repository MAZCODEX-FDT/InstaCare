import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

/** Word rotator (pattern from 21st.dev "Text Rotate"). Animates whole words so Arabic letters stay joined. */
export default function TextRotate({ words, interval = 2400, className = '' }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (words.length < 2) return
    const id = setInterval(() => setI((x) => (x + 1) % words.length), interval)
    return () => clearInterval(id)
  }, [words.length, interval])
  return (
    <span className={`relative inline-flex overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[i] + i}
          initial={{ y: '100%', opacity: 0, filter: 'blur(8px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-100%', opacity: 0, filter: 'blur(8px)' }}
          transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          className="inline-block whitespace-nowrap"
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
