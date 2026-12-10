"use client";
import { useSyncExternalStore } from "react";
import {
  guestProgressSnapshot,
  guestServerSnapshot,
  subscribeGuestProgress,
} from "@/lib/learning-storage";

function useGuestProgress() {
  return useSyncExternalStore(
    subscribeGuestProgress,
    guestProgressSnapshot,
    guestServerSnapshot,
  );
}

export function GuestCompletionBadge({ topicId }: { topicId: string }) {
  const progress = useGuestProgress();

  if (!progress.completed.includes(topicId)) return null;

  return <span className="learn-completed">✓ Completed</span>;
}

export function GuestProgressNotice() {
  const progress = useGuestProgress();

  if (progress.available) return null;

  return (
    <p role="status" className="learn-notice">
      Saved progress is unavailable right now. Please try again later.
    </p>
  );
}
