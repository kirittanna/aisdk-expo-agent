import { google } from '@ai-sdk/google';
import { createAgentUIStreamResponse, stepCountIs, tool, ToolLoopAgent, UIMessage } from 'ai';
import { z } from 'zod';

const myAgent = new ToolLoopAgent({
  model: google("gemini-flash-latest"),
  instructions: 'You are a helpful assistant.',
  stopWhen: stepCountIs(10),
  tools: {
    weather: tool({
      description: 'Get the weather in a location (fahrenheit)',
      inputSchema: z.object({
        location: z.string().describe('The location to get the weather for'),
      }),
      execute: async ({ location }) => {
        const temperature = Math.round(Math.random() * (90 - 32) + 32);
        return {
          location,
          temperature,
        };
      },
    }),
    convertFahrenheitToCelsius: tool({
      description: 'Convert a temperature in fahrenheit to celsius',
      inputSchema: z.object({
        temperature: z
          .number()
          .describe('The temperature in fahrenheit to convert'),
      }),
      execute: async ({ temperature }) => {
        const celsius = Math.round((temperature - 32) * (5 / 9));
        return {
          celsius,
        };
      },
    }),
  },
});

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  return createAgentUIStreamResponse({
    agent: myAgent,
    uiMessages: messages,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Encoding': 'none',
    },
  });
}