export function StatusPill({ paused }) {
  return (
    <span className="status-pill" data-paused={paused || undefined} role="status">
      <span className="status-pill__dot" aria-hidden="true" />
      {paused ? 'En pausa' : 'Simulando'}
    </span>
  )
}
