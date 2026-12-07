import { CURRENCY, expenses, monthlyBudget } from "../data/expenses.data.js";

export const calculateTotalExpenses = (expensesList = expenses) => {
  const totalExpenses = expensesList.reduce((sum, item) => sum + item.amount, 0);

  return {
    currency: CURRENCY,
    totalExpenses,
    recordCount: expensesList.length
  };
};

export const calculateCategoryExpenses = (category, expensesList = expenses) => {
  const normalizedCategory = String(category ?? "").trim().toLowerCase();

  if (!normalizedCategory) {
    return {
      found: false,
      category: "",
      currency: CURRENCY,
      total: 0,
      count: 0,
      message: "Category name cannot be empty."
    };
  }

  const matching = expensesList.filter(
    (item) => item.category.trim().toLowerCase() === normalizedCategory
  );

  if (matching.length === 0) {
    return {
      found: false,
      category: normalizedCategory,
      currency: CURRENCY,
      total: 0,
      count: 0,
      message: `No recorded expenses found for category "${normalizedCategory}".`
    };
  }

  const total = matching.reduce((sum, item) => sum + item.amount, 0);

  return {
    found: true,
    category: normalizedCategory,
    currency: CURRENCY,
    total,
    count: matching.length
  };
};

export const calculateExpenseBreakdown = (expensesList = expenses) => {
  const grouped = expensesList.reduce((acc, item) => {
    const key = item.category.trim().toLowerCase();
    acc[key] = (acc[key] ?? 0) + item.amount;
    return acc;
  }, {});

  const totalExpenses = Object.values(grouped).reduce((sum, val) => sum + val, 0);

  const categories = Object.entries(grouped)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenses > 0 ? Number(((amount / totalExpenses) * 100).toFixed(2)) : 0
    }))
    .sort((a, b) => b.amount - a.amount);

  const highestCategory = categories.length > 0
    ? { category: categories[0].category, amount: categories[0].amount }
    : null;

  return {
    currency: CURRENCY,
    totalExpenses,
    breakdown: grouped,
    categories,
    highestCategory
  };
};

export const calculateBudgetStatus = (
  proposedAmount = undefined,
  expensesList = expenses,
  budget = monthlyBudget
) => {
  const { totalExpenses } = calculateTotalExpenses(expensesList);
  const remainingBudget = budget - totalExpenses;
  const isOverBudget = remainingBudget < 0;
  const overBudgetBy = isOverBudget ? Math.abs(remainingBudget) : 0;

  const status = {
    currency: CURRENCY,
    monthlyBudget: budget,
    totalExpenses,
    remainingBudget,
    isOverBudget,
    overBudgetBy
  };

  if (typeof proposedAmount === "number") {
    if (!Number.isFinite(proposedAmount) || proposedAmount < 0) {
      throw new Error("proposedAmount must be a non-negative finite number.");
    }

    const projectedTotal = totalExpenses + proposedAmount;
    const projectedRemaining = budget - projectedTotal;
    const canAffordProposed = projectedRemaining >= 0;
    const exceedsBudgetBy = canAffordProposed ? 0 : Math.abs(projectedRemaining);

    return {
      ...status,
      proposedAmount,
      projectedTotal,
      projectedRemaining,
      canAffordProposed,
      exceedsBudgetBy
    };
  }

  return status;
};

export const addExpenseRecord = (
  { category, amount },
  { isAuthorized = false, expensesList = expenses } = {}
) => {
  if (isAuthorized !== true) {
    return {
      added: false,
      authorized: false,
      currency: CURRENCY,
      message:
        "Explicit user authorization is required before modifying in-memory expenses. Send authorizeExpenseWrite: true to confirm. Note: changes reset on server restart."
    };
  }

  const normalizedCategory = String(category ?? "").trim().toLowerCase();
  if (!normalizedCategory) {
    throw new Error("Category must be a non-empty string.");
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be a positive finite number.");
  }

  const nextId = expensesList.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
  const newExpense = {
    id: nextId,
    category: normalizedCategory,
    amount
  };

  expensesList.push(newExpense);

  return {
    added: true,
    authorized: true,
    currency: CURRENCY,
    expense: newExpense,
    note: "Expense added to in-memory records. Changes reset on server restart."
  };
};
