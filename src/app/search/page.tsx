import Link from "next/link";
import { and, desc, eq, inArray, like, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { accounts, categories, transactions } from "@/db/schema";
import { formatCents } from "@/lib/money";
import TransactionList from "@/components/TransactionList";
import SearchBar from "@/components/SearchBar";

export const dynamic = "force-dynamic";

const TYPES = new Set(["expense", "income", "transfer"]);
const LIMIT = 200;

// 流水搜索/筛选(需求文档 §2.2):关键词匹配备注/商户/分类名,类型 + 分类筛选。
// 范围是全部历史账目(首页只看单月),结果复用 TransactionList,批量操作同样可用。
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; cat?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 50);
  const type = TYPES.has(sp.type ?? "") ? (sp.type as "expense" | "income" | "transfer") : "";
  const catId = /^\d+$/.test(sp.cat ?? "") ? Number(sp.cat) : 0;
  const hasQuery = Boolean(q || type || catId);

  const [cats, accts] = await Promise.all([
    db.select().from(categories),
    db.select().from(accounts),
  ]);

  let rows: (typeof transactions.$inferSelect)[] = [];
  if (hasQuery) {
    const conds: SQL[] = [];
    if (q) {
      const kw = `%${q}%`;
      // 分类名命中 → 该分类下全部流水也算命中(搜"餐饮"即看到所有餐饮账目)
      const matchedCatIds = cats.filter((c) => c.name.includes(q)).map((c) => c.id);
      const parts: SQL[] = [like(transactions.note, kw), like(transactions.merchant, kw)];
      if (matchedCatIds.length > 0) parts.push(inArray(transactions.categoryId, matchedCatIds));
      conds.push(or(...parts)!);
    }
    if (type) conds.push(eq(transactions.type, type));
    if (catId) conds.push(eq(transactions.categoryId, catId));
    rows = await db
      .select()
      .from(transactions)
      .where(and(...conds))
      .orderBy(desc(transactions.date), desc(transactions.id))
      .limit(LIMIT);
  }

  let expense = 0;
  let income = 0;
  for (const t of rows) {
    if (t.type === "expense") expense += t.amountCents;
    if (t.type === "income") income += t.amountCents;
  }

  const card =
    "rounded-2xl bg-white p-4 border border-neutral-200 dark:border-neutral-800 dark:bg-neutral-900";

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-3 px-4 py-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-xl text-neutral-400">‹</Link>
        <h1 className="font-bold">搜索流水</h1>
      </div>

      <SearchBar q={q} type={type} cat={catId ? String(catId) : ""} categories={cats} />

      {!hasQuery ? (
        <section className={card}>
          <p className="text-sm text-neutral-500">
            输入关键词或选择筛选条件。搜索范围是全部历史账目,关键词可匹配备注、商户和分类名。
          </p>
        </section>
      ) : rows.length === 0 ? (
        <section className={card}>
          <p className="text-sm text-neutral-500">没有找到匹配的账目,换个关键词或放宽筛选试试。</p>
        </section>
      ) : (
        <>
          {(expense > 0 || income > 0 || rows.length === LIMIT) && (
            <p className="px-1 text-xs text-neutral-500 tabular-nums">
              {expense > 0 && <>支出合计 <b className="text-neutral-900 dark:text-neutral-100">{formatCents(expense)}</b></>}
              {expense > 0 && income > 0 && " · "}
              {income > 0 && <>收入合计 <b className="text-neutral-900 dark:text-neutral-100">{formatCents(income)}</b></>}
              {rows.length === LIMIT && <> · 仅显示前 {LIMIT} 条</>}
            </p>
          )}
          <TransactionList rows={rows} categories={cats} accounts={accts} />
        </>
      )}
    </div>
  );
}
