import type {
  InventoryItem,
  InventoryItemId,
  PattupettiWallet,
  ShopItemDef,
  TimeOfDay,
  WalletTransaction,
} from '../types/game';
import { makeInventoryItem } from '../data/items';

export const CREDIT_AUDIT_INTERVAL_SECONDS = 60;

export function createInitialWallet(initialMoney = 40): PattupettiWallet {
  return {
    currentMoney: initialMoney,
    moneyEarned: 0,
    moneySpent: 0,
    outstandingCredit: 0,
    history: [
      {
        id: 1,
        kind: 'earned',
        amount: initialMoney,
        label: 'Starting Pattupetti Savings',
        timeLabel: 'Day 1 • Morning',
      },
    ],
    nextTxId: 2,
  };
}

function appendTx(
  wallet: PattupettiWallet,
  tx: Omit<WalletTransaction, 'id' | 'timeLabel'>,
  dayNumber: number,
  timeOfDay: TimeOfDay,
): PattupettiWallet {
  const timeWord =
    timeOfDay === 'day' ? 'Morning' : timeOfDay === 'evening' ? 'Evening' : 'Night';
  const entry: WalletTransaction = {
    id: wallet.nextTxId,
    kind: tx.kind,
    amount: tx.amount,
    label: tx.label,
    timeLabel: `Day ${dayNumber} • ${timeWord}`,
  };
  return {
    ...wallet,
    history: [entry, ...wallet.history].slice(0, 14),
    nextTxId: wallet.nextTxId + 1,
  };
}

export function recordEarnings(
  wallet: PattupettiWallet,
  amount: number,
  label: string,
  dayNumber: number,
  timeOfDay: TimeOfDay,
): PattupettiWallet {
  if (amount <= 0) return wallet;
  return appendTx(
    {
      ...wallet,
      currentMoney: wallet.currentMoney + amount,
      moneyEarned: wallet.moneyEarned + amount,
    },
    { kind: 'earned', amount, label },
    dayNumber,
    timeOfDay,
  );
}

export function spendCash(
  wallet: PattupettiWallet,
  amount: number,
  label: string,
  dayNumber: number,
  timeOfDay: TimeOfDay,
): { readonly ok: boolean; readonly wallet: PattupettiWallet; readonly reason?: string } {
  if (amount <= 0) return { ok: true, wallet };
  if (wallet.currentMoney < amount) {
    return {
      ok: false,
      wallet,
      reason: `Insufficient cash (need ₹${amount}, have ₹${wallet.currentMoney}).`,
    };
  }
  return {
    ok: true,
    wallet: appendTx(
      {
        ...wallet,
        currentMoney: wallet.currentMoney - amount,
        moneySpent: wallet.moneySpent + amount,
      },
      { kind: 'spent', amount, label },
      dayNumber,
      timeOfDay,
    ),
  };
}

export function canPurchaseShopItem(
  wallet: PattupettiWallet,
  item: ShopItemDef,
  useCredit: boolean,
): { readonly ok: boolean; readonly reason?: string } {
  if (useCredit) {
    if (!item.supportsCredit) {
      return { ok: false, reason: `${item.name} is cash-only — Kadam is not allowed!` };
    }
    return { ok: true };
  }
  if (wallet.currentMoney < item.price) {
    return {
      ok: false,
      reason: item.supportsCredit
        ? `Insufficient cash (need ₹${item.price}, have ₹${wallet.currentMoney}). Use Kadam Credit instead!`
        : `Insufficient cash (need ₹${item.price}, have ₹${wallet.currentMoney}). Cash only!`,
    };
  }
  return { ok: true };
}

export function applyShopPurchase(
  wallet: PattupettiWallet,
  item: ShopItemDef,
  useCredit: boolean,
  dayNumber: number,
  timeOfDay: TimeOfDay,
): { readonly ok: boolean; readonly wallet: PattupettiWallet; readonly reason?: string } {
  const check = canPurchaseShopItem(wallet, item, useCredit);
  if (!check.ok) {
    return { ok: false, wallet, reason: check.reason };
  }

  if (useCredit) {
    return {
      ok: true,
      wallet: appendTx(
        {
          ...wallet,
          outstandingCredit: wallet.outstandingCredit + item.price,
        },
        { kind: 'credit_taken', amount: item.price, label: `${item.name} (Kadam)` },
        dayNumber,
        timeOfDay,
      ),
    };
  }

  return {
    ok: true,
    wallet: appendTx(
      {
        ...wallet,
        currentMoney: wallet.currentMoney - item.price,
        moneySpent: wallet.moneySpent + item.price,
      },
      { kind: 'spent', amount: item.price, label: item.name },
      dayNumber,
      timeOfDay,
    ),
  };
}

export function repayCreditAmount(
  wallet: PattupettiWallet,
  requestedAmount: number | 'all',
  dayNumber: number,
  timeOfDay: TimeOfDay,
): {
  readonly ok: boolean;
  readonly paidAmount: number;
  readonly clearedAll: boolean;
  readonly wallet: PattupettiWallet;
  readonly reason?: string;
} {
  if (wallet.outstandingCredit <= 0) {
    return {
      ok: false,
      paidAmount: 0,
      clearedAll: false,
      wallet,
      reason: 'No outstanding Kadam balance to pay.',
    };
  }

  const targetPay =
    requestedAmount === 'all'
      ? wallet.outstandingCredit
      : Math.min(wallet.outstandingCredit, Math.max(0, Math.round(requestedAmount)));

  if (targetPay <= 0) {
    return { ok: false, paidAmount: 0, clearedAll: false, wallet };
  }

  if (wallet.currentMoney < targetPay) {
    return {
      ok: false,
      paidAmount: 0,
      clearedAll: false,
      wallet,
      reason: `Need ₹${targetPay} in Pattupetti (you have ₹${wallet.currentMoney}).`,
    };
  }

  const nextCredit = wallet.outstandingCredit - targetPay;
  return {
    ok: true,
    paidAmount: targetPay,
    clearedAll: nextCredit === 0,
    wallet: appendTx(
      {
        ...wallet,
        currentMoney: wallet.currentMoney - targetPay,
        moneySpent: wallet.moneySpent + targetPay,
        outstandingCredit: nextCredit,
      },
      {
        kind: 'credit_repaid',
        amount: targetPay,
        label: nextCredit === 0 ? 'Kadam Cleared in Full' : 'Kadam Installment Paid',
      },
      dayNumber,
      timeOfDay,
    ),
  };
}

export function addItemToInventory(
  inventory: readonly InventoryItem[],
  itemId: InventoryItemId,
  quantity = 1,
): readonly InventoryItem[] {
  const existing = inventory.find((item) => item.id === itemId);
  if (!existing) {
    return [...inventory, makeInventoryItem(itemId, quantity)];
  }
  return inventory.map((item) =>
    item.id === itemId ? { ...item, quantity: item.quantity + quantity } : item,
  );
}

export function consumeItemFromInventory(
  inventory: readonly InventoryItem[],
  itemId: InventoryItemId,
  quantity = 1,
): readonly InventoryItem[] {
  return inventory
    .map((item) =>
      item.id === itemId ? { ...item, quantity: Math.max(0, item.quantity - quantity) } : item,
    )
    .filter((item) => item.quantity > 0);
}
