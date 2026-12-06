import { universityInformation } from '../data/university.data.js';
import { getUniversityInformationToolSchema } from '../schemas/helpdesk.schema.js'
import { tool } from "langchain"

const getUniversityInformation = ({ topic }) => {
    const topicInfo = universityInformation.find(
        info => info.topic.toLowerCase() === topic.toLowerCase()
    );

    return topicInfo
        ? topicInfo.information
        : "No information found!";
};

export const getUniversityInformationTool = tool(
    getUniversityInformation,
    {
        name: "getUniversityInformation",
        description: "Search the university records for information matching the topic.",
        schema: getUniversityInformationToolSchema
    }
)