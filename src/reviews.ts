import { useSyncExternalStore } from 'react';
import type { Comment, Decision, FeedbackCategory, Release } from './releases';
import type { FeedbackResolutions } from './feedback';

const storageKey = 'release-desk-reviews-v1';
const feedbackKey = 'release-desk-feedback-v1';

interface Review extends Comment {
  decision: Decision;
}

type Reviews = Record<string, Review[]>;

function readReviews(): Reviews {
  try {
    const value = window.localStorage.getItem(storageKey);
    const parsed = value ? JSON.parse(value) : null;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

let reviews = readReviews();
function readFeedback(): FeedbackResolutions {
  try {
    const value = JSON.parse(window.localStorage.getItem(feedbackKey) ?? '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}
let feedback = readFeedback();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    reviews = readReviews();
    notify();
  }
  if (event.key === feedbackKey || event.key === null) {
    feedback = readFeedback();
    notify();
  }
});

export function useReviews() {
  return useSyncExternalStore(subscribe, () => reviews);
}

export function useFeedbackResolutions() {
  return useSyncExternalStore(subscribe, () => feedback);
}

function saveFeedback(next: FeedbackResolutions) {
  feedback = next;
  try {
    if (Object.keys(next).length) window.localStorage.setItem(feedbackKey, JSON.stringify(next));
    else window.localStorage.removeItem(feedbackKey);
  } catch {
    // Match review storage behavior when localStorage is unavailable.
  }
  notify();
}

export function setFeedbackResolved(releaseId: string, feedbackId: string, resolved: boolean) {
  saveFeedback({ ...feedback, [releaseId]: { ...feedback[releaseId], [feedbackId]: resolved } });
}

function saveReviews(next: Reviews) {
  reviews = next;
  try {
    if (Object.keys(next).length > 0) {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    // Keep the session usable when the browser blocks storage.
  }
  notify();
}

export function recordReview(releaseId: string, decision: Decision, text: string, category?: FeedbackCategory) {
  const earlier = reviews[releaseId] ?? [];
  const review = { author: 'You', date: new Date().toISOString(), text, decision,
    ...(text.trim() && category ? { category } : {}),
  };
  saveReviews({ ...reviews, [releaseId]: [...earlier, review] });
}

export function resetReviews() {
  saveReviews({});
  saveFeedback({});
}

export function currentStatus(release: Release, reviews: Reviews) {
  return reviews[release.id]?.at(-1)?.decision ?? release.status;
}
