import { Rise } from '@/components/motion/Rise'
import { Settle } from '@/components/motion/Settle'

/** Every section opens the same way, on the centre axis: eyebrow, H2 rising from masks, one-line lead. */
export function SectionHead({ id, eyebrow, title, lead }: { id: string; eyebrow: string; title: string; lead?: string }) {
  return (
    <header className="mx-auto flex max-w-[58rem] flex-col items-center text-center">
      <Settle as="p" className="eyebrow" amount={0.6}>
        {eyebrow}
      </Settle>
      <Rise as="h2" id={id} text={title} className="h-section mt-2.5" />
      {lead && (
        <Settle as="p" delay={0.12} className="lead mt-3 text-balance text-ink-soft">
          {lead}
        </Settle>
      )}
    </header>
  )
}
