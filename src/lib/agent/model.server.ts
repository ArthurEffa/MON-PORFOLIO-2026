import { streamResponse } from "@lovable.dev/ai-gateway";
import { room } from "./reply";
import type { Model } from "./respond";
import { formFor } from "./rules";

// The AI of Lovable. GPT-6 Luna can replace it once Lovable has added it to src/generated/ai-gateway.
export const lovableModel: Model = async ({ rules, message }, sheets, signal, spend) => {
  const stream = await streamResponse({
    model: "openai/gpt-5.6-luna",
    instructions: rules,
    input: message,
    reasoning: { effort: "low" },
    max_output_tokens: room,
    text: { format: { type: "json_schema", name: "answer", strict: true, schema: formFor(sheets) } },
  }, { signal, maxRetries: 1, retryWaitBudgetMs: 2000 });
  let text = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
    if (event.type === "response.completed" || event.type === "response.incomplete") {
      const { usage } = event.response;
      if (usage) spend({ sent: usage.input_tokens, reused: usage.input_tokens_details.cached_tokens, received: usage.output_tokens, thought: usage.output_tokens_details.reasoning_tokens });
    }
    // Never shown as it is: half an answer is no answer.
    if (event.type === "response.incomplete") throw new Error(`cut off: ${event.response.incomplete_details?.reason ?? "unknown"}`);
  }
  return text;
};
