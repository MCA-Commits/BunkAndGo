import React, { useState } from 'react';

export default function BillSplitter({
  expenseData,
  initialMembers = ['You', 'Friend 1', 'Friend 2'],
  onAddExpense,
  onDeleteExpense,
}) {
  const [members, setMembers] = useState(initialMembers);
  const [newMember, setNewMember] = useState('');
  const [form, setForm] = useState({
    title: '',
    amount: '',
    paidByName: initialMembers[0] || 'You',
    category: 'FOOD',
    splitAmong: initialMembers,
  });

  const expenses = expenseData?.expenses || [];
  const settlements = expenseData?.settlements || [];
  const balances = expenseData?.balances || [];
  const totalSpent = expenseData?.totalSpent || 0;

  const handleAddMember = (e) => {
    e.preventDefault();
    const clean = newMember.trim();
    if (!clean || members.includes(clean)) return;
    const updated = [...members, clean];
    setMembers(updated);
    setForm((prev) => ({
      ...prev,
      splitAmong: [...prev.splitAmong, clean],
    }));
    setNewMember('');
  };

  const toggleSplitMember = (name) => {
    setForm((prev) => {
      const exists = prev.splitAmong.includes(name);
      const next = exists
        ? prev.splitAmong.filter((m) => m !== name)
        : [...prev.splitAmong, name];
      return { ...prev, splitAmong: next };
    });
  };

  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !amount || amount <= 0) return;

    await onAddExpense?.({
      title: form.title.trim(),
      amount,
      paidByName: form.paidByName,
      category: form.category,
      splitAmong: form.splitAmong.length > 0 ? form.splitAmong : members,
    });

    setForm((prev) => ({
      ...prev,
      title: '',
      amount: '',
    }));
  };

  return (
    <div className="space-y-6">
      {/* Squad Members Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            Trip Squad Members ({members.length})
          </h3>
          <span className="text-xs font-semibold text-indigo-600">
            Total Group Spend: ₹{totalSpent.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {members.map((m) => (
            <span
              key={m}
              className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200"
            >
              {m}
            </span>
          ))}
        </div>

        <form onSubmit={handleAddMember} className="flex gap-2 max-w-sm pt-1">
          <input
            type="text"
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            placeholder="Add friend's name..."
            className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            + Add
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Expense Form */}
        <form
          onSubmit={handleSubmitExpense}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h4 className="text-lg font-bold text-slate-900">Add Group Expense</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Expense Description
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Pondy Bike Rental, Lunch at Murugan Idli"
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                min={1}
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                placeholder="1200"
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Paid By
              </label>
              <select
                value={form.paidByName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, paidByName: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {members.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="FOOD">Food</option>
                <option value="STAY">Stay</option>
                <option value="TRANSPORT">Transport</option>
                <option value="SPOT">Entry / Spots</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Split Equally Among
            </label>
            <div className="flex flex-wrap gap-2">
              {members.map((m) => {
                const checked = form.splitAmong.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleSplitMember(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      checked
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-600 border-slate-300'
                    }`}
                  >
                    {checked ? '✓ ' : ''}
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition cursor-pointer"
          >
            Add Expense &amp; Split Bill
          </button>
        </form>

        {/* "Who Owes Whom" Settlement Panel */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h4 className="text-lg font-bold text-slate-900">Who Owes Whom</h4>
            <p className="text-xs text-slate-500">
              Minimum transfers needed to settle all group bills cleanly.
            </p>
          </div>

          {settlements.length === 0 ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-700 font-medium">
              All settled up! No pending dues.
            </div>
          ) : (
            <div className="space-y-2.5">
              {settlements.map((s, idx) => (
                <div
                  key={`${s.from}-${s.to}-${idx}`}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50 border border-amber-200"
                >
                  <div className="text-sm font-semibold text-slate-800">
                    <span className="text-rose-600">{s.from}</span>
                    <span className="mx-2 text-slate-400">→</span>
                    <span className="text-emerald-700">{s.to}</span>
                  </div>
                  <span className="font-bold text-slate-900 text-sm">
                    ₹{s.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}

          {balances.length > 0 && (
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <h5 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Net Balances
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {balances.map((b) => (
                  <div
                    key={b.member}
                    className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                  >
                    <span className="font-semibold text-slate-700">{b.member}</span>
                    <span
                      className={`font-bold ${
                        b.net > 0
                          ? 'text-emerald-600'
                          : b.net < 0
                          ? 'text-rose-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {b.net > 0
                        ? `+₹${Math.round(b.net)}`
                        : b.net < 0
                        ? `-₹${Math.round(Math.abs(b.net))}`
                        : '₹0'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expense History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <h4 className="text-base font-bold text-slate-900">
          Expense History ({expenses.length})
        </h4>
        {expenses.length === 0 ? (
          <p className="text-sm text-slate-500">No expenses logged yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm text-slate-900">{exp.title}</p>
                  <p className="text-xs text-slate-500">
                    Paid by <span className="font-medium">{exp.paidByName}</span> • Split
                    among{' '}
                    {Array.isArray(exp.splitAmong) && exp.splitAmong.length > 0
                      ? exp.splitAmong.join(', ')
                      : 'Everyone'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900 text-sm">
                    ₹{Number(exp.amount).toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense?.(exp.id)}
                    className="text-xs text-rose-600 hover:text-rose-800 font-medium cursor-pointer"
                  >
                    Delete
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
