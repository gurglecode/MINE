import { NextRequest } from "next/server";
import type { AppMarket } from "@/types";
import { getAnthropicClient } from "@/lib/anthropic";
import { buildChatSystemPrompt } from "@/lib/analysis/prompts";

export async function POST(req: NextRequest) {
  const { messages, marketContext } = await req.json() as {
    messages: { role: "user" | "assistant"; content: string }[];
    marketContext: AppMarket[];
  };

  const client = getAnthropicClient();
  const systemPrompt = buildChatSystemPrompt(marketContext ?? []);

  const stream = client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`)
            );
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Stream error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`)
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
