import { dogs } from '../../data/dogs'
import { points } from '../../utils/route'
import CharacterSprite from './CharacterSprite'
import './Dogs.css'

export default function Dogs() {
  return dogs.map(({ id, name, food, breed }) => (
    <div key={id} className="companion">
      <span
        className={'bowl ' + id}
        aria-hidden="true"
        style={{ left: points[food].x + 11, top: points[food].y - 9 }}
      />
      <button
        className={'actor dog ' + id}
        id={'dog-' + id}
        aria-label={'Meet ' + name + ', ' + breed}
        aria-haspopup="dialog"
      >
        <CharacterSprite id={id} />
        <span className="greeting">Meet {name}</span>
      </button>
    </div>
  ))
}
