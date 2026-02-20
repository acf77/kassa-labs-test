import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { getConfig } from "../config";

export async function describeImage(
  imageBase64: string,
  apiKey: string
): Promise<string> {
  const config = getConfig();

  const model = new ChatOpenAI({
    apiKey,
    model: config.chatModel,
    maxTokens: 600,
    temperature: 0.2,
  });

  // Strip data URL prefix if present
  const base64Data = imageBase64.startsWith("data:")
    ? imageBase64.split(",")[1]
    : imageBase64;

  const response = await model.invoke([
    new HumanMessage({
      content: [
        {
          type: "text",
          text: config.visionPrompt,
        },
        {
          type: "image_url",
          image_url: {
            url: `data:image/jpeg;base64,${base64Data}`,
            detail: "high",
          },
        },
      ],
    }),
  ]);

  const content = response.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .filter((c): c is { type: "text"; text: string } => c.type === "text")
      .map((c) => c.text)
      .join(" ");
  }
  return String(content);
}
