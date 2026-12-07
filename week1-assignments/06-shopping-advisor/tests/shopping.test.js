import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateBundleCost,
  checkProductStock,
  filterProducts,
  parseRamGB,
  searchProductByName
} from "../src/services/catalogueService.js";
import {
  calculateBundleCostTool,
  checkStockTool,
  filterProductsTool,
  searchProductTool
} from "../src/tools/shopping.tools.js";

test("parseRamGB parses valid RAM strings and returns null for missing values", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB(" 8 gb "), 8);
  assert.equal(parseRamGB(undefined), null);
  assert.equal(parseRamGB("invalid"), null);
});

test("searchProductByName handles exact, normalized, and unknown products", () => {
  const macbook = searchProductByName("  macbook air ");
  assert.equal(macbook.found, true);
  assert.equal(macbook.product.price, 90000);
  assert.equal(macbook.product.inStock, true);

  const missing = searchProductByName("HP Pavilion");
  assert.equal(missing.found, false);
});

test("filterProducts enforces inclusive maxPrice, minRamGB, and includes stock metadata", () => {
  const laptopsUnder60k = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.equal(laptopsUnder60k.count, 3);
  assert.deepEqual(
    laptopsUnder60k.products.map((p) => p.name),
    ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]
  );

  const laptops16gbUnder60k = filterProducts({
    category: "laptop",
    maxPrice: 60000,
    minRamGB: 16
  });
  assert.equal(laptops16gbUnder60k.count, 2);
  const asus = laptops16gbUnder60k.products.find((p) => p.name === "ASUS Vivobook");
  const dell = laptops16gbUnder60k.products.find((p) => p.name === "Dell Inspiron");
  assert.equal(asus.inStock, true);
  assert.equal(dell.inStock, false);
  assert.equal(dell.stock, 0);

  const laptops32gb = filterProducts({ category: "laptop", minRamGB: 32 });
  assert.equal(laptops32gb.count, 0);

  const accessoriesWithRamFilter = filterProducts({ category: "accessories", minRamGB: 8 });
  assert.equal(accessoriesWithRamFilter.count, 0);
});

test("checkProductStock reports out_of_stock for Dell Inspiron and in_stock for ASUS Vivobook", () => {
  const dellStock = checkProductStock("Dell Inspiron");
  assert.equal(dellStock.found, true);
  assert.equal(dellStock.available, false);
  assert.equal(dellStock.stock, 0);
  assert.equal(dellStock.status, "out_of_stock");

  const asusStock = checkProductStock("ASUS Vivobook");
  assert.equal(asusStock.found, true);
  assert.equal(asusStock.available, true);
  assert.equal(asusStock.stock, 5);
});

test("calculateBundleCost computes combined price, stock sufficiency, and budget fit", () => {
  const fitBundle = calculateBundleCost({
    items: [
      { productName: "ASUS Vivobook", quantity: 1 },
      { productName: "Logitech Mouse", quantity: 1 },
      { productName: "Mechanical Keyboard", quantity: 1 }
    ],
    maxBudget: 60000
  });
  assert.equal(fitBundle.totalCost, 60000);
  assert.equal(fitBundle.withinBudget, true);
  assert.equal(fitBundle.remainingBudget, 0);
  assert.equal(fitBundle.allInStock, true);

  const outOfStockBundle = calculateBundleCost({
    items: [{ productName: "Dell Inspiron", quantity: 1 }],
    maxBudget: 60000
  });
  assert.equal(outOfStockBundle.allInStock, false);
});

test("custom shopping tools validate Zod schemas and return JSON results", async () => {
  const productRes = JSON.parse(await searchProductTool.invoke({ productName: "MacBook Air" }));
  assert.equal(productRes.product.price, 90000);

  const filterRes = JSON.parse(
    await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 })
  );
  assert.equal(filterRes.count, 2);

  const stockRes = JSON.parse(await checkStockTool.invoke({ productName: "Dell Inspiron" }));
  assert.equal(stockRes.available, false);

  const bundleRes = JSON.parse(
    await calculateBundleCostTool.invoke({
      items: [
        { productName: "Lenovo IdeaPad", quantity: 1 },
        { productName: "Logitech Mouse", quantity: 1 }
      ],
      maxBudget: 50000
    })
  );
  assert.equal(bundleRes.totalCost, 46500);
  assert.equal(bundleRes.withinBudget, true);

  await assert.rejects(searchProductTool.invoke({ productName: 123 }));
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", maxPrice: -100 }));
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", minRamGB: 0 }));
  await assert.rejects(checkStockTool.invoke({ productName: "" }));
  await assert.rejects(calculateBundleCostTool.invoke({ items: [] }));
});
