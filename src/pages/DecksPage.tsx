import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { useStudyStore } from "../store/useStudyStore";
import { useToastStore } from "../store/useToastStore";

type SortOption = "newest" | "oldest" | "name" | "lastStudied";

function DecksPage() {
  const username = useStudyStore((state) => state.username);
  const decks = useStudyStore((state) => state.decks);
  const cards = useStudyStore((state) => state.cards);
  const addDeck = useStudyStore((state) => state.addDeck);
  const updateDeck = useStudyStore((state) => state.updateDeck);
  const deleteDeck = useStudyStore((state) => state.deleteDeck);

  const showToast = useToastStore((state) => state.showToast);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");

  const userDecks = useMemo(() => {
    return decks.filter((deck) => deck.owner === username);
  }, [decks, username]);

  const visibleDecks = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    const filteredDecks = userDecks.filter((deck) => {
      const titleMatch = deck.title.toLowerCase().includes(search);
      const categoryMatch =
        deck.category?.toLowerCase().includes(search) ?? false;
      const descriptionMatch =
        deck.description?.toLowerCase().includes(search) ?? false;

      return titleMatch || categoryMatch || descriptionMatch;
    });

    return [...filteredDecks].sort((a, b) => {
      if (sortBy === "name") {
        return a.title.localeCompare(b.title);
      }

      if (sortBy === "oldest") {
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }

      if (sortBy === "lastStudied") {
        const aTime = a.lastStudiedAt ? new Date(a.lastStudiedAt).getTime() : 0;

        const bTime = b.lastStudiedAt ? new Date(b.lastStudiedAt).getTime() : 0;

        return bTime - aTime;
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [searchTerm, sortBy, userDecks]);

  function getDeckCardCount(deckId: string) {
    return cards.filter(
      (card) => card.deckId === deckId && card.owner === username,
    ).length;
  }

  function getDeckDueCardCount(deckId: string) {
    return cards.filter((card) => {
      const belongsToDeck = card.deckId === deckId;
      const belongsToUser = card.owner === username;
      const isDue = new Date(card.dueDate).getTime() <= Date.now();

      return belongsToDeck && belongsToUser && isDue;
    }).length;
  }

  function getDeckMastery(deckId: string) {
    const deckCards = cards.filter(
      (card) => card.deckId === deckId && card.owner === username,
    );

    if (deckCards.length === 0) return 0;

    const reviewedCards = deckCards.filter((card) => card.lastReview !== null);

    return Math.round((reviewedCards.length / deckCards.length) * 100);
  }

  function handleAddDeck() {
    if (title.trim() === "") {
      showToast("Deck title is required", "error");
      return;
    }

    addDeck({
      title: title.trim(),
      description: description.trim() || undefined,
      category: category.trim() || undefined,
    });

    showToast("Deck created", "success");

    setTitle("");
    setDescription("");
    setCategory("");
  }

  function startEditing(deckId: string) {
    const deck = userDecks.find((item) => item.id === deckId);

    if (!deck) return;

    setEditingDeckId(deck.id);
    setEditTitle(deck.title);
    setEditDescription(deck.description ?? "");
    setEditCategory(deck.category ?? "");
  }

  function cancelEditing() {
    setEditingDeckId(null);
    setEditTitle("");
    setEditDescription("");
    setEditCategory("");
  }

  function saveEditing() {
    if (!editingDeckId) return;

    if (editTitle.trim() === "") {
      showToast("Deck title is required", "error");
      return;
    }

    updateDeck(editingDeckId, {
      title: editTitle.trim(),
      description: editDescription.trim() || undefined,
      category: editCategory.trim() || undefined,
    });

    showToast("Deck updated", "success");

    cancelEditing();
  }

  function handleDeleteDeck(deckId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deck? All cards inside it will also be deleted.",
    );

    if (!confirmed) return;

    deleteDeck(deckId);

    showToast("Deck deleted", "success");
  }

  return (
    <section>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Decks</h1>
          <p className="mt-2 text-slate-600">
            Manage flashcard decks for {username}.
          </p>
        </div>

        <p className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow">
          {userDecks.length} deck{userDecks.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow">
        <h2 className="text-xl font-semibold">Create deck</h2>

        <div className="mt-4 grid gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Deck title
            </label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Example: Chemistry"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Description
            </label>
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Example: Acids and bases"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Category
            </label>
            <input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="Example: Science"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
            />
          </div>

          <button
            onClick={handleAddDeck}
            className="w-fit rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700"
          >
            Add deck
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-xl bg-white p-4 shadow sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Search decks
          </label>
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by title, description, or category"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Sort decks
          </label>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A-Z</option>
            <option value="lastStudied">Last studied</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleDecks.map((deck) => {
          const isEditing = editingDeckId === deck.id;
          const cardCount = getDeckCardCount(deck.id);
          const dueCardCount = getDeckDueCardCount(deck.id);
          const mastery = getDeckMastery(deck.id);

          return (
            <article key={deck.id} className="rounded-xl bg-white p-5 shadow">
              {isEditing ? (
                <div className="grid gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Title
                    </label>
                    <input
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Description
                    </label>
                    <input
                      value={editDescription}
                      onChange={(event) =>
                        setEditDescription(event.target.value)
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Category
                    </label>
                    <input
                      value={editCategory}
                      onChange={(event) => setEditCategory(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={saveEditing}
                      className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                    >
                      Save
                    </button>

                    <button
                      onClick={cancelEditing}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-semibold">{deck.title}</h2>

                  {deck.description && (
                    <p className="mt-2 text-slate-600">{deck.description}</p>
                  )}

                  {deck.category && (
                    <p className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                      {deck.category}
                    </p>
                  )}

                  <div className="mt-4 grid gap-2 text-sm text-slate-500">
                    <p>Cards: {cardCount}</p>
                    <p>Due cards: {dueCardCount}</p>
                    <p>
                      Last studied:{" "}
                      {deck.lastStudiedAt
                        ? new Date(deck.lastStudiedAt).toLocaleDateString()
                        : "Never"}
                    </p>
                    <p>Estimated mastery: {mastery}%</p>
                  </div>

                  <p className="mt-4 text-xs text-slate-400">
                    Created: {new Date(deck.createdAt).toLocaleDateString()}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to={`/decks/${deck.id}`}
                      className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                    >
                      View cards
                    </Link>

                    <button
                      onClick={() => startEditing(deck.id)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeleteDeck(deck.id)}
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

      {visibleDecks.length === 0 && (
        <p className="mt-6 text-slate-500">
          No decks found. Create a new deck or change your search.
        </p>
      )}
    </section>
  );
}

export default DecksPage;
