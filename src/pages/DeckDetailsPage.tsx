import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useStudyStore } from "../store/useStudyStore";
import { useToastStore } from "../store/useToastStore";
import type { CardDifficulty } from "../types/study";

function DeckDetailsPage() {
  const { deckId } = useParams();

  const username = useStudyStore((state) => state.username);
  const decks = useStudyStore((state) => state.decks);
  const cards = useStudyStore((state) => state.cards);
  const addCard = useStudyStore((state) => state.addCard);
  const updateCard = useStudyStore((state) => state.updateCard);
  const deleteCard = useStudyStore((state) => state.deleteCard);
  const deleteCards = useStudyStore((state) => state.deleteCards);

  const showToast = useToastStore((state) => state.showToast);

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [tags, setTags] = useState("");
  const [difficulty, setDifficulty] = useState<CardDifficulty>("medium");

  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editFront, setEditFront] = useState("");
  const [editBack, setEditBack] = useState("");
  const [editTags, setEditTags] = useState("");
  const [editDifficulty, setEditDifficulty] =
    useState<CardDifficulty>("medium");

  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);

  const deck = decks.find(
    (item) => item.id === deckId && item.owner === username,
  );

  const deckCards = cards.filter(
    (card) => card.deckId === deckId && card.owner === username,
  );

  const allCardsSelected =
    deckCards.length > 0 && selectedCardIds.length === deckCards.length;

  function parseTags(value: string) {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag !== "");
  }

  function handleAddCard() {
    if (!deckId) return;

    if (front.trim() === "") {
      showToast("Front is required", "error");
      return;
    }

    if (back.trim() === "") {
      showToast("Back is required", "error");
      return;
    }

    addCard({
      deckId,
      front: front.trim(),
      back: back.trim(),
      tags: parseTags(tags),
      difficulty,
    });

    showToast("Card added", "success");

    setFront("");
    setBack("");
    setTags("");
    setDifficulty("medium");
  }

  function startEditingCard(cardId: string) {
    const card = deckCards.find((item) => item.id === cardId);

    if (!card) return;

    setEditingCardId(card.id);
    setEditFront(card.front);
    setEditBack(card.back);
    setEditTags(card.tags.join(", "));
    setEditDifficulty(card.difficulty);
  }

  function cancelEditingCard() {
    setEditingCardId(null);
    setEditFront("");
    setEditBack("");
    setEditTags("");
    setEditDifficulty("medium");
  }

  function saveEditingCard() {
    if (!editingCardId) return;

    if (editFront.trim() === "") {
      showToast("Front is required", "error");
      return;
    }

    if (editBack.trim() === "") {
      showToast("Back is required", "error");
      return;
    }

    updateCard(editingCardId, {
      front: editFront.trim(),
      back: editBack.trim(),
      tags: parseTags(editTags),
      difficulty: editDifficulty,
    });

    showToast("Card updated", "success");

    cancelEditingCard();
  }

  function handleDeleteCard(cardId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this card?",
    );

    if (!confirmed) return;

    deleteCard(cardId);

    showToast("Card deleted", "success");

    setSelectedCardIds((currentIds) =>
      currentIds.filter((id) => id !== cardId),
    );

    setFlippedCardIds((currentIds) => currentIds.filter((id) => id !== cardId));
  }

  function toggleCardSelection(cardId: string) {
    setSelectedCardIds((currentIds) => {
      if (currentIds.includes(cardId)) {
        return currentIds.filter((id) => id !== cardId);
      }

      return [...currentIds, cardId];
    });
  }

  function toggleSelectAllCards() {
    if (allCardsSelected) {
      setSelectedCardIds([]);
      return;
    }

    setSelectedCardIds(deckCards.map((card) => card.id));
  }

  function handleBulkDelete() {
    if (selectedCardIds.length === 0) {
      showToast("No cards selected", "error");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedCardIds.length} selected card(s)?`,
    );

    if (!confirmed) return;

    deleteCards(selectedCardIds);

    showToast("Selected cards deleted", "success");

    setSelectedCardIds([]);
    setFlippedCardIds([]);
  }

  function toggleFlipCard(cardId: string) {
    setFlippedCardIds((currentIds) => {
      if (currentIds.includes(cardId)) {
        return currentIds.filter((id) => id !== cardId);
      }

      return [...currentIds, cardId];
    });
  }

  if (!deck) {
    return (
      <section>
        <h1 className="text-3xl font-bold">Deck not found</h1>
        <p className="mt-2 text-slate-600">
          This deck does not exist or does not belong to this user.
        </p>

        <Link
          to="/decks"
          className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-white"
        >
          Back to decks
        </Link>
      </section>
    );
  }

  return (
    <section>
      <Link to="/decks" className="text-sm font-medium text-slate-600">
        ← Back to decks
      </Link>

      <div className="mt-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-3xl font-bold">{deck.title}</h1>

        {deck.description && (
          <p className="mt-2 text-slate-600">{deck.description}</p>
        )}

        {deck.category && (
          <p className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
            {deck.category}
          </p>
        )}

        <p className="mt-4 text-sm text-slate-500">
          Cards in this deck: {deckCards.length}
        </p>
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow">
        <h2 className="text-2xl font-semibold">Add card</h2>

        <div className="mt-4 grid gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Front
            </label>
            <textarea
              value={front}
              onChange={(event) => setFront(event.target.value)}
              placeholder="Example: What is H2O?"
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Back
            </label>
            <textarea
              value={back}
              onChange={(event) => setBack(event.target.value)}
              placeholder="Example: Water"
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Tags
              </label>
              <input
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="Example: chemistry, basics"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
              />
              <p className="mt-1 text-xs text-slate-400">
                Separate tags with commas.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(event) =>
                  setDifficulty(event.target.value as CardDifficulty)
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleAddCard}
            className="w-fit rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700"
          >
            Add card
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Cards</h2>
            <p className="mt-1 text-sm text-slate-500">
              Click a card preview to flip between front and back.
            </p>
          </div>

          {deckCards.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={toggleSelectAllCards}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                {allCardsSelected ? "Clear selection" : "Select all"}
              </button>

              <button
                onClick={handleBulkDelete}
                disabled={selectedCardIds.length === 0}
                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete selected ({selectedCardIds.length})
              </button>
            </div>
          )}
        </div>

        {deckCards.length === 0 ? (
          <p className="mt-3 text-slate-500">No cards yet.</p>
        ) : (
          <div className="mt-4 grid gap-4">
            {deckCards.map((card) => {
              const isEditing = editingCardId === card.id;
              const isSelected = selectedCardIds.includes(card.id);
              const isFlipped = flippedCardIds.includes(card.id);

              return (
                <article
                  key={card.id}
                  className={`rounded-lg border p-4 ${
                    isSelected
                      ? "border-slate-900 bg-slate-50"
                      : "border-slate-200"
                  }`}
                >
                  {isEditing ? (
                    <div className="grid gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700">
                          Front
                        </label>
                        <textarea
                          value={editFront}
                          onChange={(event) => setEditFront(event.target.value)}
                          rows={3}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700">
                          Back
                        </label>
                        <textarea
                          value={editBack}
                          onChange={(event) => setEditBack(event.target.value)}
                          rows={3}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-slate-700">
                            Tags
                          </label>
                          <input
                            value={editTags}
                            onChange={(event) =>
                              setEditTags(event.target.value)
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700">
                            Difficulty
                          </label>
                          <select
                            value={editDifficulty}
                            onChange={(event) =>
                              setEditDifficulty(
                                event.target.value as CardDifficulty,
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                          >
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={saveEditingCard}
                          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                        >
                          Save
                        </button>

                        <button
                          onClick={cancelEditingCard}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleCardSelection(card.id)}
                            className="h-4 w-4"
                          />
                          Select
                        </label>

                        <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          {card.difficulty}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleFlipCard(card.id)}
                        className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:bg-slate-100"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          {isFlipped ? "Back" : "Front"}
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-lg font-semibold text-slate-900">
                          {isFlipped ? card.back : card.front}
                        </p>

                        <p className="mt-3 text-xs text-slate-400">
                          Click to show {isFlipped ? "front" : "back"}
                        </p>
                      </button>

                      {card.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {card.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="mt-3 text-xs text-slate-400">
                        Created: {new Date(card.createdAt).toLocaleDateString()}
                      </p>

                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={() => startEditingCard(card.id)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteCard(card.id)}
                          className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default DeckDetailsPage;
