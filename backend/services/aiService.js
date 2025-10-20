// services/aiService.js
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

class AIService {
    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
        this.isConfigured = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here';
    }

    async summarizeContent(content, type = 'general', context = '') {
        if (!this.isConfigured) {
            return this.generateFallbackSummary(content, type);
        }

        try {
            const prompt = this.buildSummarizationPrompt(content, type, context);

            const response = await this.openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are DevSync AI, an intelligent assistant that helps development teams understand their project history and decisions. Provide clear, concise summaries that capture the key points and context."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 300,
                temperature: 0.3
            });

            return response.choices[0].message.content.trim();
        } catch (error) {
            console.error('AI summarization error:', error);
            return this.generateFallbackSummary(content, type);
        }
    }

    async generateInsights(data, context = '') {
        if (!this.isConfigured) {
            return this.generateFallbackInsights(data);
        }

        try {
            const prompt = `Analyze the following development data and provide actionable insights:
            
Context: ${context}
Data: ${JSON.stringify(data, null, 2)}

Please provide:
1. Key patterns or trends
2. Potential issues or bottlenecks
3. Recommendations for improvement
4. Priority areas for attention

Keep insights practical and actionable.`;

            const response = await this.openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are DevSync AI, a development team assistant. Analyze data and provide clear, actionable insights that help teams improve their workflow and decision-making."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 500,
                temperature: 0.4
            });

            return response.choices[0].message.content.trim();
        } catch (error) {
            console.error('AI insights error:', error);
            return this.generateFallbackInsights(data);
        }
    }

    async chatResponse(message, context = [], knowledgeBase = []) {
        if (!this.isConfigured) {
            return this.generateFallbackChatResponse(message);
        }

        try {
            const systemPrompt = `You are DevSync AI, an intelligent assistant for development teams. You help with:
- Understanding project history and decisions
- Analyzing code and documentation
- Providing development insights
- Answering questions about team knowledge

Context from knowledge base: ${knowledgeBase.slice(0, 3).map(kb => kb.summary).join('\n')}`;

            const messages = [
                { role: "system", content: systemPrompt },
                ...context.slice(-5), // Last 5 messages for context
                { role: "user", content: message }
            ];

            const response = await this.openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages,
                max_tokens: 800,
                temperature: 0.7
            });

            return response.choices[0].message.content.trim();
        } catch (error) {
            console.error('AI chat error:', error);
            return this.generateFallbackChatResponse(message);
        }
    }

    buildSummarizationPrompt(content, type, context) {
        const prompts = {
            code: `Summarize this code snippet, explaining its purpose, key functionality, and any important patterns or decisions:

${context ? `Context: ${context}\n` : ''}
Code:
${content}`,

            documentation: `Summarize this documentation, highlighting the main points, key information, and actionable items:

${context ? `Context: ${context}\n` : ''}
Documentation:
${content}`,

            meeting: `Summarize this meeting content, focusing on decisions made, action items, and key discussion points:

${context ? `Context: ${context}\n` : ''}
Meeting Content:
${content}`,

            general: `Provide a clear, concise summary of the following content:

${context ? `Context: ${context}\n` : ''}
Content:
${content}`
        };

        return prompts[type] || prompts.general;
    }

    generateFallbackSummary(content, type) {
        const maxLength = 200;
        const truncated = content.length > maxLength ? content.substring(0, maxLength) + '...' : content;

        return `[AI Service Unavailable] Summary of ${type} content: ${truncated}`;
    }

    generateFallbackInsights(data) {
        return `[AI Service Unavailable] Basic analysis: Found ${Object.keys(data).length} data points. Manual review recommended for detailed insights.`;
    }

    generateFallbackChatResponse(message) {
        const responses = [
            "I'm currently unable to access AI services. Please check your configuration or try again later.",
            "AI services are temporarily unavailable. You can still browse your knowledge base and upload new content.",
            "I'm having trouble connecting to AI services right now. Your data is safe and you can continue using other features."
        ];

        return responses[Math.floor(Math.random() * responses.length)];
    }

    async extractKeywords(content) {
        if (!this.isConfigured) {
            return this.extractBasicKeywords(content);
        }

        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "Extract 5-10 relevant keywords from the content. Return only the keywords separated by commas."
                    },
                    {
                        role: "user",
                        content: content
                    }
                ],
                max_tokens: 100,
                temperature: 0.3
            });

            return response.choices[0].message.content.trim().split(',').map(k => k.trim());
        } catch (error) {
            console.error('Keyword extraction error:', error);
            return this.extractBasicKeywords(content);
        }
    }

    extractBasicKeywords(content) {
        // Simple keyword extraction fallback
        const words = content.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 3)
            .filter(word => !['this', 'that', 'with', 'have', 'will', 'from', 'they', 'been', 'were', 'said', 'each', 'which', 'their', 'time', 'would', 'there', 'could', 'other'].includes(word));

        const frequency = {};
        words.forEach(word => {
            frequency[word] = (frequency[word] || 0) + 1;
        });

        return Object.entries(frequency)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 8)
            .map(([word]) => word);
    }
}

export default new AIService();
