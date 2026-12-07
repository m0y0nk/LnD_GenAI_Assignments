import { universityInformation, getTopics } from '../data/university.data.js';
import { getUniversityInformationToolSchema } from '../schemas/helpdesk.schema.js'
import { tool } from "langchain"

const topics = getTopics()

const getUniversityInformation = ({ topic }) => {
    const topicInfo = universityInformation.find(
        info => info.topic.toLowerCase() === topic.toLowerCase()
    );

    return topicInfo
        ? topicInfo.information
        : "not-found";
};

export const getUniversityInformationTool = tool(
    getUniversityInformation,
    {
        name: "getUniversityInformation",
        description: `Search the university records for information matching the topic. The available topics are ${topics}`,
        schema: getUniversityInformationToolSchema
    }
)