// Drawings of the real signs, so what he learns here looks like what he sees outside.
// Shown only AFTER he answers: with a picture on screen first, he reads the picture instead.
import type { ReactNode } from 'react'

const F = 'Arial, Helvetica, sans-serif'
const T = ({ x = 150, y, s, c = '#fff', children }: { x?: number; y: number; s: number; c?: string; children: string }) => (
  <text x={x} y={y} fontSize={s} fill={c} fontFamily={F} fontWeight={700} textAnchor="middle">{children}</text>
)

const Man = ({ x, c = '#fff' }: { x: number; c?: string }) => (
  <g transform={`translate(${x} 0)`} fill={c}>
    <circle cx="0" cy="38" r="15" />
    <path d="M-24 62q0-6 6-6h36q6 0 6 6v50h-11V74h-3v86H2v-50h-4v50h-12V74h-3v38h-11z" />
  </g>
)
const Woman = ({ x, c = '#fff' }: { x: number; c?: string }) => (
  <g transform={`translate(${x} 0)`} fill={c}>
    <circle cx="0" cy="38" r="15" />
    <path d="M-13 56h26q5 0 7 6l15 46-10 4-12-34 17 48H16v34H4v-34h-8v34h-12v-34h-14l17-48-12 34-10-4 15-46q2-6 7-6z" />
  </g>
)
const Plate = ({ bg, children, edge = '#fff' }: { bg: string; children: ReactNode; edge?: string }) => (
  <>
    <rect x="45" y="5" width="210" height="210" rx="16" fill={bg} />
    <rect x="53" y="13" width="194" height="194" rx="10" fill="none" stroke={edge} strokeWidth="4" />
    {children}
  </>
)
const ShopSign = ({ word, bg }: { word: string; bg: string }) => (
  <>
    <path d="M75 75L150 18l75 57" fill="none" stroke="#6b5b4b" strokeWidth="5" />
    <circle cx="150" cy="18" r="8" fill="#6b5b4b" />
    <rect x="25" y="72" width="250" height="115" rx="14" fill={bg} />
    <rect x="34" y="81" width="232" height="97" rx="8" fill="none" stroke="#fff" strokeWidth="4" />
    <T y={146} s={word.length > 4 ? 48 : 60}>{word}</T>
  </>
)
const Door = ({ word }: { word: string }) => (
  <>
    <rect x="60" y="2" width="180" height="216" fill="#5b4636" />
    <rect x="72" y="14" width="156" height="204" fill="#b9dcec" />
    <path d="M86 90l58-62M96 116l40-44" stroke="#e8f6fc" strokeWidth="9" />
    {word === 'PUSH'
      ? <rect x="72" y="150" width="156" height="14" rx="4" fill="#8d99a3" />
      : <path d="M212 112v72" stroke="#7a868f" strokeWidth="13" strokeLinecap="round" />}
    <rect x="86" y="88" width="106" height="46" rx="5" fill="#1d2b36" />
    <T x={139} y={122} s={32}>{word}</T>
  </>
)
const Tap = ({ word, c }: { word: string; c: string }) => (
  <>
    <path d="M70 92h88q44 0 44 44v14h-34v-10q0-14-14-14H70z" fill="#9aa7b1" />
    <rect x="100" y="54" width="26" height="42" fill="#84919b" />
    <rect x="66" y="26" width="94" height="36" rx="18" fill={c} />
    <T x={113} y={53} s={25}>{word}</T>
    <path d="M185 160q-16 24 0 34 16-10 0-34z" fill={word === 'HOT' ? '#e8590c' : '#339af0'} />
    {word === 'HOT'
      ? <path d="M222 150q-12-14 0-28t0-28M244 150q-12-14 0-28t0-28" fill="none" stroke="#e8590c" strokeWidth="6" strokeLinecap="round" />
      : <path d="M238 84v52M215 97l46 26M261 97l-46 26" stroke="#339af0" strokeWidth="6" strokeLinecap="round" />}
  </>
)
const Lift = ({ word }: { word: string }) => (
  <>
    <rect x="85" y="5" width="130" height="210" rx="14" fill="#a7b1b9" />
    <circle cx="150" cy="80" r="46" fill="#fff6d6" stroke="#f2b705" strokeWidth="8" />
    <path d={word === 'UP' ? 'M150 50l28 44h-56z' : 'M150 110l28-44h-56z'} fill="#d9480f" />
    <T y={184} s={36} c="#1d2b36">{word}</T>
  </>
)
const Way = ({ word, c }: { word: string; c: string }) => (
  <>
    <rect x="15" y="40" width="270" height="140" rx="16" fill={c} />
    <T x={87} y={131} s={56}>{word}</T>
    <path d={word === 'IN' ? 'M270 102h-52V80l-50 30 50 30v-22h52z' : 'M168 102h52V80l50 30-50 30v-22h-52z'} fill="#fff" />
  </>
)

const ART: Record<string, ReactNode> = {
  STOP: (
    <>
      <path d="M106 4h88l62 62v88l-62 62h-88l-62-62V66z" fill="#fff" stroke="#c9ced3" />
      <path d="M109 12h82l57 57v82l-57 57h-82l-57-57V69z" fill="#c1121f" />
      <T y={133} s={66}>STOP</T>
    </>
  ),
  EXIT: (
    <>
      <path d="M90 5v40M210 5v40" stroke="#8d99a3" strokeWidth="6" />
      <rect x="15" y="45" width="270" height="130" rx="10" fill="#fff" stroke="#c9ced3" strokeWidth="4" />
      <T y={146} s={100} c="#c1121f">EXIT</T>
    </>
  ),
  MEN: <Plate bg="#1c4e9c"><Man x={150} /><T y={195} s={32}>MEN</T></Plate>,
  WOMEN: <Plate bg="#1c4e9c"><Woman x={150} /><T y={195} s={32}>WOMEN</T></Plate>,
  RESTROOM: (
    <Plate bg="#1c4e9c">
      <Man x={102} /><Woman x={198} /><path d="M150 26v132" stroke="#fff" strokeWidth="4" />
      <T y={194} s={29}>RESTROOM</T>
    </Plate>
  ),
  PUSH: <Door word="PUSH" />,
  PULL: <Door word="PULL" />,
  OPEN: <ShopSign word="OPEN" bg="#2b8a3e" />,
  CLOSED: <ShopSign word="CLOSED" bg="#c1121f" />,
  HOT: <Tap word="HOT" c="#c1121f" />,
  COLD: <Tap word="COLD" c="#1c6fc4" />,
  WALK: (
    <>
      <rect x="70" y="4" width="160" height="212" rx="18" fill="#1d2b36" />
      <rect x="84" y="18" width="132" height="184" rx="8" fill="#0b1217" />
      <circle cx="154" cy="42" r="13" fill="#fff" />
      <path d="M150 62l-8 42 22 22 6 32M142 104l-10 26-20 26M148 66l-24 20-2 22M152 66l16 22 20 8" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <T y={193} s={27}>WALK</T>
    </>
  ),
  DANGER: (
    <>
      <rect x="25" y="8" width="250" height="204" rx="12" fill="#fff" stroke="#1d2b36" strokeWidth="5" />
      <rect x="33" y="16" width="234" height="68" rx="6" fill="#c1121f" />
      <T y={67} s={46}>DANGER</T>
      <path d="M150 98l58 100H92z" fill="#ffd43b" stroke="#1d2b36" strokeWidth="7" strokeLinejoin="round" />
      <path d="M150 130v32" stroke="#1d2b36" strokeWidth="11" strokeLinecap="round" /><circle cx="150" cy="181" r="7" fill="#1d2b36" />
    </>
  ),
  UP: <Lift word="UP" />,
  DOWN: <Lift word="DOWN" />,
  IN: <Way word="IN" c="#2b8a3e" />,
  OUT: <Way word="OUT" c="#c1121f" />,
  GO: (
    <>
      <rect x="32" y="4" width="86" height="212" rx="18" fill="#1d2b36" />
      <circle cx="75" cy="42" r="26" fill="#4a1c20" /><circle cx="75" cy="110" r="26" fill="#4d431b" />
      <circle cx="75" cy="178" r="29" fill="#37d058" />
      <T x={205} y={200} s={74} c="#2b8a3e">GO</T>
    </>
  ),
}

export const hasPicture = (word: string) => word in ART

export function Picture({ word }: { word: string }) {
  if (!hasPicture(word)) return null
  return <svg className="picture" viewBox="0 0 300 220" role="img" aria-label={`${word} sign`}>{ART[word]}</svg>
}
