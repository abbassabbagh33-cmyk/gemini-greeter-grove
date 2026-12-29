/** Large rounded speech bubble shown above the search bar. */
export function SpeechBubble({ text }: { text: string }) {
  return (
    <div className="relative">
      <p className="flex min-h-32 items-center justify-center rounded-[3rem] bg-card px-10 py-8 text-center text-2xl leading-snug font-medium text-balance text-card-foreground shadow-soft ring-1 ring-border md:text-3xl">
        {text}
      </p>
      <span
        aria-hidden
        className="absolute -bottom-6 left-16 size-6 rounded-full bg-card shadow-soft ring-1 ring-border"
      />
      <span
        aria-hidden
        className="absolute -bottom-11 left-10 size-3.5 rounded-full bg-card shadow-soft ring-1 ring-border"
      />
    </div>
  );
}
