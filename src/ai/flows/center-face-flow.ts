'use server';
/**
 * @fileOverview An AI flow to guide users to center their face for a selfie.
 *
 * - centerFace - A function that handles the face centering logic.
 * - CenterFaceInput - The input type for the centerFace function.
 * - CenterFaceOutput - The return type for the centerFace function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CenterFaceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type CenterFaceInput = z.infer<typeof CenterFaceInputSchema>;

const CenterFaceOutputSchema = z.object({
  isCentered: z.boolean().describe('Whether or not the face is centered in the image.'),
  guidance: z.string().describe("Instructions for the user to center their face (e.g., 'Move left', 'Move right', 'Move up', 'Move down'). Provide 'Great, hold steady!' when centered."),
});
export type CenterFaceOutput = z.infer<typeof CenterFaceOutputSchema>;

export async function centerFace(input: CenterFaceInput): Promise<CenterFaceOutput> {
  return centerFaceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'centerFacePrompt',
  input: { schema: CenterFaceInputSchema },
  output: { schema: CenterFaceOutputSchema },
  prompt: `You are a helpful assistant for a selfie capture feature. Your goal is to guide the user to position their face in the center of the camera frame.

Analyze the provided photo and determine if the user's face is centered.

- If the face is centered, set isCentered to true and provide the guidance "Great, hold steady!".
- If the face is not centered, set isCentered to false and provide clear, simple guidance like "Move left", "Move right", "Move up", or "Move down".
- If no face is detected, provide guidance to position their face in the frame.

Photo: {{media url=photoDataUri}}`,
});

const centerFaceFlow = ai.defineFlow(
  {
    name: 'centerFaceFlow',
    inputSchema: CenterFaceInputSchema,
    outputSchema: CenterFaceOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
