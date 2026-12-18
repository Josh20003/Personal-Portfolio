import test from 'node:test'
import assert from 'node:assert/strict'
import { civic, civicLife } from '../src/world/civic.js'

for (const [house, layout] of Object.entries(civic)) {
  test(house + ' stations and residents stay on the walkable floor', () => {
    for (const station of layout.stations) {
      const path = layout.indoorPath(layout.entrance, station.point)
      assert.deepEqual(path.at(-1), station.point)
      assert.ok(path.every(layout.walkable))
      assert.equal(layout.nearbyStation(station.point), station)
    }
    const life = civicLife(house)
    for (let i = 0; i < 2000; i++) {
      life.update(0.025, layout.entrance)
      for (const visitor of life.all) assert.ok(layout.walkable(visitor.point), visitor.id)
    }
  })
}
