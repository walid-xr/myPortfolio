import { MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { profile } from '../config/profile'

// Orthographic projection centred over the Atlantic, without political boundaries.
function project([lon, lat]) {
  const l = ((lon + 29) * Math.PI) / 180,
    p = (lat * Math.PI) / 180,
    c = 0.31
  return [
    66 + 61 * Math.cos(p) * Math.sin(l),
    66 - 61 * (Math.cos(c) * Math.sin(p) - Math.sin(c) * Math.cos(p) * Math.cos(l)),
  ]
}
const coasts = [
  [
    [-5, 36],
    [-9, 33],
    [-10, 30],
    [-13.2, 27.15],
    [-17, 21],
    [-16, 18],
    [-17, 14],
    [-16, 11],
    [-10, 6],
    [-5, 5],
    [3, 6],
    [10, 4],
    [9, 0],
    [13, -8],
    [12, -16],
    [18, -34],
    [26, -34],
    [34, -26],
    [40, -12],
    [42, 0],
    [50, 11],
    [43, 12],
    [33, 29],
    [23, 32],
    [18, 31],
    [11, 34],
    [10, 37],
    [3, 37],
    [-5, 36],
  ],
  [
    [-5, 36],
    [-9, 37],
    [-9, 43],
    [-2, 43],
    [-4, 48],
    [1, 51],
    [5, 54],
    [8, 57],
    [11, 55],
    [13, 59],
    [5, 60],
    [16, 70],
    [30, 70],
  ],
  [
    [-81, 8],
    [-71, 12],
    [-62, 11],
    [-51, 4],
    [-48, -1],
    [-36, -6],
    [-39, -18],
    [-46, -24],
    [-51, -32],
    [-56, -36],
    [-66, -47],
    [-69, -54],
    [-74, -44],
    [-71, -29],
    [-78, -11],
    [-81, 8],
  ],
]
const grid = Array.from({ length: 11 }, (_, i) =>
  Array.from({ length: 49 }, (_, j) =>
    i < 6 ? [i * 30 - 100, j * 3 - 64] : [j * 3 - 100, (i - 8) * 27],
  ),
)
const paths = (lines) =>
  lines
    .map(
      (line) =>
        'M' +
        line
          .map((point) =>
            project(point)
              .map((x) => x.toFixed(1))
              .join(','),
          )
          .join('L'),
    )
    .join('')
const { latitude, longitude } = profile
const [x, y] = project([longitude, latitude])
export default function Location() {
  const { t, i18n } = useTranslation()
  const west = i18n.language === 'fr' ? 'O' : 'W'
  return (
    <div className="horizon">
      <svg width="120" height="120" viewBox="0 0 132 132" fill="none" aria-hidden="true">
        <circle cx="66" cy="66" r="61" stroke="#454c38" />
        <path d={paths(grid)} stroke="#3b442e" strokeWidth=".65" />
        <path d={paths(coasts)} stroke="#8a9875" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x} cy={y} r="3" fill="currentColor" />
        <circle className="signal" cx={x} cy={y} r="7" stroke="currentColor" />
      </svg>
      <div>
        <MapPin size={16} />
        {profile.city} · {t('country')}
        <small>
          {Math.abs(latitude).toFixed(2)}° {latitude < 0 ? 'S' : 'N'} &nbsp; {Math.abs(longitude).toFixed(2)}°{' '}
          {longitude < 0 ? west : 'E'}
        </small>
      </div>
    </div>
  )
}
