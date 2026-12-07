import { tool } from "langchain";
import {
  calculateBundleCost,
  checkProductStock,
  filterProducts,
  searchProductByName
} from "../services/catalogueService.js";
import {
  calculateBundleCostSchema,
  checkStockSchema,
  filterProductsSchema,
  searchProductSchema
} from "../schemas/shopping.schema.js";

export const searchProductTool = tool(
  ({ productName }) => {
    const result = searchProductByName(productName);
    console.log(`[Tool: search_product] productName="${productName}" ->`, JSON.stringify(result));
    return JSON.stringify(result);
  },
  {
    name: "search_product",
    description:
      "Retrieve internal store catalogue details (name, category, INR price, stock, RAM) for a specific product by name.",
    schema: searchProductSchema
  }
);

export const filterProductsTool = tool(
  ({ category, maxPrice, minRamGB }) => {
    const result = filterProducts({ category, maxPrice, minRamGB });
    console.log(
      `[Tool: filter_products] category="${category}" maxPrice=${maxPrice ?? "none"} minRamGB=${minRamGB ?? "none"} ->`,
      JSON.stringify(result)
    );
    return JSON.stringify(result);
  },
  {
    name: "filter_products",
    description:
      "Filter internal store products by category, optional inclusive maxPrice in INR, and optional minRamGB. Returns matching products including stock counts.",
    schema: filterProductsSchema
  }
);

export const checkStockTool = tool(
  ({ productName }) => {
    const result = checkProductStock(productName);
    console.log(`[Tool: check_stock] productName="${productName}" ->`, JSON.stringify(result));
    return JSON.stringify(result);
  },
  {
    name: "check_stock",
    description:
      "Check store stock count and availability (in_stock vs out_of_stock) for a specific product.",
    schema: checkStockSchema
  }
);

export const calculateBundleCostTool = tool(
  ({ items, maxBudget }) => {
    const result = calculateBundleCost({ items, maxBudget });
    console.log(
      `[Tool: calculate_bundle_cost] items=${JSON.stringify(items)} maxBudget=${maxBudget ?? "none"} ->`,
      JSON.stringify(result)
    );
    return JSON.stringify(result);
  },
  {
    name: "calculate_bundle_cost",
    description:
      "Calculate the combined INR price and stock sufficiency for multiple selected store products and optionally check against a maximum budget.",
    schema: calculateBundleCostSchema
  }
);
