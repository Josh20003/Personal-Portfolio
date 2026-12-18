import { civic, people } from '../../world/civic'
import IndoorActors from './IndoorActors'
import CharacterSprite from './CharacterSprite'
import { RoomSigns } from './RoomSigns'
import { about, profile } from '../../data/profile'
import StationPanel from '../skill-house/StationPanel'
import MemoryShelf from './MemoryShelf'

export function CivicScene({ house }) {
  const contact = house === 'contact'
  return (
    <div className="academy-scene civic-room">
      <img
        className="academy-room"
        alt={
          contact
            ? 'Guild post office with a letter counter, pigeonholes and a message board'
            : 'Library with a golden book, reading desks and stained glass windows'
        }
        src={contact ? '/guild.webp' : '/library.webp'}
        draggable="false"
      />
      <div className="academy-decor" aria-hidden="true">
        <span className="academy-flame" style={{ left: 155, top: 294 }} />
        {[
          [540, 165],
          [1132, 168],
          [184, 339],
          [297, 669],
          [1375, 682],
        ].map(([left, top], i) => (
          <span
            key={i}
            className="lamp-light"
            style={{ left, top, animationDelay: -i * 0.43 + 's' }}
          />
        ))}
        <span className="desk-host" data-stop="reception" style={{ left: 501, top: 245 }}>
          <CharacterSprite id={contact ? 'local' : 'trader'} />
        </span>
        <span
          data-stop={contact ? 'mail' : 'biography'}
          style={{ left: 685, top: 280, width: 310, height: 145 }}
        />
        {contact && (
          <span data-stop="notice" style={{ left: 1280, top: 300, width: 270, height: 140 }} />
        )}
      </div>
      <RoomSigns stations={civic[house].stations} />
      <IndoorActors people={people} />
    </div>
  )
}
export function CivicPanel({ house, station, close, open }) {
  if (station.id === 'memories') return <MemoryShelf close={close} />
  const contact = house === 'contact'
  const reception = station.id === 'reception'
  return (
    <StationPanel station={station} close={close}>
      {station.visitor ? undefined : (
        <>
          <p>
            {contact
              ? reception
                ? 'Welcome to the Contact Guild. You can start a letter here or find Josh’s public profiles on the board.'
                : 'Send project inquiries to ' +
                  profile.email +
                  '. Include your goals, timing and a way to reach you.'
              : reception
                ? `Welcome to the library. Open the book to read ${about.name}’s developer profile.`
                : about.intro}
          </p>
          <button className="secondary" onClick={() => open(civic[house].stations[0])}>
            {contact ? 'Open contact desk' : 'Read profile'}
          </button>
        </>
      )}
    </StationPanel>
  )
}
