/**
 * AI Validation Stub for Mission Submissions
 *
 * In MVP, this is a simple stub that always validates.
 * In production, this would integrate with Vision AI APIs like:
 * - OpenAI GPT-4 Vision
 * - Anthropic Claude Vision
 * - Google Gemini Vision
 */

import { Mission } from './missions';

export interface ValidationResult {
  isValid: boolean;
  confidence: number;
  reason?: string;
  detectedElements?: string[];
}

/**
 * Stub validation function
 * TODO: Replace with actual AI vision API integration
 */
export async function validateMissionSubmission(
  mission: Mission,
  imageUrl: string,
  userComment?: string
): Promise<ValidationResult> {
  // In MVP, we'll just do basic checks
  // In production, this would call OpenAI/Claude/Gemini Vision API

  console.log('[Validator] Validating submission:', {
    missionId: mission.id,
    imageUrl,
    userComment,
  });

  // Simulate async validation
  await new Promise(resolve => setTimeout(resolve, 1000));

  // MVP: Simple validation logic
  const isValid = imageUrl && imageUrl.length > 0;

  return {
    isValid,
    confidence: isValid ? 0.95 : 0.0,
    reason: isValid
      ? 'Submission accepted (MVP stub validation)'
      : 'Invalid image URL',
    detectedElements: isValid
      ? ['image', 'content']
      : [],
  };
}

/**
 * Production-ready validator with AI integration
 * Uncomment and implement when ready to integrate AI
 */
/*
export async function validateWithAI(
  mission: Mission,
  imageUrl: string,
): Promise<ValidationResult> {
  const prompt = buildValidationPrompt(mission);

  // Example: OpenAI GPT-4 Vision
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: imageUrl } },
          ],
        },
      ],
      max_tokens: 300,
    }),
  });

  const data = await response.json();
  // Parse AI response and return ValidationResult

  return {
    isValid: true,
    confidence: 0.95,
    reason: data.choices[0].message.content,
  };
}

function buildValidationPrompt(mission: Mission): string {
  let prompt = `Validate if this image meets the following requirements:\n`;
  prompt += `Mission: ${mission.title}\n`;
  prompt += `Description: ${mission.description}\n\n`;
  prompt += `Requirements:\n`;

  if (mission.requirements.requiresPaperText) {
    prompt += `- Must show handwritten text: "${mission.requirements.requiresPaperText}"\n`;
  }
  if (mission.requirements.mustShowHand) {
    prompt += `- Must show human hand in photo\n`;
  }
  if (mission.requirements.mustContain) {
    prompt += `- Must contain items: ${mission.requirements.mustContain.join(', ')}\n`;
  }
  if (mission.requirements.minItems) {
    prompt += `- Minimum ${mission.requirements.minItems} items\n`;
  }
  if (mission.requirements.specificPose) {
    prompt += `- Must show pose: ${mission.requirements.specificPose}\n`;
  }
  if (mission.requirements.requiresOutdoor) {
    prompt += `- Must be taken outdoors\n`;
  }

  prompt += `\nRespond with JSON: { "isValid": boolean, "confidence": 0-1, "reason": string, "detectedElements": string[] }`;

  return prompt;
}
*/
