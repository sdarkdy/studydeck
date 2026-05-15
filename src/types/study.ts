export type CardDifficulty = "easy" | "medium" | "hard";

export type StudyRating = "again" | "hard" | "good" | "easy";

export interface Deck {
  id: string;
  owner: string;
  title: string;
  description?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
  lastStudiedAt: string | null;
}

export interface Card {
  id: string;
  deckId: string;
  owner: string;

  front: string;
  back: string;
  tags: string[];
  difficulty: CardDifficulty;
  createdAt: string;
  updatedAt: string;

  // SRS fields
  interval: number;
  easeFactor: number;
  lastReview: string | null;
  dueDate: string;
  reps: number;
  lapses: number;
}

export interface StudyReview {
  id: string;
  owner: string;
  deckId: string;
  cardId: string;
  rating: StudyRating;
  reviewedAt: string;
}
