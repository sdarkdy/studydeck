import { useMemo } from 'react'

import { useStudyStore } from '../store/useStudyStore'

function getDateKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function getDisplayDate(dateKey: string) {
  const date = new Date(`${dateKey}T00:00:00`)

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function isSameDay(dateA: Date, dateB: Date) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  )
}

function isTomorrow(date: Date) {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  return isSameDay(date, tomorrow)
}

function isTodayOrEarlier(date: Date) {
  const now = new Date()

  return date.getTime() <= now.getTime()
}

function getLast30DaysChartData(reviewDates: string[]) {
  const today = new Date()

  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (29 - index))

    const dateKey = getDateKey(date)

    const count = reviewDates.filter((reviewDate) => {
      return getDateKey(new Date(reviewDate)) === dateKey
    }).length

    return {
      date: getDisplayDate(dateKey),
      cards: count,
    }
  })
}

function getStudyStreak(reviewDates: string[]) {
  const studiedDays = new Set(
    reviewDates.map((reviewDate) => getDateKey(new Date(reviewDate))),
  )

  let streak = 0
  const cursor = new Date()

  while (studiedDays.has(getDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

function StatsPage() {
  const username = useStudyStore((state) => state.username)
  const decks = useStudyStore((state) => state.decks)
  const cards = useStudyStore((state) => state.cards)
  const reviews = useStudyStore((state) => state.reviews)

  const userDecks = useMemo(() => {
    return decks.filter((deck) => deck.owner === username)
  }, [decks, username])

  const userCards = useMemo(() => {
    return cards.filter((card) => card.owner === username)
  }, [cards, username])

  const userReviews = useMemo(() => {
    return reviews.filter((review) => review.owner === username)
  }, [reviews, username])

  const totalDecks = userDecks.length
  const totalCards = userCards.length

  const dueTodayCards = userCards.filter((card) =>
    isTodayOrEarlier(new Date(card.dueDate)),
  )

  const dueTomorrowCards = userCards.filter((card) =>
    isTomorrow(new Date(card.dueDate)),
  )

  const newCards = userCards.filter((card) => card.lastReview === null)

  const reviewedCards = userCards.filter((card) => card.lastReview !== null)

  const matureCards = userCards.filter((card) => card.interval >= 21)

  const youngCards = userCards.filter(
    (card) => card.lastReview !== null && card.interval < 21,
  )

  const easyCards = userCards.filter((card) => card.difficulty === 'easy')
  const mediumCards = userCards.filter((card) => card.difficulty === 'medium')
  const hardCards = userCards.filter((card) => card.difficulty === 'hard')

  const againReviews = userReviews.filter((review) => review.rating === 'again')
  const hardReviews = userReviews.filter((review) => review.rating === 'hard')
  const goodReviews = userReviews.filter((review) => review.rating === 'good')
  const easyReviews = userReviews.filter((review) => review.rating === 'easy')

  const goodOrEasyReviews = userReviews.filter(
    (review) => review.rating === 'good' || review.rating === 'easy',
  )

  const retentionRate =
    userReviews.length === 0
      ? 0
      : Math.round((goodOrEasyReviews.length / userReviews.length) * 100)

  const reviewDates = userReviews.map((review) => review.reviewedAt)

  const studyStreak = getStudyStreak(reviewDates)

  const chartData = getLast30DaysChartData(reviewDates)

  const maxCardsInChart = Math.max(...chartData.map((day) => day.cards), 1)

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {}

    userCards.forEach((card) => {
      card.tags.forEach((tag) => {
        counts[tag] = (counts[tag] ?? 0) + 1
      })
    })

    return Object.entries(counts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
  }, [userCards])

  const lastStudiedDecks = userDecks
    .filter((deck) => deck.lastStudiedAt !== null)
    .sort((a, b) => {
      const aTime = new Date(a.lastStudiedAt ?? '').getTime()
      const bTime = new Date(b.lastStudiedAt ?? '').getTime()

      return bTime - aTime
    })

  const lastStudiedDate = lastStudiedDecks[0]?.lastStudiedAt ?? null

  const perDeckStats = userDecks.map((deck) => {
    const deckCards = userCards.filter((card) => card.deckId === deck.id)

    const deckReviews = userReviews.filter(
      (review) => review.deckId === deck.id,
    )

    const deckGoodOrEasyReviews = deckReviews.filter(
      (review) => review.rating === 'good' || review.rating === 'easy',
    )

    const deckRetentionRate =
      deckReviews.length === 0
        ? 0
        : Math.round((deckGoodOrEasyReviews.length / deckReviews.length) * 100)

    const deckDueCards = deckCards.filter((card) =>
      isTodayOrEarlier(new Date(card.dueDate)),
    )

    const deckNewCards = deckCards.filter((card) => card.lastReview === null)

    const deckReviewedCards = deckCards.filter(
      (card) => card.lastReview !== null,
    )

    const deckYoungCards = deckCards.filter(
      (card) => card.lastReview !== null && card.interval < 21,
    )

    const deckMatureCards = deckCards.filter((card) => card.interval >= 21)

    return {
      deck,
      totalCards: deckCards.length,
      dueCards: deckDueCards.length,
      newCards: deckNewCards.length,
      reviewedCards: deckReviewedCards.length,
      youngCards: deckYoungCards.length,
      matureCards: deckMatureCards.length,
      reviews: deckReviews.length,
      retentionRate: deckRetentionRate,
    }
  })

  return (
    <section>
      <h1 className="text-3xl font-bold">Stats</h1>

      <p className="mt-2 text-slate-600">
        Track your StudyDeck progress for {username}.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Total decks</p>
          <p className="mt-2 text-3xl font-bold">{totalDecks}</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Total cards</p>
          <p className="mt-2 text-3xl font-bold">{totalCards}</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Due today</p>
          <p className="mt-2 text-3xl font-bold">{dueTodayCards.length}</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Due tomorrow</p>
          <p className="mt-2 text-3xl font-bold">
            {dueTomorrowCards.length}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Reviews completed</p>
          <p className="mt-2 text-3xl font-bold">{userReviews.length}</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Study streak</p>
          <p className="mt-2 text-3xl font-bold">
            {studyStreak} day{studyStreak === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Retention rate</p>
          <p className="mt-2 text-3xl font-bold">{retentionRate}%</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Last studied</p>
          <p className="mt-2 text-lg font-bold">
            {lastStudiedDate
              ? new Date(lastStudiedDate).toLocaleDateString()
              : 'Never'}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow">
        <h2 className="text-2xl font-semibold">Cards studied per day</h2>
        <p className="mt-1 text-sm text-slate-500">Last 30 days</p>

        <div className="mt-6 flex h-72 items-end gap-2 overflow-x-auto rounded-lg bg-slate-50 p-4">
          {chartData.map((item) => {
            const heightPercent =
              item.cards === 0
                ? 0
                : Math.max((item.cards / maxCardsInChart) * 100, 8)

            return (
              <div
                key={item.date}
                className="flex min-w-10 flex-col items-center justify-end gap-2"
              >
                <div className="text-xs font-medium text-slate-500">
                  {item.cards}
                </div>

                <div className="flex h-48 items-end">
                  <div
                    className="w-6 rounded-t bg-slate-900"
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>

                <div className="text-[10px] text-slate-400">
                  {item.date}
                </div>
              </div>
            )
          })}
        </div>

        {userReviews.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">
            Study some cards first. The chart will start showing bars after
            you review cards.
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">Card maturity</h2>

          <div className="mt-4 grid gap-3">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">New cards</span>
              <span className="font-bold">{newCards.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Young cards</span>
              <span className="font-bold">{youngCards.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Mature cards</span>
              <span className="font-bold">{matureCards.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Reviewed cards</span>
              <span className="font-bold">{reviewedCards.length}</span>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Mature cards are cards with an interval of 21 days or more.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">Cards by difficulty</h2>

          <div className="mt-4 grid gap-3">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Easy</span>
              <span className="font-bold">{easyCards.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Medium</span>
              <span className="font-bold">{mediumCards.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Hard</span>
              <span className="font-bold">{hardCards.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">Review ratings</h2>

          <div className="mt-4 grid gap-3">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Again</span>
              <span className="font-bold">{againReviews.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Hard</span>
              <span className="font-bold">{hardReviews.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Good</span>
              <span className="font-bold">{goodReviews.length}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <span className="text-slate-600">Easy</span>
              <span className="font-bold">{easyReviews.length}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-semibold">Cards by tag</h2>

          {tagCounts.length === 0 ? (
            <p className="mt-3 text-slate-500">No tags yet.</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {tagCounts.map((item) => (
                <div
                  key={item.tag}
                  className="flex items-center justify-between rounded-lg bg-slate-50 p-4"
                >
                  <span className="text-slate-600">#{item.tag}</span>
                  <span className="font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow">
        <h2 className="text-2xl font-semibold">Per-deck stats</h2>

        {perDeckStats.length === 0 ? (
          <p className="mt-3 text-slate-500">No decks yet.</p>
        ) : (
          <div className="mt-4 grid gap-4">
            {perDeckStats.map((item) => (
              <article
                key={item.deck.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">
                      {item.deck.title}
                    </h3>

                    {item.deck.description && (
                      <p className="mt-1 text-sm text-slate-600">
                        {item.deck.description}
                      </p>
                    )}

                    {item.deck.category && (
                      <p className="mt-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {item.deck.category}
                      </p>
                    )}
                  </div>

                  <div className="text-sm text-slate-500">
                    Last studied:{' '}
                    {item.deck.lastStudiedAt
                      ? new Date(item.deck.lastStudiedAt).toLocaleDateString()
                      : 'Never'}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Total cards</p>
                    <p className="mt-1 text-2xl font-bold">
                      {item.totalCards}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Due cards</p>
                    <p className="mt-1 text-2xl font-bold">{item.dueCards}</p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">New cards</p>
                    <p className="mt-1 text-2xl font-bold">{item.newCards}</p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Reviewed cards</p>
                    <p className="mt-1 text-2xl font-bold">
                      {item.reviewedCards}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Young cards</p>
                    <p className="mt-1 text-2xl font-bold">
                      {item.youngCards}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Mature cards</p>
                    <p className="mt-1 text-2xl font-bold">
                      {item.matureCards}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Reviews</p>
                    <p className="mt-1 text-2xl font-bold">{item.reviews}</p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Retention</p>
                    <p className="mt-1 text-2xl font-bold">
                      {item.retentionRate}%
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {totalCards === 0 && (
        <div className="mt-6 rounded-xl bg-white p-6 text-center shadow">
          <h2 className="text-xl font-semibold">No study data yet</h2>

          <p className="mt-2 text-slate-600">
            Create decks and cards, then complete study sessions to generate
            useful statistics.
          </p>
        </div>
      )}
    </section>
  )
}

export default StatsPage