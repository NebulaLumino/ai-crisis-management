import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { crisis, platform, additionalContext } = await req.json();

  if (!crisis) {
    return NextResponse.json({ error: "Crisis description is required" }, { status: 400 });
  }

  const prompt = `You are a crisis management advisor for PR teams, social media managers, and brand managers. Analyze the following social media crisis and provide a comprehensive response plan.

CRISIS: ${crisis}
PLATFORM(S): ${platform || "General"}
ADDITIONAL CONTEXT: ${additionalContext || "None"}

Respond with a structured JSON object with these exact keys:
{
  "severityScore": <number 1-10>,
  "severityFactors": [<array of strings explaining what drives the score>],
  "crisisType": "<type of crisis: product failure, executive misconduct, data breach, social controversy, service outage, supply chain, other>",
  "immediateActions": [<array of 4-6 immediate action items>],
  "holdingStatement": "<draft holding statement (2-3 sentences) that is empathetic and non-committal>",
  "responseStrategy": "<overall response strategy paragraph>",
  "influencerIdentification": [<array of influencer handle suggestions based on typical crisis categories>],
  "sentimentTrackingNotes": "<how to monitor sentiment over time>",
  "stakeholderPlan": {
    "internal": [<array of 3-4 internal stakeholder communications>],
    "external": [<array of 3-4 external stakeholder communications>]
  },
  "escalationSignals": [<array of 4-5 red flags that should trigger escalation>],
  "postCrisisDebrief": {
    "lessonsLearned": [<array of 4-5 lessons>],
    "processImprovements": [<array of 3-4 process improvements>]
  }
}

Be specific, actionable, and professional. Return ONLY valid JSON.`;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: "No response from AI" }, { status: 502 });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json({ raw: content });
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
