import type { Company } from '@/data/content'
import { asset } from '@/lib/asset'

/** The company's own icon on a tile; decorative, since the name is always beside it. */
export function CompanyLogo({ company: c }: { company: Company }) {
  return (
    <span className="logo-tile" style={c.logoTile ? { background: c.logoTile } : undefined}>
      <img src={asset(`logos/${c.id}.webp`)} alt="" width={144} height={144} decoding="async" />
    </span>
  )
}
