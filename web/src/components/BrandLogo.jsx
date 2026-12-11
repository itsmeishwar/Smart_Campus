import logoEmblem from '../assets/logo.png'

/**
 * Brand lockup used in the sidebar, login screen and verification page.
 * The emblem is the institution's artwork cropped to a transparent PNG; the
 * name is typeset so it stays crisp and fits longer institution names.
 */
export default function BrandLogo({
  size = 'md',
  showText = true,
  name = 'PEAK IIT',
  subtitle = 'Ishan Institute of Technology',
  onDark = false,
}) {
  const emblem = size === 'lg' ? 'h-12' : size === 'sm' ? 'h-8' : 'h-9'
  const nameSize = size === 'lg' ? 'text-lg' : size === 'sm' ? 'text-[11px]' : 'text-[12px]'
  const nameColor = onDark ? 'text-[var(--sc-on-primary)]' : 'text-[var(--sc-text-strong)]'
  const subColor = onDark ? 'text-[var(--sc-on-primary)] opacity-60' : 'text-[var(--sc-text-faint)]'

  return (
    <div className="flex min-w-0 items-center gap-2">
      <img src={logoEmblem} alt="" className={`${emblem} w-auto shrink-0 object-contain`} aria-hidden="true" />
      {showText && (
        <span className="min-w-0 flex-1">
          {/* Two-line wrap instead of truncation so the full name is always readable. */}
          <span className={`block text-[10.5px] font-extrabold uppercase leading-[1.25] tracking-tight ${nameSize} ${nameColor}`}>{name}</span>
          <span className={`mt-0.5 block truncate text-[8.5px] font-semibold leading-tight ${subColor}`}>{subtitle}</span>
        </span>
      )}
    </div>
  )
}

/** Image-only mark for compact spots. */
export function BrandMark({ className = 'h-9 w-9' }) {
  return <img src={logoEmblem} alt="Institute logo" className={`${className} object-contain`} />
}
