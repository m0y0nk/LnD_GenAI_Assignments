import { TavilySearch } from "@langchain/tavily";
import "dotenv/config"

const searchTool = new TavilySearch({
    apiKey: process.env.TAVILY_API_KEY,
    maxResults: 3,
    topic: "general"
});

export default searchTool