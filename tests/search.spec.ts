import { test, expect } from "@playwright/test";
import { resetData, insertTx } from "./helpers";

// 流水搜索/筛选 —— 对应 docs/测试用例.md TC-S 组

function ymd(d: Date): string {
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
}
const TODAY = ymd(new Date());
const LAST_MONTH = ymd(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15));

test.describe("流水搜索", () => {
  test.beforeEach(() => resetData());

  test("TC-S1 首页入口进入,关键词同时命中备注与商户", async ({ page }) => {
    insertTx({ amountCents: 3500, category: "餐饮", date: TODAY, note: "星巴克咖啡" });
    insertTx({ amountCents: 1200, category: "购物", date: TODAY, merchant: "星巴克烘焙工坊" });
    insertTx({ amountCents: 400, category: "交通", date: TODAY, note: "地铁" });

    await page.goto("/");
    await page.getByRole("link", { name: "搜索" }).click();
    await page.waitForURL("/search");
    await page.getByLabel("搜索关键词").fill("星巴克");
    await page.getByRole("button", { name: "搜索", exact: true }).click();
    await page.waitForURL(/q=/);

    await expect(page.getByText("星巴克咖啡")).toBeVisible();
    await expect(page.getByText("星巴克烘焙工坊")).toBeVisible();
    await expect(page.getByText("地铁")).not.toBeVisible();
    await expect(page.getByText("共 2 笔")).toBeVisible();
    await expect(page.getByText("支出合计")).toBeVisible();
    await expect(page.getByText("¥47.00").first()).toBeVisible();
  });

  test("TC-S2 关键词命中分类名时,该分类下的账目一并命中", async ({ page }) => {
    insertTx({ amountCents: 2000, category: "餐饮", date: TODAY, note: "午饭" });
    insertTx({ amountCents: 800, category: "交通", date: TODAY, note: "打车" });

    await page.goto("/search?q=餐饮");
    await expect(page.getByText("午饭")).toBeVisible();
    await expect(page.getByText("打车")).not.toBeVisible();
  });

  test("TC-S3 类型筛选:只看收入", async ({ page }) => {
    insertTx({ amountCents: 5000, category: "餐饮", date: TODAY, note: "聚餐" });
    insertTx({ type: "income", amountCents: 1200000, category: "工资", date: TODAY, note: "本月工资" });

    await page.goto("/search");
    await page.getByRole("button", { name: "收入", exact: true }).click();
    await page.waitForURL(/type=income/);

    await expect(page.getByText("本月工资")).toBeVisible();
    await expect(page.getByText("聚餐")).not.toBeVisible();
    await expect(page.getByText("收入合计")).toBeVisible();
  });

  test("TC-S4 分类下拉筛选只显示该分类", async ({ page }) => {
    insertTx({ amountCents: 2000, category: "餐饮", date: TODAY, note: "早饭" });
    insertTx({ amountCents: 900, category: "交通", date: TODAY, note: "公交" });

    await page.goto("/search");
    await page.getByLabel("按分类筛选").selectOption({ label: "🚇 交通" });
    await page.waitForURL(/cat=/);

    await expect(page.getByText("公交")).toBeVisible();
    await expect(page.getByText("早饭")).not.toBeVisible();
  });

  test("TC-S5 搜索覆盖全历史(跨月);无结果显示空状态", async ({ page }) => {
    insertTx({ amountCents: 150000, category: "居住", date: LAST_MONTH, note: "上月房租" });

    await page.goto("/");
    await expect(page.getByText("上月房租")).not.toBeVisible(); // 首页只看本月

    await page.goto("/search?q=房租");
    await expect(page.getByText("上月房租")).toBeVisible(); // 搜索不受月份限制

    await page.getByLabel("搜索关键词").fill("不存在的关键词XYZ");
    await page.getByRole("button", { name: "搜索", exact: true }).click();
    await expect(page.getByText("没有找到匹配的账目")).toBeVisible();
  });
});
