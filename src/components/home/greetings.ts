/**
 * What the speech bubble says. Edit the lines below to change the greetings:
 * one of the lines for the current time of day is shown each time the page opens.
 */
export const GREETINGS = {
  morning: [
    "Good morning! Ready to shape an empty canvas?",
    "Good morning! A fresh page is waiting for you.",
    "Rise and shine! What idea woke up with you today?",
  ],
  afternoon: [
    "Good afternoon! What are we creating today?",
    "Good afternoon! Let's add some color to the day.",
    "Afternoon! Got an idea worth sketching out?",
  ],
  evening: [
    "Good evening! Let’s turn a blank page into something great.",
    "Good evening! One more good idea before the day ends?",
    "Evening! The canvas is quiet and all yours.",
  ],
} as const;

export type GreetingPeriod = keyof typeof GREETINGS;

/** Before 12:00 is morning, 12:00–17:59 is afternoon, 18:00–23:59 is evening. */
export function greetingPeriod(hour: number): GreetingPeriod {
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export function pickGreeting(period: GreetingPeriod): string {
  const lines = GREETINGS[period];
  return lines[Math.floor(Math.random() * lines.length)] ?? lines[0];
}
