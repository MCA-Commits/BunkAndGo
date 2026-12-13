import crypto from 'crypto';

/**
 * CampusTrail Budget Split Ratios (locked blueprint):
 * 35% Stay, 30% Food, 20% Transport, 15% Spots
 */
export const BUDGET_RATIOS = {
  STAY: 0.35,
  RESTAURANT: 0.3,
  TRANSPORT: 0.2,
  SPOT: 0.15,
};

/**
 * Calculate per-category budget allocation from total budget.
 * @param {number} totalBudget
 * @returns {{ stay: number, food: number, transport: number, spots: number, total: number }}
 */
export function calculateBudgetSplit(totalBudget) {
  const safeTotal = Math.max(0, Number(totalBudget) || 0);
  return {
    total: Math.round(safeTotal),
    stay: Math.round(safeTotal * BUDGET_RATIOS.STAY),
    food: Math.round(safeTotal * BUDGET_RATIOS.RESTAURANT),
    transport: Math.round(safeTotal * BUDGET_RATIOS.TRANSPORT),
    spots: Math.round(safeTotal * BUDGET_RATIOS.SPOT),
  };
}

/**
 * Generate a short, shareable group invite code (e.g. CT-8F3A9C).
 * @returns {string}
 */
export function generateInviteCode() {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CT-${token}`;
}

/**
 * Compute per-member balances and minimum-transaction "Who owes whom" settlements.
 *
 * @param {Array<{ id?: string, amount: number, paidByName?: string, paidBy?: string, splitAmong?: string[] }>} expenses
 * @param {string[]} fallbackMembers
 * @returns {{
 *   totalSpent: number,
 *   balances: Array<{ member: string, paid: number, share: number, net: number }>,
 *   settlements: Array<{ from: string, to: string, amount: number }>
 * }}
 */
export function calculateSettlements(expenses = [], fallbackMembers = []) {
  const memberSet = new Set(
    (fallbackMembers || []).map((m) => String(m).trim()).filter(Boolean)
  );

  for (const exp of expenses) {
    const payer = (exp.paidByName || exp.paidBy || '').trim();
    if (payer) memberSet.add(payer);
    if (Array.isArray(exp.splitAmong)) {
      for (const m of exp.splitAmong) {
        const clean = String(m).trim();
        if (clean) memberSet.add(clean);
      }
    }
  }

  const members = Array.from(memberSet);
  if (members.length === 0 || expenses.length === 0) {
    return {
      totalSpent: 0,
      balances: members.map((m) => ({ member: m, paid: 0, share: 0, net: 0 })),
      settlements: [],
    };
  }

  const paidMap = Object.fromEntries(members.map((m) => [m, 0]));
  const shareMap = Object.fromEntries(members.map((m) => [m, 0]));
  let totalSpent = 0;

  for (const exp of expenses) {
    const amount = Number(exp.amount) || 0;
    if (amount <= 0) continue;

    const payer = (exp.paidByName || exp.paidBy || members[0]).trim();
    const participants =
      Array.isArray(exp.splitAmong) && exp.splitAmong.length > 0
        ? exp.splitAmong.map((m) => String(m).trim()).filter(Boolean)
        : members;

    if (participants.length === 0) continue;

    totalSpent += amount;
    paidMap[payer] = (paidMap[payer] || 0) + amount;

    const perPersonShare = amount / participants.length;
    for (const participant of participants) {
      shareMap[participant] = (shareMap[participant] || 0) + perPersonShare;
    }
  }

  const balances = members.map((member) => {
    const paid = Number((paidMap[member] || 0).toFixed(2));
    const share = Number((shareMap[member] || 0).toFixed(2));
    const net = Number((paid - share).toFixed(2));
    return { member, paid, share, net };
  });

  // Greedy min-cash-flow settlement
  const creditors = balances
    .filter((b) => b.net > 0.01)
    .map((b) => ({ member: b.member, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const debtors = balances
    .filter((b) => b.net < -0.01)
    .map((b) => ({ member: b.member, amount: Math.abs(b.net) }))
    .sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transfer = Math.min(debtor.amount, creditor.amount);

    if (transfer > 0.01) {
      settlements.push({
        from: debtor.member,
        to: creditor.member,
        amount: Math.round(transfer),
      });
    }

    debtor.amount -= transfer;
    creditor.amount -= transfer;

    if (debtor.amount <= 0.01) i += 1;
    if (creditor.amount <= 0.01) j += 1;
  }

  return {
    totalSpent: Math.round(totalSpent),
    balances,
    settlements,
  };
}
