export default function CharacterSprite({ id }) {
  return (
    <span
      className="sprite"
      aria-hidden="true"
      style={{ backgroundImage: 'url(/' + id + '.png)' }}
    />
  )
}
