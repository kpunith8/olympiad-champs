export const guestLearningClasses = [1, 2] as const;

export type GuestLearningClass = (typeof guestLearningClasses)[number];

export function isGuestLearningClass(
  value: number,
): value is GuestLearningClass {
  return (guestLearningClasses as readonly number[]).includes(value);
}
