import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { fitnessLevel, space, goals, daysPerWeek, equipment, injuries } = await req.json();

    if (!fitnessLevel || !space || !goals) {
      return NextResponse.json({ error: "Fitness level, available space, and goals are required." }, { status: 400 });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt = "You are an expert bodyweight training coach and calisthenics specialist. Create detailed progressive bodyweight training programs.";

    const userPrompt = `Create a comprehensive progressive bodyweight training program based on:

- Fitness Level: ${fitnessLevel}
- Available Space: ${space}
- Goals: ${goals}
- Training Frequency: ${daysPerWeek} days per week
- Minimal Equipment Available: ${equipment || "None — purely bodyweight"}
- Injuries / Limitations: ${injuries || "None specified"}

Please provide:

1. **Program Overview** — A ${daysPerWeek}-day weekly split appropriate for ${fitnessLevel} level, tailored to the stated goals: "${goals}".
2. **Movement Categories Covered** — Which of the following will be included and why:
   - Horizontal push (push-up variations)
   - Vertical push (pike push-ups, handstand practice)
   - Horizontal pull (rows with furniture, Australian pull-ups)
   - Vertical pull (pull-up progressions)
   - Squat patterns (bodyweight squat progressions)
   - Hip hinge (nordic curl progressions, glute bridges)
   - Core (anti-extension, anti-rotation, loaded carries)
   - Cardio / conditioning
3. **Weekly Workout Schedule** — Day-by-day breakdown with:
   - Exercise name
   - Sets x Reps (or hold time for isometrics)
   - Rest between sets
   - Progression cue for next level
4. **Progression Roadmap** — For each major movement pattern, outline the progression chain from easiest to hardest variation based on ${fitnessLevel} starting point:
   - Push-up progression chain
   - Pull-up progression chain
   - Squat progression chain
   - Core progression chain
5. **Time Under Tension & Intensity Techniques** — How to make bodyweight training challenging enough for ${fitnessLevel} level (slow negatives, pauses, tempo training, density sets).
6. **Equipment Integration** — If any equipment mentioned (${equipment}), how to incorporate it into the program.
7. **Warm-Up Protocol** — Dynamic warm-up routine before each session.
8. **Mobility & Recovery** — Post-session stretching and any dedicated mobility work.
9. **Injury Considerations** — Adjustments for: ${injuries || "None"}.
10. **Progress Tracking** — How to know when to advance to harder progressions.

Format with clear workout tables and progression chains. Be specific with reps, sets, and rest periods.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ output });
  } catch (error: any) {
    console.error("DeepSeek API error:", error?.message || error);
    return NextResponse.json(
      { error: "Failed to generate training program. Please try again." },
      { status: 500 }
    );
  }
}
