"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = { id: number; name: string; type: string; icon: string | null };

const TYPE_CHIPS = [
  { key: "", label: "全部" },
  { key: "expense", label: "支出" },
  { key: "income", label: "收入" },
  { key: "transfer", label: "转账" },
] as const;

// 搜索工具条:关键词 + 类型 chips + 分类下拉。状态全部进 URL(可回退/可分享),结果由服务端查询
export default function SearchBar({
  q,
  type,
  cat,
  categories,
}: {
  q: string;
  type: string;
  cat: string;
  categories: Category[];
}) {
  const router = useRouter();
  const [kw, setKw] = useState(q);

  function apply(next: Partial<{ q: string; type: string; cat: string }>) {
    const v = { q: kw.trim(), type, cat, ...next };
    const p = new URLSearchParams();
    if (v.q) p.set("q", v.q);
    if (v.type) p.set("type", v.type);
    if (v.cat) p.set("cat", v.cat);
    const qs = p.toString();
    router.replace(qs ? `/search?${qs}` : "/search");
  }

  return (
    <section className="flex flex-col gap-2.5 rounded-2xl bg-white p-3 border border-neutral-200 dark:border-neutral-800 dark:bg-neutral-900">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          apply({});
        }}
      >
        <input
          type="search"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
          placeholder="搜索备注 / 商户 / 分类"
          aria-label="搜索关键词"
          className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-emerald-700 dark:border-neutral-700"
        />
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
        >
          搜索
        </button>
      </form>

      <div className="flex items-center gap-1.5">
        {TYPE_CHIPS.map((c) => (
          <button
            key={c.key}
            onClick={() => apply({ type: c.key })}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              type === c.key
                ? "bg-emerald-700 text-white"
                : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            }`}
          >
            {c.label}
          </button>
        ))}
        <select
          value={cat}
          onChange={(e) => apply({ cat: e.target.value })}
          aria-label="按分类筛选"
          className="ml-auto max-w-[40%] rounded-lg border border-neutral-200 bg-transparent px-2 py-1 text-xs dark:border-neutral-700"
        >
          <option value="">全部分类</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
