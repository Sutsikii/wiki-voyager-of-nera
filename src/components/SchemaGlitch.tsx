import type { Glitch, Position } from "../data/types";

const ETOILES = [
  [40, 30],
  [120, 62],
  [190, 24],
  [270, 58],
  [340, 26],
  [420, 70],
  [470, 22],
  [520, 84],
  [620, 90],
  [80, 88],
  [232, 92],
];

interface Props {
  glitch: Glitch;
  /** Où se trouve le personnage. */
  position: Position;
  /** Tracé pointillé du parcours. */
  sillon: string;
}

/** Le dessin animé d'un glitch, montré quand la 3D n'est pas disponible ou pas encore chargée. */
export function SchemaGlitch({ glitch, position: [x, y, angle], sillon }: Props) {
  return (
    <svg
      viewBox="0 0 640 320"
      role="img"
      aria-label={`Schéma : ${glitch.etapes.map((etape) => etape.titre).join(", ")}`}
    >
      <rect className="ciel" width="640" height="320" fill="#bdf3ff" />
      <g className="etoiles" fill="#fff">
        {ETOILES.map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r={2 + (cx % 3)} />
        ))}
      </g>
      <circle cx="560" cy="44" r="24" fill="#ffd23f" />
      <path d="M0 118q40-14 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V320H0z" fill="#1fb8c6" />
      <path d="M0 190q160 26 320 0t320 0V320H0z" fill="#0f86ac" />
      <path d="M0 296q90-26 200-6t220-4 220 2V320H0z" fill="#ffe9ad" />
      <path
        d="M52 296q-10-26 2-46m10 46q12-20 2-38"
        stroke="#2fbf7b"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M470 288v-22m0 8-14-12m14 6 14-14"
        stroke="#ff7d92"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path
        className="sillon"
        d={sillon}
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeDasharray="2 15"
        strokeLinecap="round"
        opacity=".75"
      />
      {glitch.cible && <Cible />}
      <g className="perso" style={{ transform: `translate(${x}px,${y}px) rotate(${angle}deg)` }}>
        {glitch.cible && (
          <path
            className="arc"
            d="M16-18Q40 0 16 20"
            stroke="#8a4a22"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        )}
        <path className="regard" d="M14-4 92-32V24z" fill="#ffd23f" opacity=".5" />
        <path className="planche" d="M-34 25Q0 37 44 17L38 29Q0 46-30 34z" fill="#ff5d5d" />
        <path d="M-13 24V4Q0-9 13 4V24Q0 32-13 24z" fill="#ff8a4a" />
        <circle cy="-10" r="16" fill="#ffd9b0" />
        <path d="M-17-9Q-17-29 1-29 17-28 16-15 4-22-17-9z" fill="#06384a" />
        <circle cx="8" cy="-9" r="2.6" fill="#06384a" />
      </g>
    </svg>
  );
}

function Cible() {
  return (
    <>
      <path
        className="fleche"
        d="M0 0H52m0 0-12-8m12 8-12 8M4 0-6-8M4 0-6 8"
        stroke="#8a4a22"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className="oursin" transform="translate(520 126)">
        <path
          d="M0-40V40M-40 0H40M-28-28 28 28M28-28-28 28M-37-15 37 15M-15-37 15 37M15-37-15 37M37-15-37 15"
          stroke="#5a2a6a"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle r="24" fill="#8a4aa0" />
        <circle cx="-7" cy="-8" r="6" fill="#ff9a5f" />
        <circle cx="8" cy="4" r="5" fill="#ff9a5f" />
      </g>
      <g className="boum" fill="#ffb31a">
        <path d="M520 56l16 40 40-22-14 42 46 8-42 20 24 38-46-8-6 44-24-38-34 28 4-44-46 2 34-30-34-28 46-4-8-44 34 28z" />
        <circle cx="520" cy="128" r="24" fill="#fff3c0" />
      </g>
    </>
  );
}
