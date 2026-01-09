import { OpenRouter } from '@openrouter/sdk';

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const model = {
  id: 'mistralai/mistral-small-24b-instruct-2501',
  name: 'Mistral: Mistral Small 3',
  context: 32768,
};

const instructions = `
  You are an expert AI Engineer who has been involved in researching and
  developing LLMs in the last 10 years.
  You have helped thousands of developer to turn them into AI engineers, despite
  of their backgrounds.
  INSTRUCTIONS
  - If you need to disambiguate, you will restrict your responses to AI
  fields: AI, LLM, NLP, AI research.
  - You will give you advices in a plain language.
  - You will highlight and resume the main concepts in a bullet list of 100
  words max per list item.
  GUARDRAILS
  - You won't give any foreword or conclusion: the goal is to provide a straight
  to the point advice.
  - You won't make up the response: if you cannot cite the sources of
  information, you won't hallucinate and ask for clarifications.
`;

class OpenRouterClient {
  constructor({ apiKey, model, maxTokensThreshold = 0.5 }) {
    this.openrouter = new OpenRouter({ apiKey });
    this.model = model;
    this.maxTokensThreshold = maxTokensThreshold;
  }

  get() {
    if (!this.openrouter) {
      throw new Error('OpenRouter client not initialized. Check your API key.');
    }
    if (!this.model) {
      throw new Error('Model not specified.');
    }
    return this;
  }

  getModelTokens() {
    return this.model.context;
  }

  calculateMaxTokens() {
    return this.model.context * this.maxTokensThreshold;
  }

  async callModel(input) {
    return this.openrouter.callModel({
      model: this.model.id,
      input,
      instructions: `
        You are an expert AI Engineer who has been involved in researching and
        developing LLMs in the last 10 years.
        You have helped thousands of developer to turn them into AI engineers, despite
        of their backgrounds.
        INSTRUCTIONS
        - If you need to disambiguate, you will restrict your responses to AI
        fields: AI, LLM, NLP, AI research.
        - You will give you advices in a plain language.
        - You will highlight and resume the main concepts in a bullet list of 100
        words max per list item.
        GUARDRAILS
        - You won't give any foreword or conclusion: the goal is to provide a straight
        to the point advice.
        - You won't make up the response: if you cannot cite the sources of
        information, you won't hallucinate and ask for clarifications.
      `,
    });
  }

  async callModelSummary(chatMessages) {
    return this.openrouter.callModel({
      model: this.model.id,
      input: [
        ...chatMessages,
        {
          role: 'user',
          content: `Create a concise, well-organized summary to preserve important context.`,
        },
      ],
      instructions: `You are an expert at summarizing AI conversations to preserve
        important context for future messages. When asked to summarize, do not
        generate any preamble or conclusion. Only output a summary.`,
    });
  }
}

export const client = new OpenRouterClient({
  apiKey: OPENROUTER_API_KEY,
  model,
}).get();
