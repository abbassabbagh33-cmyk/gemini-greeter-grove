/** Cloud-style speech bubble shown above the character. */
export function SpeechBubble({ text }: { text: string }) {
  return (
    <div className="relative ml-6 w-64 md:w-72">
      <p className="rounded-[2.5rem] bg-card px-7 py-6 text-center text-lg leading-snug font-medium text-card-foreground shadow-soft ring-1 ring-border">
        {text}
      </p>
      <span
        aria-hidden
        className="absolute -bottom-5 left-12 size-5 rounded-full bg-card shadow-soft ring-1 ring-border"
      />
      <span
        aria-hidden
        className="absolute -bottom-10 left-8 size-3 rounded-full bg-card shadow-soft ring-1 ring-border"
      />
    </div>
  );
}
