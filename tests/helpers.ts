import Database from "better-sqlite3";

// 直接操作测试库,用于用例间清理数据(服务端开了 WAL,可并发访问)
export function resetData() {
  const db = new Database("data/test.db");
  db.exec("delete from transactions; delete from merchant_rules; delete from budgets; delete from recurring;");
  db.close();
}

export function countRows(table: "transactions" | "merchant_rules"): number {
  const db = new Database("data/test.db");
  const n = (db.prepare(`select count(*) c from ${table}`).get() as { c: number }).c;
  db.close();
  return n;
}

// 直接向测试库插入一条流水(搜索等用例需要跨月/多条数据,走 UI 太慢)
export function insertTx(t: {
  type?: "expense" | "income" | "transfer";
  amountCents: number;
  category?: string; // 分类名,自动查 id;不传则为空
  date: string; // YYYY-MM-DD
  merchant?: string;
  note?: string;
}) {
  const db = new Database("data/test.db");
  const catId = t.category
    ? ((db.prepare("select id from categories where name = ?").get(t.category) as { id: number } | undefined)?.id ?? null)
    : null;
  db.prepare(
    "insert into transactions (type, amount_cents, category_id, date, merchant, note, source) values (?, ?, ?, ?, ?, ?, 'manual')",
  ).run(t.type ?? "expense", t.amountCents, catId, t.date, t.merchant ?? null, t.note ?? null);
  db.close();
}

// 1x1 透明 PNG,作为 OCR mock 模式的上传样例
export const FAKE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
