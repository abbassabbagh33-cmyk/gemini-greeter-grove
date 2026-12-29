/** The faceless blue helper that stands in the bottom-left corner. */
export function Character() {
  return (
    <svg
      viewBox="0 0 200 220"
      role="img"
      aria-label="Blue helper character"
      className="h-44 w-40 text-primary md:h-56 md:w-52"
    >
      <circle cx="100" cy="62" r="46" fill="currentColor" />
      <path d="M14 220c0-52 38-92 86-92s86 40 86 92z" fill="currentColor" />
    </svg>
  );
}
