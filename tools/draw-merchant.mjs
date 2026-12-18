import { merchantClips } from '../src/world/merchant.js'
import { products } from '../src/data/market.js'
import { writeSheet } from './sprite-sheet.mjs'

const ink = '180f20',
  gold = 'ffcf52',
  light = 'fff2c2',
  skin = 'c88554'
export function drawMerchant(paint) {
  writeSheet('nico', 40, 36, 8, merchantClips.length, (row, i) => {
    const action = merchantClips[row]
    const pixels = Array.from({ length: 36 }, () => Array(40).fill(null))
    const rect = (x, y, w, h, c) => {
      for (let r = y; r < y + h; r++) for (let q = x; q < x + w; q++) pixels[r][q] = c
    }
    const serve = action === 'bread' || action === 'produce'
    const wave = action === 'wave'
    const pay = action === 'pay'
    const count = action === 'count'
    const rest = action === 'rest'
    const tilt =
      action === 'look' ? [0, -1, -1, 0, 1, 1, 1, 0][i] : serve ? [0, -1, -1, -1, 0, 1, 1, 0][i] : 0
    const bend = serve || pay ? [0, 1, 2, 1, 0, 1, 2, 0][i] : Number(i >= 2 && i <= 4)
    const blink = rest || (i === 6 && !serve)
    const body = paint('trader', 0, Number(blink), null, { arms: true, bend })
    body.forEach((line, y) =>
      line.forEach((color, x) => {
        if (color) pixels[y][8 + x + (y < 16 + bend ? tilt : 0)] = color
      }),
    )
    // Sleeves bend around the elbow. Hands and merchandise share the same pivots.
    function arm(sign, x, y) {
      const shoulder = 20 + sign * 6
      const elbow = Math.round((x + shoulder) / 2) + sign
      for (const [color, size] of [
        [ink, 6],
        ['763875', 4],
      ]) {
        for (const [a, b, c, d] of [
          [shoulder, 17 + bend, elbow, 21 + bend],
          [elbow, 21 + bend, x, y],
        ]) {
          for (let j = 0; j <= 8; j++)
            rect(
              Math.round(a + ((c - a) * j) / 8) - size / 2,
              Math.round(b + ((d - b) * j) / 8) - size / 2,
              size,
              size,
              color,
            )
        }
      }
      rect(shoulder - 2, 15 + bend, 4, 2, 'cb78a2')
      rect(x - 2, y - 2, 5, 5, ink)
      rect(x - 1, y - 1, 3, 3, skin)
      rect(x - 1, y - 1, 3, 1, 'ffb773')
    }
    const coin = (x, y) => {
      rect(x - 2, y, 5, 4, '8b4022')
      rect(x - 2, y, 5, 3, gold)
      rect(x - 1, y, 2, 1, light)
    }
    if (serve) {
      const x = [12, 8, 7, 12, 21, 28, 32, 28][i]
      const y = [21, 21, 20, 16, 15, 17, 20, 21][i]
      arm(-1, Math.min(17, x), y)
      arm(1, Math.max(23, x), y + 1)
      if (action === 'bread') {
        rect(x - 5, y - 3, 11, 4, ink)
        rect(x - 4, y - 5, 9, 7, ink)
        rect(x - 4, y - 3, 9, 4, 'b8521b')
        rect(x - 3, y - 4, 7, 4, 'ffa835')
        for (const n of [-2, 1]) rect(x + n, y - 4, 2, 2, light)
      } else {
        rect(x - 3, y - 4, 7, 6, ink)
        rect(x - 2, y - 4, 5, 5, 'ef5234')
        rect(x - 2, y - 3, 2, 2, 'ffae56')
        rect(x - 1, y - 6, 2, 3, '67a935')
        rect(x, y - 6, 3, 2, 'b8e954')
      }
    } else if (pay || count) {
      const x = pay ? [32, 32, 31, 30, 28, 25, 23, 22][i] : [24, 26, 26, 24, 22, 20, 23, 25][i]
      const y = pay ? [22, 22, 21, 20, 18, 17, 18, 20][i] : 19 - (i % 3)
      arm(-1, 16, 21)
      arm(1, x, y)
      if (i < 7) coin(x, y - 4)
      for (let k = 0; k < (count ? Math.floor(i / 3) + 1 : Number(i === 7)); k++)
        coin(16, 18 - k * 2)
    } else {
      arm(-1, rest ? 17 : 12, 22 + bend)
      if (wave) arm(1, [29, 30, 33, 30, 33, 30, 33, 29][i], [20, 16, 11, 12, 10, 12, 11, 17][i])
      else arm(1, rest ? 22 : 28, 22 + bend)
    }
    return pixels
  })
  const palette = {
    k: '23132b',
    d: '73352a',
    b: 'b8531d',
    o: 'f0811e',
    y: 'ffc649',
    w: 'fff7cc',
    r: 'e5393e',
    p: 'ff8880',
    m: 'a6173d',
    g: '5ca331',
    l: 'ace852',
    h: '246041',
    c: '66e4f7',
    a: '2d96da',
    n: '36449a',
    v: '9655df',
    f: 'dfa4ff',
    s: '88a6cb',
  }
  const bottle = [
    '.....kkkk.....',
    '.....kybk.....',
    '....kwwssk....',
    '.....kwsk.....',
    '....kwwssk....',
    '...kw....sk...',
    '..kwRRRRRRsk..',
    '..kwWRRRRDsk..',
    '..kWRRRRDDsk..',
    '..ksRRDDDnsk..',
    '...ksnnnssk...',
    '....kkkkkk....',
  ]
  const art = {
    bread: [
      '........kkkk..',
      '......kkyyyyk.',
      '.....kyywyyook',
      '....kyyoyyyoobk',
      '...kyywboyyoobk',
      '..kyyywobyyoobk',
      '..koyyyoyyoobk',
      '.kywbyyyyoobk',
      'kyyywoyyoobk',
      'kyyyyooyobk',
      'kooyyyoobk.',
      'kbooooobk..',
      '.kbbbbkk...',
      '..kkkk.....',
    ],
    apple: [
      '........kk..',
      '....kk.kllk.',
      '....kdklggk.',
      '.....hdhhk..',
      '..kkkmkmkkk.',
      '.kprrrmrrrpk',
      'kprwwrrrrrrmk',
      'krpwrrrrrrrmk',
      'krrrrrrrrrmmk',
      'kmrrrrrrrmmmk',
      '.kmmrrrmmmmk.',
      '.kmmmmmmmmmk.',
      '..kmmmkmmmk..',
      '...kkk.kkk...',
    ],
    carrot: [
      '.........kgk..',
      '......klkkllk.',
      '......kglklgkk',
      '.......kgghglk',
      '......kkhhghhk',
      '.....kyyookkk.',
      '....kywyyoobk.',
      '...kyyoyyobk..',
      '...kyybyobk...',
      '..koyyybbk....',
      '..kyyobkk.....',
      '.kyobkk.......',
      '.kbkk.........',
      '..k...........',
    ],
    fish: [
      '.......kk.....',
      '......kackkk..',
      '....kkaccwwwk.',
      '...kacccwwkwk.',
      '..kaccwcwwwwk.',
      '..knaacccwsk..',
      '..knnnaassk...',
      '...knnaakk....',
      'kk.kaank......',
      'kcknank.......',
      'kacaak........',
      'knnaack.......',
      '.kkkkkk.......',
    ],
    mushroom: [
      '....kkkkk....',
      '..kkrrwwwkk..',
      '.krwprrwwrrk.',
      '.kwwrrrrrrrk.',
      'krprrrrrwwrmk',
      'krrrwwrrwwrmk',
      'kmrrwwrrrrmmk',
      'kmmmmmmmmmmmk',
      '.kddwwwwwddk.',
      '..kkwyywwkk..',
      '...kwyywwk...',
      '...kwyywwk...',
      '....kkkkk....',
    ],
    berry: [
      '...kk....kk..',
      '..kllkk.kggk.',
      '..kggglklghk.',
      '...khgghhhk..',
      '..kkkkhkkk...',
      '.kfvvkkffvk..',
      'kvfvvnkvvvnk.',
      'kvvvvnkvvvnk.',
      '.knnkkknnnk..',
      '..kkffvkkk...',
      '...kfvvnk....',
      '...kvvnnk....',
      '....kkkk.....',
    ],
    meat: [
      '........kkk..',
      '.......kwwwk.',
      '....kkkkywwk.',
      '...kprrkwwk..',
      '..krpprrmk...',
      '.krwrrrmmk...',
      'kprprmmmbk...',
      'krrrmmbbbk...',
      'krmmmbbbk....',
      'kmmmbbdk.....',
      '.kbbbkk......',
      '..kkk........',
    ],
    soup: [
      '...w...w..w...',
      '....w.w..w....',
      '...w...w..w...',
      '..kkkkkkkkkk..',
      '.kyyyoggyryyk.',
      'kygoryyorrgyyk',
      'kwwwwwwwwwwwwk',
      'ksccccccccccsk',
      '.kanannannank.',
      '.kaaccccccaak.',
      '..knaaaaannk..',
      '...knnnnnnk...',
      '....kkkkkk....',
    ],
    heal: bottle.map((line) => line.replaceAll('R', 'r').replaceAll('D', 'm').replaceAll('W', 'p')),
    focus: bottle.map((line) =>
      line.replaceAll('R', 'a').replaceAll('D', 'n').replaceAll('W', 'c'),
    ),
    coin: [
      '...kkkkk...',
      '..kywwwyk..',
      '.kyyoooyyk.',
      'kyyoyyyoybk',
      'kwooywyoybk',
      'kwooywyoybk',
      'kyooywyoybk',
      'kyyoyyyoybk',
      '.kyyoooybk.',
      '..kyyyybk..',
      '...kkkkk...',
    ],
  }
  writeSheet('provisions', 16, 16, products.length + 1, 1, (_, i) => {
    const lines = art[products[i]?.id ?? 'coin']
    const pixels = Array.from({ length: 16 }, () => Array(16).fill(null))
    const left = Math.floor((16 - Math.max(...lines.map((s) => s.length))) / 2)
    lines.forEach((s, y) =>
      [...s].forEach(
        (c, x) => (pixels[y + Math.floor((16 - lines.length) / 2)][x + left] = palette[c]),
      ),
    )
    return pixels
  })
}
