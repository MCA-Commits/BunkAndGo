import React, { useMemo, useState } from 'react';

export default function GroupVoteRoom({ trip, onVoteItem, onProposeSpot }) {
  const [copied, setCopied] = useState(false);
  const [spotTitle, setSpotTitle] = useState('');
  const [spotCost, setSpotCost] = useState(150);
  const [spotDay, setSpotDay] = useState(1);

  const inviteCode = trip?.inviteCode || 'CT-ROOM';
  const inviteLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/planner?invite=${inviteCode}`
      : `/planner?invite=${inviteCode}`;

  const rankedItems = useMemo(() => {
    const items = [...(trip?.items || [])];
    return items.sort((a, b) => (b.votes || 0) - (a.votes || 0));
  }, [trip?.items]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePropose = async (e) => {
    e.preventDefault();
    if (!spotTitle.trim()) return;
    await onProposeSpot?.({
      title: spotTitle.trim(),
      category: 'SPOT',
      dayNumber: Number(spotDay) || 1,
      timeSlot: 'Afternoon',
      estimatedCost: Number(spotCost) || 0,
      notes: 'Proposed in Group Room',
    });
    setSpotTitle('');
    setSpotCost(150);
  };

  return (
    <div className="space-y-6">
      {/* Group Invite Link Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
              Group Trip Room
            </span>
            <h3 className="text-xl font-bold mt-2">
              Invite Your Squad ({trip?.groupSize || 1} Members)
            </h3>
            <p className="text-indigo-100 text-sm mt-1">
              Share this invite code or link so friends can join and vote on spots together.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-xl p-3 flex flex-wrap items-center gap-2 border border-white/20">
            <code className="text-sm font-mono font-bold px-2">{inviteCode}</code>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-lg bg-white text-indigo-700 font-semibold text-xs hover:bg-indigo-50 transition cursor-pointer"
            >
              {copied ? 'Copied!' : 'Copy Invite Link'}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Join our CampusTrail trip "${trip?.title}"! Vote on spots here: ${inviteLink}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs transition"
            >
              WhatsApp Share
            </a>
          </div>
        </div>
      </div>

      {/* Propose a Spot Form */}
      <form
        onSubmit={handlePropose}
        className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Propose a New Spot for Group Voting
          </label>
          <input
            type="text"
            value={spotTitle}
            onChange={(e) => setSpotTitle(e.target.value)}
            placeholder="e.g., Promenade Beach Sunrise, Rock Beach Cafe..."
            required
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="w-full sm:w-28">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Day</label>
          <select
            value={spotDay}
            onChange={(e) => setSpotDay(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            {Array.from({ length: Math.max(1, trip?.days || 1) }, (_, i) => i + 1).map(
              (d) => (
                <option key={d} value={d}>
                  Day {d}
                </option>
              )
            )}
          </select>
        </div>
        <div className="w-full sm:w-32">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Est. Cost (₹)
          </label>
          <input
            type="number"
            min={0}
            value={spotCost}
            onChange={(e) => setSpotCost(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition cursor-pointer"
        >
          + Propose Spot
        </button>
      </form>

      {/* Ranked Voting Board */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-bold text-slate-900">Spot Voting Leaderboard</h4>
          <span className="text-xs text-slate-500">
            {rankedItems.length} spots in pool
          </span>
        </div>

        {rankedItems.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No spots added yet. Propose one above!
          </p>
        ) : (
          <div className="space-y-3">
            {rankedItems.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h5 className="font-bold text-slate-900 truncate">
                        {item.title || item.place?.name}
                      </h5>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 font-medium">
                        Day {item.dayNumber}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {item.category} • Est. ₹
                      {(Number(item.estimatedCost) || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onVoteItem?.(item.id, 'down')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                    title="Downvote"
                  >
                    👎
                  </button>
                  <span className="min-w-[3rem] text-center font-bold text-indigo-700 text-sm">
                    {item.votes || 0} votes
                  </span>
                  <button
                    type="button"
                    onClick={() => onVoteItem?.(item.id, 'up')}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                    title="Upvote"
                  >
                    👍 Vote
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
