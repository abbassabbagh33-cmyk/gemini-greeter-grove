/** The faceless helper in the bottom-left corner, filled with a slowly shifting color mesh. */
export function Character() {
  return (
    <svg
      viewBox="0 0 200 300"
      role="img"
      aria-label="Helper character"
      className="block h-64 w-44 md:h-72 md:w-48 xl:h-80 xl:w-56"
    >
      <defs>
        <clipPath id="character-shape">
          <circle cx="100" cy="62" r="46" />
          <path d="M14 300v-86c0-48 38-86 86-86s86 38 86 86v86z" />
        </clipPath>
        <filter id="character-mesh-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>
      <g clipPath="url(#character-shape)">
        <rect width="200" height="300" className="fill-mesh-indigo" />
        <g filter="url(#character-mesh-blur)">
          <circle cx="50" cy="50" r="75" className="mesh-a fill-mesh-blue" />
          <circle cx="165" cy="150" r="75" className="mesh-b fill-mesh-cyan" />
          <circle cx="45" cy="225" r="80" className="mesh-c fill-mesh-violet" />
          <circle cx="160" cy="290" r="65" className="mesh-a fill-mesh-magenta" />
          <circle cx="110" cy="120" r="50" className="mesh-c fill-mesh-blue" />
        </g>
      </g>
    </svg>
  );
}
