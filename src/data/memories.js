import { dogs } from './dogs.js'

// The outer array orders the spreads. One, two or three prints fit on a spread.
// A print may also include a date or description. A missing file leaves a blank page.
function album(id, description, pages) {
  const { name, breed } = dogs.find((d) => d.id === id)
  return {
    id,
    name,
    breed,
    title: name + '’s Memories',
    description,
    pages: pages.map(({ layout, photos = [], dedication }) => ({
      dedication,
      layout: layout ?? (photos.length === 3 ? 'collage' : photos.length === 2 ? 'pair' : 'single'),
      photos: photos.map(({ file, ...photo }) => ({
        ...photo,
        src: file && '/memories/' + id + '/' + file + '.jpg',
      })),
    })),
  }
}

export const albums = [
  album('georgy', 'A collection of memories from our loyal, energetic, and loving companion.', [
    {
      photos: [
        {
          file: '01',
          caption: 'Ears at attention',
          alt: 'Georgy sitting upright with both ears perked and an orange leash',
        },
        {
          file: '02',
          caption: 'My favorite passenger',
          alt: 'Georgy looking back over his shoulder from the front seat of a car',
        },
      ],
    },
    {
      photos: [
        {
          file: '03',
          caption: 'Keeping watch',
          alt: 'Georgy sitting in profile beneath the metal roof',
        },
        { file: '04', caption: 'Belly rubs', alt: 'Georgy rolling onto his back for a belly rub' },
        { file: '05', caption: 'One more, please', alt: 'Georgy lifting a paw during a belly rub' },
      ],
    },
    {
      layout: 'polaroid',
      photos: [
        {
          file: '06',
          caption: 'Hello there!',
          alt: 'A close look at Georgy smiling through the bars',
        },
        {
          file: '07',
          caption: 'A little closer…',
          alt: 'Georgy pressing his nose right up to the camera',
        },
      ],
    },
    {
      photos: [
        {
          file: '08',
          caption: 'Chin down, eyes open',
          alt: 'Georgy resting his chin on the ledge',
        },
        {
          file: '09',
          caption: 'Paws up',
          alt: 'Georgy leaning on the rail with one paw hanging over it',
        },
      ],
    },
    {
      layout: 'polaroid',
      photos: [
        {
          file: '10',
          caption: 'Nose to nose',
          alt: 'Georgy’s nose in focus with his tongue peeking out',
        },
        {
          file: '11',
          caption: 'That same big grin',
          alt: 'A darker close-up of Georgy with his tongue out',
        },
      ],
    },
  ]),
  album(
    'alex',
    'A collection of memories from our sleepy little troublemaker who loves eating and chasing people.',
    [
      {
        photos: [
          {
            file: '01',
            caption: 'That little head tilt',
            alt: 'Alex tilting his head and looking up at the camera',
          },
          {
            file: '02',
            caption: 'Fluff from head to tail',
            alt: 'Alex stretching forward with his fluffy tail curled up',
          },
        ],
      },
      {
        photos: [
          {
            file: '03',
            caption: 'Kitchen company',
            alt: 'Alex resting with his front paws stretched out in the kitchen',
          },
          {
            file: '04',
            caption: 'A seat in the sun',
            alt: 'Alex sitting on a mat beneath the bright kitchen window',
          },
        ],
      },
      {
        layout: 'polaroid',
        photos: [
          {
            file: '05',
            caption: 'Eyes getting heavy',
            alt: 'Alex with his eyes almost closed against the floor',
          },
          {
            file: '06',
            caption: 'Professional nap expert',
            alt: 'Alex sleeping on a striped mat with his head on the cool tiles',
          },
        ],
      },
      {
        photos: [
          {
            file: '07',
            caption: 'The cool side of the floor',
            alt: 'Alex curled on the tiles beside his mat',
          },
          {
            file: '08',
            caption: 'All stretched out',
            alt: 'Alex lying on his side with one paw outstretched',
          },
        ],
      },
      {
        photos: [
          {
            file: '09',
            caption: 'A bite for me?',
            alt: 'Alex watching someone holding a bowl and a spoon',
          },
          {
            file: '10',
            caption: 'Snack secured',
            alt: 'A shaggy Alex holding a snack between his paws',
          },
        ],
      },
      {
        photos: [
          { file: '11', caption: 'The little prince', alt: 'Alex wearing a jewelled silver crown' },
          {
            file: '12',
            caption: 'Tongue out!',
            alt: 'Alex sitting beside a sofa with the tip of his tongue showing',
          },
        ],
      },
      {
        photos: [
          {
            file: '13',
            caption: 'A perfect sploot',
            alt: 'Alex lying flat on his belly with his paws spread wide',
          },
          { file: '14', caption: 'A chin to hold', alt: 'Alex resting his face against a hand' },
        ],
      },
      {
        layout: 'polaroid',
        photos: [
          {
            file: '15',
            caption: 'Looking right at you',
            alt: 'Alex looking up with his dark eyes and white forehead',
          },
          {
            file: '16',
            caption: 'A soft little blur',
            alt: 'A blurry close-up of Alex leaning into a hand',
          },
        ],
      },
      {
        photos: [
          {
            file: '17',
            caption: 'Paws on the grass',
            alt: 'Alex standing on the grass wearing a blue leash',
          },
          {
            file: '18',
            caption: 'Taking in the view',
            alt: 'Alex sitting in the grass beside a picnic blanket',
          },
        ],
      },
      {
        photos: [
          {
            file: '19',
            caption: 'A very fluffy fringe',
            alt: 'Alex resting his paws together with long fur over his eyes',
          },
          {
            file: '20',
            caption: 'A smile in profile',
            alt: 'Alex looking to the side with his tongue out',
          },
        ],
      },
      { dedication: { title: 'RIP Alex', years: '2010 - 2026', message: 'I love you, lexing!' } },
    ],
  ),
]
