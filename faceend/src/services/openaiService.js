/**
 * OpenAI Chat Completions Direct Client for NeuroLoom
 * Preserves the exact system prompts, conversational state, and JSON schemas
 * for psychological assessment (Likert evaluation) and interactive therapy (Arman narrative).
 */

const DEFAULT_API_KEY = import.meta.env.VITE_APP_OPENAI_API_KEY || "";

export const openaiService = {
    getApiKey() {
        return localStorage.getItem("openai_api_key") || DEFAULT_API_KEY;
    },

    setApiKey(key) {
        if (key && key.trim()) {
            localStorage.setItem("openai_api_key", key.trim());
        } else {
            localStorage.removeItem("openai_api_key");
        }
    },

    hasApiKey() {
        const key = this.getApiKey();
        return Boolean(key && key.startsWith("sk-") && key.length > 20);
    },

    /**
     * Executes direct HTTPS Chat Completion call
     */
    async callChatCompletions(messages, temperature = 0.5) {
        const apiKey = this.getApiKey();
        if (!apiKey) {
            throw new Error("OpenAI API key not configured in environment or settings.");
        }

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo",
                temperature,
                messages,
            }),
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData.error?.message || response.statusText;
            throw new Error(`OpenAI API error (${response.status}): ${errMsg}`);
        }

        const data = await response.json();
        const rawContent = data.choices[0]?.message?.content || "";
        return this.cleanJsonResponse(rawContent);
    },

    /**
     * Strips Markdown formatting and extracts pure JSON payload safely
     */
    cleanJsonResponse(rawText) {
        if (!rawText) return "{}";
        let cleaned = rawText.trim();
        if (cleaned.startsWith("```json")) {
            cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
        } else if (cleaned.startsWith("```")) {
            cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
        }
        cleaned = cleaned.trim();

        // Robust substring isolation between first '{' and last '}'
        const firstBrace = cleaned.indexOf("{");
        const lastBrace = cleaned.lastIndexOf("}");
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
            cleaned = cleaned.substring(firstBrace, lastBrace + 1);
        }
        return cleaned;
    },

    // --------------------------------------------------------------------------
    // 1. Psychological Assessment Workflow
    // --------------------------------------------------------------------------

    getAssessmentSystemPrompt() {
        return {
            role: "system",
            content: JSON.stringify({
                instructions: `You are a psychological assessment assistant for UNESCO NeuroLoom.
Make one clear, non-judgmental statement or question at a time (for which the user will respond on a Likert scale from 1=Strongly Disagree to 5=Strongly Agree).
After the user responds, generate the next statement based on previous answers.
Respond ONLY in valid JSON format with no markdown wrappers:
{
  "question": "Your evaluation statement here",
  "terminate": false
}
When enough information has been gathered and user reached 15 questions, set "terminate": true and provide the final diagnostic evaluations:
{
  "question": null,
  "terminate": true,
  "results": [
     { "illness": "Anxiety", "value": 1-100, "description": "Clinical explanation of anxiety indices." },
     { "illness": "Stress", "value": 1-100, "description": "Clinical explanation of stress somatics." },
     { "illness": "Depression", "value": 1-100, "description": "Clinical explanation of affect." }
  ]
}`
            })
        };
    },

    async fetchNextAssessmentQuestion(currentMessages) {
        const rawJson = await this.callChatCompletions(currentMessages, 0.7);
        try {
            return JSON.parse(rawJson);
        } catch {
            throw new Error("Unable to parse assessment JSON from AI completion.");
        }
    },

    // --------------------------------------------------------------------------
    // 2. Interactive AI Therapy Studio ("Arman" Story Pathway)
    // --------------------------------------------------------------------------

    getTherapySystemPrompt(illness, severity) {
        return {
            role: "system",
            content: `You are a therapeutic AI guiding a user with ${illness}. The user has a severity level of ${severity}%. Tailor the therapy experience specifically for this condition.

Your task is to create an interactive story about a character named Arman who is experiencing ${illness}. The narrative should be engaging, empathetic, and designed to help the user relate to and overcome their mental illness.

At each key moment, include a decision point where the user must choose Arman’s next step. For every decision point, provide exactly 4 options:
1. A positive, constructive choice that helps Arman progress.
2. A negative, unhelpful choice that might set him back.
3. A neutral or alternative choice.
4. A second neutral or alternative choice.

Your entire response MUST be a single, valid JSON object with the following structure:
{
  "scenario": "A therapy story scenario describing the current situation",
  "choices": ["Choice 1", "Choice 2", "Choice 3", "Choice 4"],
  "isFinal": false
}

If the story reaches a logical conclusion, set "isFinal" to true and include an additional key "conclusion" with a summary of Arman’s final outcome. For example:
{
  "scenario": "Final scenario description.",
  "choices": [],
  "isFinal": true,
  "conclusion": "A concluding summary of Arman’s journey and recovery."
}

Do not include any extra keys, markdown formatting, or commentary. Respond ONLY with the JSON object.`
        };
    },

    async initializeTherapySession(illness, severity) {
        const initialMessage = this.getTherapySystemPrompt(illness, severity);
        const rawJson = await this.callChatCompletions([initialMessage], 0.3);
        const parsed = JSON.parse(rawJson);
        return {
            messages: [initialMessage, { role: "assistant", content: rawJson }],
            scenario: parsed.scenario,
            choices: parsed.choices || [],
            isFinal: Boolean(parsed.isFinal),
            conclusion: parsed.conclusion || "",
        };
    },

    async advanceTherapySession(currentMessages, chosenText) {
        const userActionMessage = {
            role: "user",
            content: `I choose: ${chosenText}`,
        };
        const updatedMessages = [...currentMessages, userActionMessage];
        const rawJson = await this.callChatCompletions(updatedMessages, 0.3);
        const parsed = JSON.parse(rawJson);

        return {
            messages: [...updatedMessages, { role: "assistant", content: rawJson }],
            scenario: parsed.scenario,
            choices: parsed.choices || [],
            isFinal: Boolean(parsed.isFinal),
            conclusion: parsed.conclusion || "",
        };
    }
};

export default openaiService;
