import { useCallback, useEffect, useMemo, useState } from "react";

import { useStudyStore } from "../store/useStudyStore";
import { useToastStore } from "../store/useToastStore";
import type { StudyRating } from "../types/study";

type StudyMode = "all" | "due" | "newDue";

function isCardDue(dueDate: string) {
  return new Date(dueDate).getTime() <= Date.now();
}

function StudyPage() {
  const username = useStudyStore((state) => state.username);
  const decks = useStudyStore((state) => state.decks);
  const cards = useStudyStore((state) => state.cards);
  const reviewCard = useStudyStore((state) => state.reviewCard);

  const showToast = useToastStore((state) => state.showToast);

  const [selectedDeckId, setSelectedDeckId] = useState("");
  const [studyMode, setStudyMode] = useState<StudyMode>("newDue");
  const [sessionCardIds, setSessionCardIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [ratings, setRatings] = useState<StudyRating[]>([]);
  const [sessionStartedAt, setSessionStartedAt] = useState<Date | null>(null);
  const [sessionEndedAt, setSessionEndedAt] = useState<Date | null>(null);

  const userDecks = useMemo(() => {
    return decks.filter((deck) => deck.owner === username);
  }, [decks, username]);

  const selectedDeck = userDecks.find((deck) => deck.id === selectedDeckId);

  const selectedDeckCards = useMemo(() => {
    return cards.filter(
      (card) => card.deckId === selectedDeckId && card.owner === username,
    );
  }, [cards, selectedDeckId, username]);

  const cardsForSelectedMode = useMemo(() => {
    if (studyMode === "all") {
      return selectedDeckCards;
    }

    if (studyMode === "due") {
      return selectedDeckCards.filter((card) => isCardDue(card.dueDate));
    }

    return selectedDeckCards.filter(
      (card) => card.lastReview === null || isCardDue(card.dueDate),
    );
  }, [selectedDeckCards, studyMode]);

  const sessionCards = useMemo(() => {
    return sessionCardIds
      .map((cardId) => cards.find((card) => card.id === cardId))
      .filter((card) => card !== undefined);
  }, [cards, sessionCardIds]);

  const currentCard = sessionCards[currentIndex];

  const isSessionActive = sessionCardIds.length > 0 && !sessionEndedAt;
  const isSessionComplete = sessionCardIds.length > 0 && !!sessionEndedAt;

  const progressText = `${Math.min(
    currentIndex + 1,
    sessionCards.length,
  )} / ${sessionCards.length}`;

  const allCardsCount = selectedDeckCards.length;

  const dueCardsCount = selectedDeckCards.filter((card) =>
    isCardDue(card.dueDate),
  ).length;

  const newCardsCount = selectedDeckCards.filter(
    (card) => card.lastReview === null,
  ).length;

  function startSession() {
    if (!selectedDeckId) {
      showToast("Choose a deck first", "error");
      return;
    }

    if (cardsForSelectedMode.length === 0) {
      showToast("No cards available for this study mode", "error");
      return;
    }

    setSessionCardIds(cardsForSelectedMode.map((card) => card.id));
    setCurrentIndex(0);
    setIsAnswerVisible(false);
    setRatings([]);
    setSessionStartedAt(new Date());
    setSessionEndedAt(null);

    showToast("Study session started", "success");
  }

  const resetSession = useCallback(() => {
    setSessionCardIds([]);
    setCurrentIndex(0);
    setIsAnswerVisible(false);
    setRatings([]);
    setSessionStartedAt(null);
    setSessionEndedAt(null);

    showToast("Study session exited", "info");
  }, [showToast]);

  const handleRating = useCallback(
    (rating: StudyRating) => {
      if (!currentCard) return;

      reviewCard(currentCard.id, rating);
      showToast("Review saved", "success");

      setRatings((currentRatings) => [...currentRatings, rating]);
      setIsAnswerVisible(false);

      const nextIndex = currentIndex + 1;

      if (nextIndex >= sessionCards.length) {
        setSessionEndedAt(new Date());
        showToast("Session complete", "success");
        return;
      }

      setCurrentIndex(nextIndex);
    },
    [currentCard, currentIndex, reviewCard, sessionCards.length, showToast],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;

      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT";

      if (isTyping) return;
      if (!isSessionActive || !currentCard) return;

      if (event.code === "Space") {
        event.preventDefault();

        if (!isAnswerVisible) {
          setIsAnswerVisible(true);
        }

        return;
      }

      if (event.key === "Escape") {
        resetSession();
        return;
      }

      if (!isAnswerVisible) return;

      if (event.key === "1") {
        handleRating("again");
      }

      if (event.key === "2") {
        handleRating("hard");
      }

      if (event.key === "3") {
        handleRating("good");
      }

      if (event.key === "4") {
        handleRating("easy");
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    isSessionActive,
    currentCard,
    isAnswerVisible,
    handleRating,
    resetSession,
  ]);

  function getSessionTimeText() {
    if (!sessionStartedAt || !sessionEndedAt) return "0 seconds";

    const seconds = Math.max(
      1,
      Math.round(
        (sessionEndedAt.getTime() - sessionStartedAt.getTime()) / 1000,
      ),
    );

    if (seconds < 60) {
      return `${seconds} seconds`;
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes} min ${remainingSeconds} sec`;
  }

  const goodOrEasyCount = ratings.filter(
    (rating) => rating === "good" || rating === "easy",
  ).length;

  const correctishPercent =
    ratings.length === 0
      ? 0
      : Math.round((goodOrEasyCount / ratings.length) * 100);

  return (
    <section>
      <h1 className="text-3xl font-bold">Study</h1>

      <p className="mt-2 text-slate-600">
        Start a study session from one of your decks.
      </p>

      {!isSessionActive && !isSessionComplete && (
        <div className="mt-6 rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">Start session</h2>

          <div className="mt-4 grid gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Choose deck
              </label>

              <select
                value={selectedDeckId}
                onChange={(event) => setSelectedDeckId(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
              >
                <option value="">Select a deck</option>

                {userDecks.map((deck) => {
                  const deckCards = cards.filter(
                    (card) =>
                      card.deckId === deck.id && card.owner === username,
                  );

                  const deckDueCards = deckCards.filter((card) =>
                    isCardDue(card.dueDate),
                  );

                  return (
                    <option key={deck.id} value={deck.id}>
                      {deck.title} ({deckCards.length} cards,{" "}
                      {deckDueCards.length} due)
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Study mode
              </label>

              <select
                value={studyMode}
                onChange={(event) =>
                  setStudyMode(event.target.value as StudyMode)
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
              >
                <option value="newDue">New + Due</option>
                <option value="due">Due cards only</option>
                <option value="all">All cards</option>
              </select>
            </div>

            {selectedDeck && (
              <div className="rounded-lg bg-slate-50 p-4">
                <h3 className="font-semibold">{selectedDeck.title}</h3>

                {selectedDeck.description && (
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedDeck.description}
                  </p>
                )}

                <div className="mt-3 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
                  <p>Total cards: {allCardsCount}</p>
                  <p>New cards: {newCardsCount}</p>
                  <p>Due cards: {dueCardsCount}</p>
                </div>

                <p className="mt-2 text-sm font-medium text-slate-700">
                  Cards for this mode: {cardsForSelectedMode.length}
                </p>
              </div>
            )}

            <button
              onClick={startSession}
              disabled={!selectedDeckId || cardsForSelectedMode.length === 0}
              className="w-fit rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start studying
            </button>

            {selectedDeckId && cardsForSelectedMode.length === 0 && (
              <p className="text-sm text-red-600">
                No cards are available for this study mode.
              </p>
            )}
          </div>
        </div>
      )}

      {isSessionActive && currentCard && (
        <div className="mt-6 rounded-xl bg-white p-6 shadow">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                {selectedDeck?.title ?? "Study session"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Progress: {progressText}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Shortcuts: Space = show answer, 1 = Again, 2 = Hard, 3 = Good, 4
                = Easy, Esc = exit
              </p>
            </div>

            <button
              onClick={resetSession}
              className="w-fit rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Exit session
            </button>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-slate-900 transition-all"
              style={{
                width: `${((currentIndex + 1) / sessionCards.length) * 100}%`,
              }}
            />
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              {isAnswerVisible ? "Back" : "Front"}
            </p>

            <p className="mt-4 whitespace-pre-wrap text-2xl font-bold text-slate-900">
              {isAnswerVisible ? currentCard.back : currentCard.front}
            </p>

            {isAnswerVisible && (
              <div className="mt-5 grid gap-2 text-sm text-slate-500 sm:grid-cols-3">
                <p>Interval: {currentCard.interval.toFixed(2)} days</p>
                <p>Ease: {currentCard.easeFactor.toFixed(2)}</p>
                <p>Reviews: {currentCard.reps}</p>
              </div>
            )}

            {currentCard.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {currentCard.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white px-3 py-1 text-xs text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {!isAnswerVisible ? (
            <button
              onClick={() => setIsAnswerVisible(true)}
              className="mt-6 w-full rounded-lg bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-700"
            >
              Show answer
            </button>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <button
                onClick={() => handleRating("again")}
                className="rounded-lg border border-red-200 px-4 py-3 font-medium text-red-600 hover:bg-red-50"
              >
                Again
                <span className="block text-xs font-normal">
                  ≤ 1 min / lapse
                </span>
              </button>

              <button
                onClick={() => handleRating("hard")}
                className="rounded-lg border border-orange-200 px-4 py-3 font-medium text-orange-600 hover:bg-orange-50"
              >
                Hard
                <span className="block text-xs font-normal">
                  Short interval
                </span>
              </button>

              <button
                onClick={() => handleRating("good")}
                className="rounded-lg border border-slate-300 px-4 py-3 font-medium text-slate-700 hover:bg-slate-100"
              >
                Good
                <span className="block text-xs font-normal">
                  Normal interval
                </span>
              </button>

              <button
                onClick={() => handleRating("easy")}
                className="rounded-lg border border-green-200 px-4 py-3 font-medium text-green-600 hover:bg-green-50"
              >
                Easy
                <span className="block text-xs font-normal">
                  Longer interval
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {isSessionComplete && (
        <div className="mt-6 rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">Session complete</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Cards studied</p>
              <p className="mt-1 text-2xl font-bold">{ratings.length}</p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Good/Easy rate</p>
              <p className="mt-1 text-2xl font-bold">{correctishPercent}%</p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Time spent</p>
              <p className="mt-1 text-2xl font-bold">{getSessionTimeText()}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={startSession}
              className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700"
            >
              Study again
            </button>

            <button
              onClick={resetSession}
              className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-600 hover:bg-slate-100"
            >
              Choose another deck
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default StudyPage;
