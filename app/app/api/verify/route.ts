import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const missionDesc = formData.get("missionDesc") as string;

        if (!file || !missionDesc) {
            return NextResponse.json({ error: "Missing file or mission" }, { status: 400 });
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64Image = buffer.toString("base64");

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `
      You are the official Judge AI for 'Proof-of-Dokhu', a protocol that verifies human fandom (Otaku) activities.
      
      MISSION OBJECTIVE: "${missionDesc}"
      
      Your task is to analyze the attached image and determine if the user has successfully completed this physical mission.
      
      CRITERIA:
      1. RELEVANCE: Does the image clearly show what is asked in the mission?
      2. PHYSICALITY: Is this a real photo taken by a human? (Reject AI-generated images or random internet screenshots unless the mission specifically asks for a screenshot).
      3. EFFORT: Does it look like the user put in the effort required?
      
      If the mission asks for a specific text written on paper, verify it is visible.
      
      Respond with a standard JSON object (no markdown code blocks) with the following structure:
      {
        "verified": boolean,
        "score": number (0-100),
        "reason": "Short, witty commentary in Korean (informal, like an internet community user). Praise high effort, mock low effort lightly. If failure, explain why simply."
      }
    `;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: file.type,
                },
            },
        ]);

        const responseText = result.response.text();
        const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();

        try {
            const verification = JSON.parse(cleanJson);
            return NextResponse.json(verification);
        } catch (e) {
            console.error("JSON Parse Error:", responseText);
            return NextResponse.json({
                verified: false,
                score: 0,
                reason: "AI 판독 불가: 응답 형식이 올바르지 않습니다."
            });
        }

    } catch (error) {
        console.error("Verification Error:", error);
        return NextResponse.json({
            verified: false,
            score: 0,
            reason: "SYSTEM_ERROR: AI 연결 실패 중. 잠시 후 다시 시도해주세요."
        }, { status: 500 });
    }
}
