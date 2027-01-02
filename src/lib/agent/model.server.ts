import { streamResponse } from "@lovable.dev/ai-gateway";
import type { Model } from "./respond";
import { formFor } from "./rules";

// The AI of Lovable. GPT-6 Luna can replace it once Lovable has added it to src/generated/ai-gateway.
export const lovableModel: Model = async ({ rules, message }, sheets, signal) => {
  const stream = await streamResponse({
    model: "openai/gpt-5.6-luna",
    instructions: rules,
    input: message,
    reasoning: { effort: "low" },
    max_output_tokens: 1200,
    text: { format: { type: "json_schema", name: "answer", strict: true, schema: formFor(sheets) } },
  }, { signal, maxRetries: 1, retryWaitBudgetMs: 2000 });
  let text = "";
  for await (const event of stream) if (event.type === "response.output_text.delta") text += event.delta;
  return text;
};
