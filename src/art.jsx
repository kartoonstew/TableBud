import React from 'react'

// Each character is one square in a sprite. Group runs to keep the SVG small.
const palette = {
  k: '#193e29',
  d: '#21613a',
  g: '#368645',
  l: '#61ae47',
  y: '#9bd653',
  h: '#cbef73',
  x: '#69432c',
  s: '#94502f',
  t: '#c46338',
  o: '#ed814b',
  a: '#ffad69',
  w: '#ffda9c',
  b: '#2f4c62',
  i: '#5778a0',
  u: '#7fa8d4',
  v: '#b3d8ef',
  e: '#e5fbfa',
  z: '#955421',
  n: '#d08a30',
  j: '#f5b640',
  f: '#ffdb63',
  m: '#fff19b',
  p: '#aa384b',
  r: '#f36977',
  c: '#ffb3aa',
  W: '#fffef5',
  O: '#a19862',
  G: '#dadbbc',
}
function Sprite({ map, x = 0, y = 0, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      {map.map((row, j) =>
        Array.from(row.matchAll(/(.)\1*/g), ({ 0: run, index }) =>
          run[0] === '.' ? null : (
            <rect
              key={index}
              x={index}
              y={j}
              width={run.length}
              height="1"
              fill={palette[run[0]]}
            />
          ),
        ),
      )}
    </g>
  )
}
const pots = [
  '...xxxxxxxxxxxxxxxx...',
  '.xxssssssssssssssssxx.',
  'xssxxxxxxxxxxxxxxxxssx',
  'xaaaaaaaaaaaaaaaaaaaax',
  'xaaoooooooooooooooottx',
  'xaaoooooooooooooooottx',
  '.xxxxxxxxxxxxxxxxxxxx.',
  '..xsttttttttttttttsx..',
  '..xtaooooooooooootsx..',
  '..xtaooooooooooootsx..',
  '...xaoooooooooootsx...',
  '...xtoooooooooootsx...',
  '...xtoooooooooootsx...',
  '....xtoooooooootsx....',
  '....xstttttttttssx....',
  '.....xxxxxxxxxxxx.....',
]
function Pot({ type }) {
  const tint =
    type === 'Daisy' ? 'biiuveh' : type === 'Cactus' ? 'xznjfmh' : 'xstoawh'
  const lines = pots.map((r, i) =>
    i < 3 ? r : r.replace(/[xstoaw]/g, (c) => tint['xstoaw'.indexOf(c)]),
  )
  if (type === 'Cactus') {
    lines[9] = '..xnmWWWWWWWWWWWWnzx..'
    lines[10] = '...xfjjjjjjjjjjjnzx...'
    lines[11] = '...xnWWWWWWWWWWWnzx...'
  }
  return <Sprite x={11} y={29} map={lines} />
}
const leaf = [
  '....kkkk..kkk..',
  '..kklyyykkglgk.',
  '.klyyylllgkgdgk',
  '.kyylllllggdddk',
  'kyyllllddggdddk',
  'kylllddgghgddk.',
  'kylldggyhggdkk.',
  '.kgdggyhgdddgdk',
  'kgdggyhgddddddk',
  'klggyhgdddkkdk.',
  'klgyhgddkkgdk..',
  'kgyhggdddgdk...',
  'klyggddddkk....',
  'kggdddkkk......',
  '.kkkkk.........',
]
const small = [
  '...kkkkk...',
  '..klyllgkk.',
  '.klyllgggdk',
  'kyllgggddkk',
  'kllggydddk.',
  'klggyddddk.',
  'kggydddkk..',
  'kgyddkk....',
  'kgdkk......',
  'kk.........',
]
function Monstera() {
  return (
    <>
      <path
        stroke="#275532"
        strokeWidth="2"
        fill="none"
        d="M21 32V17H19V8M23 32V21H25V15H32V10M21 30V24H16V20H10M24 31V27H29V22H33"
      />
      <Sprite x={7} y={2} map={leaf} />
      <Sprite x={37} y={6} map={leaf} flip />
      <Sprite x={2} y={14} map={leaf} />
      <Sprite x={42} y={19} map={leaf} flip />
      <Sprite x={14} y={18} map={leaf} />
    </>
  )
}
const flower = [
  '...OOO...',
  '..OWWWO..',
  '.OOWWWOO.',
  'OWWjfnWWO',
  'OWWffjWWO',
  '.OGnjjGO.',
  '.OWWGWWO.',
  '.OWWOWWO.',
  '..OO.OO..',
]
function Daisy() {
  return (
    <>
      <path
        stroke="#316434"
        strokeWidth="2"
        fill="none"
        d="M22 32V9M20 32V23H16V17H10V13M24 32V23H29V16H34V13"
      />
      <Sprite
        x={5}
        y={20}
        flip={false}
        map={[
          'kkkkk....',
          'kyyllkk..',
          '.klyllgk.',
          '.kglylgdk',
          '..kgglgdk',
          '...kkggdk',
          '.....kkdk',
          '.......kk',
        ]}
      />
      <Sprite x={13} y={15} map={small} flip />
      <Sprite x={26} y={19} map={small} />
      <Sprite x={14} y={21} map={small} />
      <Sprite x={30} y={21} map={small} flip />
      <Sprite x={17} y={2} map={flower} />
      <Sprite x={6} y={10} map={flower} />
      <Sprite x={29} y={9} map={flower} />
      <Sprite x={18} y={14} map={flower} />
    </>
  )
}
function Cactus() {
  return (
    <>
      <Sprite
        x={6}
        y={6}
        map={[
          '.............kkkkkk.............',
          '...........kklyylggkk...........',
          '..........klyylglgggdk..........',
          '..........klyylglgkgdk..........',
          '.........klykylglgggddk.........',
          '.........klyylggllggddk.........',
          '.........klyylgkllggddk...kkkk..',
          '.........klyylggllggddk..klylgk.',
          '..kkkk...klyklggllgkddk.klyylgdk',
          '.klylgk..klyylggllggddk.klyklgdk',
          'klyylgdk.klyylggllggddk.klglggdk',
          'klyklgdk.klyylgkllggddkkllglgddk',
          'klyylgdk.klyylggllggddglgggdddk.',
          'klglggdk.klyklggllgkddgggddddk..',
          'klglgggkkglyylggllggdddddkkkk...',
          '.klggggggglyylggllggddkkk.......',
          '.kdggddggglyylgkllggddk.........',
          '..kkddddddlyylggllgkddk.........',
          '....kkkkkklyklggllggddk.........',
          '.........klyylggllggddk.........',
          '.........klyylgkllggddk.........',
          '.........klyylggllggddk.........',
          '.........klyklggllggddk.........',
          '.........klyylggllgkddk.........',
          '.........klyylggllggddk.........',
          '.........kkggggggggddkk.........',
        ]}
      />
      <Sprite
        x={19}
        y={1}
        map={[
          '...ppp...',
          '.p.pcrpp.',
          'prppcrrcp',
          'pcrrjrrrp',
          '.prjffrp.',
          '..pprpp..',
          '....p....',
        ]}
      />
    </>
  )
}
function Fern() {
  return (
    <>
      <path
        stroke="#396039"
        strokeWidth="2"
        d="M22 32V11M19 32L9 18M25 32L35 18"
      />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Sprite x={21 - i * 3} y={7 + i * 7} flip map={small} />
          <Sprite x={22 + i * 3} y={7 + i * 7} map={small} />
        </g>
      ))}
      <Sprite x={15} y={20} map={leaf} />
    </>
  )
}
export function Plant({ name, className = '' }) {
  return (
    <svg
      viewBox="0 0 44 48"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="#426138"
        opacity=".13"
        d="M9 44H35V45H38V47H33V48H11V47H6V45H9Z"
      />
      <Pot type={name} />
      {name === 'Monstera' ? (
        <Monstera />
      ) : name === 'Cactus' ? (
        <Cactus />
      ) : name === 'Daisy' ? (
        <Daisy />
      ) : (
        <Fern />
      )}
    </svg>
  )
}
export function Bud({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 25"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <Sprite
        map={[
          '...............kkkkkkkk.',
          '.............kklyyyyylk.',
          '............klyylllllgk.',
          '.kkkkkk....klyllggllgk..',
          '.klyyllkk..klgggllggdk..',
          '.klyylllgkkkgllggdddk...',
          '..klyllgggkggggddkkk....',
          '...kggglggkgkkkkk.......',
          '....kkddddkgk...........',
          '......kkkkkgk...........',
          '..........kgk...........',
          '...kkkkkkkkkkkkkkkkkk...',
          '..kaaaaaaaaaaaaaaaaaak..',
          '..kaooooooooooooooootk..',
          '..kkkkkkkkkkkkkkkkkkkk..',
          '...ktooooooooooooootk...',
          '...kaooookoooookoootk...',
          '...kaooookoooookoootk...',
          '....kooaaookkooaootk....',
          '....koooooooooooootk....',
          '....ktooooooooooottk....',
          '.....kttttttttttttk.....',
          '......kkkkkkkkkkkk......',
        ]}
      />
    </svg>
  )
}

export function Hills() {
  const trees = [
    [4, 33],
    [13, 37],
    [34, 41],
    [94, 37],
    [101, 35],
    [110, 29],
    [118, 34],
  ]
  const blooms = [
    [6, 51],
    [14, 57],
    [21, 49],
    [27, 54],
    [37, 58],
    [46, 54],
    [69, 52],
    [78, 58],
    [91, 47],
    [94, 56],
    [103, 52],
    [115, 48],
  ]
  return (
    <svg
      viewBox="0 0 120 61"
      className="hills"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="#e1ece3"
        d="M6 17h4v-3h5v-3h10v3h4v3h6v2H6zM72 10h5V8h4V5h8v3h5v2h5v2H72zM45 25h4v-3h6v3h5v2H45z"
      />
      <path
        fill="#d3e7cf"
        d="M0 29h10v2h8v2h8v2h7v2h6v2h9v-2h9v-2h9v-2h7v-2h10v-2h15v2h12v3h10v27H0Z"
      />
      <path
        fill="#abcea5"
        d="M0 33h9v2h12v2h9v2h9v2h9v2h16v-2h9v-2h11v-2h8v-2h13v-2h15v28H0Z"
      />
      <path fill="#85b786" d="M0 38h9v2h12v2h8v2h11v2h18v2h62v13H0Z" />
      <path
        fill="#649f72"
        d="M0 56h26v-2h19v-2h12v-2h10v-2h8v-2h8v-2h8v-2h12v-2h17v21H0Z"
      />
      {trees.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            fill="#477f59"
            d="M-1 10h2v6h-2zM-2 -6h4v3h2v4h2v8H4v2h-8V9h-2V1h2v-4h2z"
          />
          <path fill="#7fb172" d="M-2 -8h4v3h2v4h-3v5h-3v3h-4V0h2v-5h2z" />
        </g>
      ))}
      <path
        fill="#437851"
        d="M0 45h11v3h7v3h5v3h10v3h10v2h21v-3h12v-2h6v-4h7v2h5v-4h8v-3h9v-3h9v19H0Z"
      />
      {blooms.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#b2d869" d="M0 0h1v6H0V5h-2V3h2v1h1V2h2v2H0z" />
          <path
            fill={i % 3 === 0 ? '#ffe181' : i % 3 === 1 ? '#fffaf2' : '#ffb094'}
            d="M-1 -2h3v1h1v2h-5v-2h1z"
          />
          <path fill="#d68c35" d="M0 -1h1v2H0z" />
        </g>
      ))}
    </svg>
  )
}
