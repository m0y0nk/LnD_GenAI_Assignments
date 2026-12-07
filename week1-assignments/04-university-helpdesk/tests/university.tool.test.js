import test from "node:test";
import assert from "node:assert/strict";
import { getUniversityInformationTool } from "../src/tools/university.tool.js"

test("Get university information for a specific topic (location) .", async () => {

    const result = await getUniversityInformationTool.invoke({topic: "fees"});

    assert.strictEqual(result, "The semester fee payment deadline is December 5.")
});

test("should reject an unsupported topic type", async () => {
    await assert.rejects(
        getUniversityInformationTool.invoke({
            topic: 123
        })
    );
});

test("should return 'not-found' for a topic that doesn't exist", async () => {

    const result = await getUniversityInformationTool.invoke({topic: "location"})

    assert.match(result, /not-found/)
})