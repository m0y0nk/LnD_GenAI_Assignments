import { TavilySearch } from "@langchain/tavily";
import "dotenv/config"

if (!process.env.TAVILY_API_KEY) {
    throw new Error("TAVILY_API_KEY is missing from environment variables.");
}

const searchTool = new TavilySearch({
    apiKey: process.env.TAVILY_API_KEY,
    maxResults: 3,
    topic: "general"
});

export default searchTool