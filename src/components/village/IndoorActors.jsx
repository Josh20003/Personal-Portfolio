import CharacterSprite from './CharacterSprite'
import { dogs } from '../../data/dogs'

export default function IndoorActors({ people }) {
  return (
    <>
      {[...people, ...dogs].map((a) => (
        <button
          key={a.id}
          tabIndex={-1}
          data-stop={a.id}
          className={'actor resident ' + (a.breed ? 'dog ' + a.id : 'villager')}
          aria-label={a.breed ? 'Pet ' + a.name : a.name}
          aria-haspopup="dialog"
        >
          <CharacterSprite id={a.id} />
          {!a.breed && <span className="seat-pose" />}
        </button>
      ))}
      <span className="waymark" hidden />
      <div className="actor student-player">
        <CharacterSprite id="josh" />
      </div>
    </>
  )
}
