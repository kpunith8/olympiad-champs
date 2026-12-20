export const subjects = ["maths", "science", "english"] as const;

export type Subject = (typeof subjects)[number];

export const practiceClasses = ["1", "2", "3", "4", "5"] as const;

export type PracticeClass = (typeof practiceClasses)[number];

export const guestPracticeClasses = ["1", "2"] as const;

export type GuestPracticeClass = (typeof guestPracticeClasses)[number];

export function isPracticeClass(value: string): value is PracticeClass {
  return (practiceClasses as readonly string[]).includes(value);
}

export function isGuestPracticeClass(
  value: string,
): value is GuestPracticeClass {
  return (guestPracticeClasses as readonly string[]).includes(value);
}
