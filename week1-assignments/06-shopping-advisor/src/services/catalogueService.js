import { CURRENCY, products } from "../data/products.data.js";

export const parseRamGB = (ramValue) => {
  if (typeof ramValue !== "string") {
    return null;
  }

  const match = ramValue.trim().match(/^(\d+(?:\.\d+)?)\s*gb$/i);
  if (!match) {
    return null;
  }

  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const withStockFlag = (product) => ({
  ...product,
  inStock: product.stock > 0
});

export const searchProductByName = (productName, catalogue = products) => {
  const normalizedQuery = String(productName ?? "").trim().toLowerCase();

  if (!normalizedQuery) {
    return {
      found: false,
      query: "",
      currency: CURRENCY,
      message: "Product name cannot be empty."
    };
  }

  const exactMatches = catalogue.filter(
    (item) => item.name.trim().toLowerCase() === normalizedQuery
  );

  if (exactMatches.length === 1) {
    return {
      found: true,
      query: normalizedQuery,
      currency: CURRENCY,
      product: withStockFlag(exactMatches[0])
    };
  }

  const partialMatches = catalogue.filter((item) =>
    item.name.trim().toLowerCase().includes(normalizedQuery)
  );

  if (partialMatches.length === 0) {
    return {
      found: false,
      query: normalizedQuery,
      currency: CURRENCY,
      message: `Product "${normalizedQuery}" was not found in the store catalogue.`
    };
  }

  if (partialMatches.length === 1) {
    return {
      found: true,
      query: normalizedQuery,
      currency: CURRENCY,
      product: withStockFlag(partialMatches[0])
    };
  }

  return {
    found: true,
    query: normalizedQuery,
    currency: CURRENCY,
    matches: partialMatches.map(withStockFlag)
  };
};

export const filterProducts = (
  { category, maxPrice, minRamGB } = {},
  catalogue = products
) => {
  const normalizedCategory = String(category ?? "").trim().toLowerCase();

  if (!normalizedCategory) {
    return {
      category: "",
      currency: CURRENCY,
      filters: { maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null },
      count: 0,
      products: []
    };
  }

  if (typeof maxPrice === "number" && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new Error("maxPrice must be a non-negative finite number.");
  }

  if (typeof minRamGB === "number" && (!Number.isFinite(minRamGB) || minRamGB <= 0)) {
    throw new Error("minRamGB must be a positive finite number.");
  }

  const matched = catalogue
    .filter((item) => {
      if (item.category.trim().toLowerCase() !== normalizedCategory) {
        return false;
      }

      if (typeof maxPrice === "number" && item.price > maxPrice) {
        return false;
      }

      if (typeof minRamGB === "number") {
        const ramGB = parseRamGB(item.ram);
        if (ramGB === null || ramGB < minRamGB) {
          return false;
        }
      }

      return true;
    })
    .map(withStockFlag);

  return {
    category: normalizedCategory,
    currency: CURRENCY,
    filters: {
      maxPrice: typeof maxPrice === "number" ? maxPrice : null,
      minRamGB: typeof minRamGB === "number" ? minRamGB : null
    },
    count: matched.length,
    products: matched
  };
};

export const checkProductStock = (productName, catalogue = products) => {
  const lookup = searchProductByName(productName, catalogue);

  if (!lookup.found) {
    return {
      found: false,
      query: lookup.query,
      available: false,
      stock: 0,
      status: "not_found",
      message: lookup.message
    };
  }

  if (lookup.product) {
    const { name, stock, inStock } = lookup.product;
    return {
      found: true,
      name,
      stock,
      available: inStock,
      status: inStock ? "in_stock" : "out_of_stock"
    };
  }

  return {
    found: true,
    matches: lookup.matches.map((item) => ({
      name: item.name,
      stock: item.stock,
      available: item.inStock,
      status: item.inStock ? "in_stock" : "out_of_stock"
    }))
  };
};

export const calculateBundleCost = (
  { items, maxBudget } = {},
  catalogue = products
) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("items must be a non-empty array.");
  }

  if (typeof maxBudget === "number" && (!Number.isFinite(maxBudget) || maxBudget < 0)) {
    throw new Error("maxBudget must be a non-negative finite number.");
  }

  const lineItems = [];
  const missingProducts = [];
  let totalCost = 0;
  let allInStock = true;

  for (const entry of items) {
    const quantity = entry.quantity ?? 1;
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Each item quantity must be a positive integer.");
    }

    const lookup = searchProductByName(entry.productName, catalogue);
    if (!lookup.found || !lookup.product) {
      missingProducts.push(entry.productName);
      allInStock = false;
      continue;
    }

    const product = lookup.product;
    const sufficientStock = product.stock >= quantity;
    if (!sufficientStock) {
      allInStock = false;
    }

    const lineTotal = product.price * quantity;
    totalCost += lineTotal;

    lineItems.push({
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal,
      stock: product.stock,
      sufficientStock
    });
  }

  const result = {
    currency: CURRENCY,
    lineItems,
    missingProducts,
    totalCost,
    allInStock
  };

  if (typeof maxBudget === "number") {
    const difference = maxBudget - totalCost;
    return {
      ...result,
      maxBudget,
      withinBudget: difference >= 0,
      remainingBudget: difference >= 0 ? difference : 0,
      exceedsBudgetBy: difference < 0 ? Math.abs(difference) : 0
    };
  }

  return result;
};
