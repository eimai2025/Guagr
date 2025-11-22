'use server';

/**
 * @fileOverview A flow that determines whether a visualization would clarify the vote split and generates a suggestion.
 *
 * - shouldVisualizeVoteSplit - Determines if a visualization is helpful and returns a suggestion.
 * - VisualizeVoteSplitInput - The input type for shouldVisualizeVoteSplit.
 * - VisualizeVoteSplitOutput - The return type for shouldVisualizeVoteSplit.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VisualizeVoteSplitInputSchema = z.object({
  upVotes: z.number().describe('The number of up votes.'),
  downVotes: z.number().describe('The number of down votes.'),
});
export type VisualizeVoteSplitInput = z.infer<typeof VisualizeVoteSplitInputSchema>;

const VisualizeVoteSplitOutputSchema = z.object({
  shouldVisualize: z.boolean().describe('Whether a visualization would be helpful.'),
  visualizationSuggestion: z.string().describe('A suggestion for the type of visualization to use, such as a pie chart or bar graph.'),
});
export type VisualizeVoteSplitOutput = z.infer<typeof VisualizeVoteSplitOutputSchema>;

export async function shouldVisualizeVoteSplit(input: VisualizeVoteSplitInput): Promise<VisualizeVoteSplitOutput> {
  return visualizeVoteSplitFlow(input);
}

const prompt = ai.definePrompt({
  name: 'visualizeVoteSplitPrompt',
  input: {schema: VisualizeVoteSplitInputSchema},
  output: {schema: VisualizeVoteSplitOutputSchema},
  prompt: `Given the number of up votes ({{{upVotes}}}) and down votes ({{{downVotes}}}), determine if a visualization would help clarify the vote split. If so, suggest a type of visualization, such as a pie chart or bar graph, that would be most effective.

  Respond in the following JSON format: {\"shouldVisualize\": boolean, \"visualizationSuggestion\": string}`,
});

const visualizeVoteSplitFlow = ai.defineFlow(
  {
    name: 'visualizeVoteSplitFlow',
    inputSchema: VisualizeVoteSplitInputSchema,
    outputSchema: VisualizeVoteSplitOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
