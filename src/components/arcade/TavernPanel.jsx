import { lazy, Suspense } from 'react'
import { machines } from '../../world/arcade'
import LoadBoundary from '../LoadBoundary'
import StationPanel from '../skill-house/StationPanel'

const TavernMenu = lazy(() => import('./TavernMenu'))
export default function TavernPanel({ station, close, open }) {
  if (station.id === 'bartender')
    return (
      <LoadBoundary name="The tavern menu" onClose={close}>
        <Suspense
          fallback={
            <StationPanel station={station} close={close}>
              Opening the menu…
            </StationPanel>
          }
        >
          <TavernMenu close={close} />
        </Suspense>
      </LoadBoundary>
    )
  return (
    <StationPanel station={station} close={close}>
      <p>Pick a game for the table.</p>
      {machines.map((game) => (
        <button key={game.id} className="training-level secondary" onClick={() => open(game)}>
          {game.name}
        </button>
      ))}
    </StationPanel>
  )
}
