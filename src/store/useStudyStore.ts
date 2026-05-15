import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  Card,
  CardDifficulty,
  Deck,
  StudyRating,
  StudyReview,
} from "../types/study";

type CreateDeckInput = {
  title: string;
  description?: string;
  category?: string;
};

type UpdateDeckInput = {
  title: string;
  description?: string;
  category?: string;
};

type CreateCardInput = {
  deckId: string;
  front: string;
  back: string;
  tags?: string[];
  difficulty?: CardDifficulty;
};

type UpdateCardInput = {
  front: string;
  back: string;
  tags?: string[];
  difficulty: CardDifficulty;
};

type StudyState = {
  username: string | null;
  theme: "light" | "dark";
  decks: Deck[];
  cards: Card[];
  reviews: StudyReview[];

  setUsername: (username: string) => void;
  clearUsername: () => void;
  toggleTheme: () => void;

  addDeck: (input: CreateDeckInput) => void;
  updateDeck: (deckId: string, input: UpdateDeckInput) => void;
  deleteDeck: (deckId: string) => void;

  addCard: (input: CreateCardInput) => void;
  updateCard: (cardId: string, input: UpdateCardInput) => void;
  deleteCard: (cardId: string) => void;
  deleteCards: (cardIds: string[]) => void;

  reviewCard: (cardId: string, rating: StudyRating) => void;
};

const createId = () => crypto.randomUUID();

const getNow = () => new Date().toISOString();

const MAX_INTERVAL_DAYS = 365;

function clampEaseFactor(easeFactor: number) {
  return Math.max(1.3, easeFactor);
}

function capInterval(interval: number) {
  return Math.min(interval, MAX_INTERVAL_DAYS);
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setTime(nextDate.getTime() + days * 24 * 60 * 60 * 1000);
  return nextDate;
}

function calculateReview(card: Card, rating: StudyRating) {
  const now = new Date();

  let nextInterval = card.interval;
  let nextEaseFactor = card.easeFactor;
  let nextReps = card.reps;
  let nextLapses = card.lapses;

  if (rating === "again") {
    nextInterval = card.reps === 0 ? 0.04 : 1;
    nextEaseFactor = card.easeFactor - 0.2;
    nextLapses = card.lapses + 1;
  }

  if (rating === "hard") {
    nextInterval = card.interval <= 0 ? 1 : card.interval * 1.2;
    nextEaseFactor = card.easeFactor - 0.15;
    nextReps = card.reps + 1;
  }

  if (rating === "good") {
    nextInterval = card.interval <= 0 ? 1 : card.interval * card.easeFactor;
    nextEaseFactor = card.reps > 5 ? card.easeFactor + 0.1 : card.easeFactor;
    nextReps = card.reps + 1;
  }

  if (rating === "easy") {
    nextInterval =
      card.interval <= 0 ? 3 : card.interval * card.easeFactor * 1.3;
    nextEaseFactor = card.easeFactor + 0.15;
    nextReps = card.reps + 1;
  }

  nextEaseFactor = clampEaseFactor(nextEaseFactor);
  nextInterval = capInterval(nextInterval);

  const dueDate = addDays(now, nextInterval);

  return {
    interval: nextInterval,
    easeFactor: nextEaseFactor,
    lastReview: now.toISOString(),
    dueDate: dueDate.toISOString(),
    reps: nextReps,
    lapses: nextLapses,
    updatedAt: now.toISOString(),
  };
}

export const useStudyStore = create<StudyState>()(
  persist(
    (set, get) => {
      return {
        username: null,
        theme: "light",
        decks: [],
        cards: [],
        reviews: [],

        setUsername: (username) => {
          set({
            username,
          });
        },

        clearUsername: () => {
          set({
            username: null,
          });
        },

        toggleTheme: () => {
          set((state) => {
            return {
              theme: state.theme === "light" ? "dark" : "light",
            };
          });
        },

        addDeck: (input) => {
          const username = get().username;

          if (!username) return;

          const now = getNow();

          const newDeck: Deck = {
            id: createId(),
            owner: username,
            title: input.title,
            description: input.description,
            category: input.category,
            createdAt: now,
            updatedAt: now,
            lastStudiedAt: null,
          };

          set((state) => {
            return {
              decks: [newDeck, ...state.decks],
            };
          });
        },

        updateDeck: (deckId, input) => {
          set((state) => {
            return {
              decks: state.decks.map((deck) => {
                if (deck.id !== deckId) return deck;

                return {
                  ...deck,
                  title: input.title,
                  description: input.description,
                  category: input.category,
                  updatedAt: getNow(),
                };
              }),
            };
          });
        },

        deleteDeck: (deckId) => {
          set((state) => {
            return {
              decks: state.decks.filter((deck) => deck.id !== deckId),
              cards: state.cards.filter((card) => card.deckId !== deckId),
              reviews: state.reviews.filter(
                (review) => review.deckId !== deckId,
              ),
            };
          });
        },

        addCard: (input) => {
          const username = get().username;

          if (!username) return;

          const now = getNow();

          const newCard: Card = {
            id: createId(),
            deckId: input.deckId,
            owner: username,

            front: input.front,
            back: input.back,
            tags: input.tags ?? [],
            difficulty: input.difficulty ?? "medium",
            createdAt: now,
            updatedAt: now,

            interval: 0,
            easeFactor: 2.5,
            lastReview: null,
            dueDate: now,
            reps: 0,
            lapses: 0,
          };

          set((state) => {
            return {
              cards: [newCard, ...state.cards],
            };
          });
        },

        updateCard: (cardId, input) => {
          set((state) => {
            return {
              cards: state.cards.map((card) => {
                if (card.id !== cardId) return card;

                return {
                  ...card,
                  front: input.front,
                  back: input.back,
                  tags: input.tags ?? [],
                  difficulty: input.difficulty,
                  updatedAt: getNow(),
                };
              }),
            };
          });
        },

        deleteCard: (cardId) => {
          set((state) => {
            return {
              cards: state.cards.filter((card) => card.id !== cardId),
              reviews: state.reviews.filter(
                (review) => review.cardId !== cardId,
              ),
            };
          });
        },

        deleteCards: (cardIds) => {
          set((state) => {
            return {
              cards: state.cards.filter((card) => !cardIds.includes(card.id)),
              reviews: state.reviews.filter(
                (review) => !cardIds.includes(review.cardId),
              ),
            };
          });
        },

        reviewCard: (cardId, rating) => {
          const username = get().username;
          const now = getNow();

          if (!username) return;

          set((state) => {
            const reviewedCard = state.cards.find((card) => card.id === cardId);

            if (!reviewedCard) return state;

            const newReview: StudyReview = {
              id: createId(),
              owner: username,
              deckId: reviewedCard.deckId,
              cardId: reviewedCard.id,
              rating,
              reviewedAt: now,
            };

            return {
              cards: state.cards.map((card) => {
                if (card.id !== cardId) return card;

                return {
                  ...card,
                  ...calculateReview(card, rating),
                };
              }),

              decks: state.decks.map((deck) => {
                if (deck.id !== reviewedCard.deckId) return deck;

                return {
                  ...deck,
                  lastStudiedAt: now,
                  updatedAt: now,
                };
              }),

              reviews: [newReview, ...state.reviews],
            };
          });
        },
      };
    },
    {
      name: "studydeck-storage",
    },
  ),
);
