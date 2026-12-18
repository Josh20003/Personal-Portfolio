import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'
function uint(v) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(v)
  return b
}
function chunk(name, data) {
  const block = Buffer.concat([Buffer.from(name), data])
  return Buffer.concat([uint(data.length), block, uint(crc32(block))])
}

export function writeSheet(id, cellWidth, cellHeight, columns, rows, paint) {
  const width = cellWidth * columns,
    height = cellHeight * rows,
    stride = width * 4 + 1
  const buffer = Buffer.alloc(stride * height)
  for (let row = 0; row < rows; row++)
    for (let f = 0; f < columns; f++) {
      const pixels = paint(row, f)
      pixels.forEach((line, y) =>
        line.forEach((c, x) => {
          if (c)
            buffer.writeUInt32BE(
              parseInt(c + 'ff', 16),
              (row * cellHeight + y) * stride + 1 + (f * cellWidth + x) * 4,
            )
        }),
      )
    }
  const header = Buffer.concat([uint(width), uint(height), Buffer.from([8, 6, 0, 0, 0])])
  writeFileSync(
    'public/' + id + '.png',
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', header),
      chunk('IDAT', deflateSync(buffer)),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  )
}
