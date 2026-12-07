import { universityInformation, getTopics } from '../data/university.data.js';
import { getUniversityInformationToolSchema } from '../schemas/helpdesk.schema.js'
import { tool } from "langchain"

const topics = getTopics()

const getUniversityInformation = ({ topic }) => {
    const normalizedTopic = topic.trim().toLowerCase();
    const topicInfo = universityInformation.find(
        info => info.topic.toLowerCase() === normalizedTopic
    );

    const result = topicInfo ? topicInfo.information : "not-found";
    console.log(`[Tool: get_university_information] topic="${normalizedTopic}" -> ${result}`);

    return result;
};

export const getUniversityInformationTool = tool(
    getUniversityInformation,
    {
        name: "get_university_information",
        description: `Search the university records for official policy information matching a topic. Available topics: ${topics.join(", ")}.`,
        schema: getUniversityInformationToolSchema
    }
)