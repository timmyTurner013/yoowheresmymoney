"use client";

import Link from "next/link";
import { Entry } from "@/lib/types";
import { relativeDate } from "@/lib/money";
import { formatAmount } from "@/lib/currencies";

interface EntryRowProps {
  entry: Entry;
  currencyCode: string;
  showFullDate?: boolean;
}

// Maps category name to CSS class suffix
function categoryClass(category: string): string {
  const map: Record<string, string> = {
    Food: "food",
    Transport: "transport",
    Groceries: "groceries",
    Health: "health",
    Entertainment: "entertainment",
    Shopping: "shopping",
    Bills: "bills",
    Income: "income",
  };
  return map[category] ?? "other";
}

export default function EntryRow({ entry, currencyCode, showFullDate }: EntryRowProps) {
  const catClass = categoryClass(entry.category);
  const sign = entry.type === "expense" ? "-" : "+";
  const amountText = `${sign}${formatAmount(entry.amount, currencyCode)}`;
  const dateLabel = showFullDate
    ? new Date(entry.entryDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : relativeDate(entry.entryDate);

  return (
    <Link href={`/edit/${entry.id}`} className={`entry tint-${catClass}`}>
      <div className="entry-main">
        <span className="entry-name">{entry.description}</span>
        <span className={`entry-amount ${entry.type}`}>{amountText}</span>
      </div>
      <div className="entry-meta">
        <span>{dateLabel}</span>
        <span className={`cat-pill pill-${catClass}`}>
          {entry.category.toLowerCase()}
        </span>
      </div>
    </Link>
  );
}
