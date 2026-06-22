import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req) {
  try {
    const { messages, pdfBase64 } = await req.json();

    const userQuestion = messages[messages.length - 1].content;
    const history = messages.slice(0, -1);

    const historyText = history
      .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
      .join("\n");

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: pdfBase64,
              },
            },
            {
              type: "text",
              text: `You are a helpful PDF assistant. Answer questions about the uploaded PDF clearly. If asked in Hindi/Hinglish, respond in Hinglish.\n\n${historyText ? `Previous conversation:\n${historyText}\n\n` : ""}User's question: ${userQuestion}`,
            },
          ],
        },
      ],
    });

    const reply = response.content.map((c) => c.text || "").join("");
    return Response.json({ reply });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}
