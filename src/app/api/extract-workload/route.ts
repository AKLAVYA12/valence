
import OpenAI from "openai";
import { NextResponse } from "next/server";
import { workloadSchema } from "@/lib/workloadSchema";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const description = body.description;

    if (!description || typeof description !== "string") {
      return NextResponse.json(
        { error: "Please provide a description." },
        { status: 400 }
      );
    }

    if (description.trim() === "") {
      return NextResponse.json(
        { error: "Description cannot be empty." },
        { status: 400 }
      );
    }

    if (description.length > 5000) {
      return NextResponse.json(
        { error: "Description is too long. Maximum 5000 characters." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq API key is missing." },
        { status: 500 }
      );
    }

    // Connect to Groq using the OpenAI SDK
    const openai = new OpenAI({
      apiKey: apiKey,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const response = await openai.chat.completions.create({
      model: "openai/gpt-oss-20b",
      response_format: { type: "json_object" },

      messages: [
        {
          role: "system",
          content: `
Extract workload information from the user's description.

Return JSON with two properties:
workload and inferredFields.

Workload must contain:
provider, model, requestsPerMonth,
inputTokens, outputTokens, taskType,
quality, repeatedPrefixPercentage,
batchEligiblePercentage.

Rules:
- Do not invent facts.
- Use Unknown for missing provider or model.
- Use 0 for missing numbers.
- Use Chat for missing taskType.
- Use Good enough for missing quality.
- Use 0 for missing percentages.
- Add all defaulted fields to inferredFields.
- Do not calculate costs or savings.
- Return valid JSON only.
          `,
        },
        {
          role: "user",
          content: description,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "AI returned empty response." },
        { status: 502 }
      );
    }

    const extracted = JSON.parse(content);

    const result = workloadSchema.safeParse(extracted.workload);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid workload data.",
          details: result.error.issues,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      workload: result.data,
      inferredFields: Array.isArray(extracted.inferredFields)
        ? extracted.inferredFields
        : [],
    });

  } catch (error) {
    console.error("Workload extraction error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
