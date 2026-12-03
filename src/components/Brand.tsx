export function MLogo({ small = false }: { small?: boolean }) {
  return (
    <span className={`m-logo ${small ? 'small' : ''}`} aria-label="BMW M">
      <i />
      <i />
      <i />
      <b>M</b>
    </span>
  )
}

export function Roundel() {
  return (
    <span className="roundel" aria-label="BMW">
      <span className="roundel-text">B M W</span>
      <span className="roundel-center" />
    </span>
  )
}
