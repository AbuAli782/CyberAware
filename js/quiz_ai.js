/**
 * AI Quiz Generator Module
 * Powered by Groq (Direct Integration with CORS Fallback)
 */
class AIQuiz {

    static API_KEY = "ENTER_YOUR_GROQ_API_KEY";
    static API_URL = "https://api.groq.com/openai/v1/chat/completions";

    /**
     * Generate Quiz based on Topic OR specific Content
     * @param {Object} config - { topic, content, count, difficulty, type }
     */
    static async generate(config) {
        console.log(`[AIQuiz] Generating...`, config);

        // 1. Context Build
        let contextBlock = "";
        if (config.content && config.content.length > 50) {
            contextBlock = `\nSOURCE MATERIAL:\n"""\n${config.content.substring(0, 15000)}\n"""\n(Base all questions ONLY on this source material).`;
        } else {
            contextBlock = `\nTOPIC: "${config.topic}"`;
        }

        // 2. Type Logic
        let typeInstruction = "Mix of Multiple Choice (4 options) and True/False (2 options).";
        if (config.type === 'mcq') typeInstruction = "STRICTLY Multiple Choice ONLY (4 options).";
        if (config.type === 'tf') typeInstruction = "STRICTLY True/False ONLY (2 options).";

        // 3. Language Logic
        let langInstruction = "Language: Arabic (Content) / English (Keys).";
        if (config.lang === 'English') langInstruction = "Language: STRICTLY ENGLISH for all content.";
        if (config.lang === 'Mixed') langInstruction = "Language: Arabic with Technical Terms in English.";

        // 4. Difficulty Logic
        let diffInstruction = "Standard academic level.";
        if (config.difficulty === 'Beginner') diffInstruction = "Very simple, direct definitions. Suitable for children or absolute beginners.";
        if (config.difficulty === 'Advanced') diffInstruction = "Complex scenarios, requires analysis. Harder than average.";
        if (config.difficulty === 'Expert') diffInstruction = "EXTREMELY HARD. Research-level deep dive. Trick questions allowed.";

        const systemPrompt = `You are a professional Exam Creator. 
Output STRICT JSON only. 
${langInstruction}`;

        const userPrompt = `
        Create a professional exam.
        
        Settings:
        - Count: EXACTLY ${config.count || 10} Questions (Do not generate more or less)
        - Difficulty: ${config.difficulty} (${diffInstruction})
        - Format: ${typeInstruction}
        ${contextBlock}
        
        Requirements:
        1. JSON Schema MUST be followed exactly.
        2. "correct": index of the correct option (0-indexed).
        3. "explanation": Educational feedback in the same language as the question.
        4. Randomize the position of the correct answer in your output if possible.
        
        JSON Schema:
        {
            "title": "Exam Title",
            "questions": [
                {
                    "type": "MCQ" | "TF",
                    "text": "Question text?",
                    "options": ["Opt 1", "Opt 2"...],
                    "correct": 0,
                    "explanation": "Why is this correct?"
                }
            ]
        }
        `;

        const payload = {
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.4, // Slight increase for variety
            max_tokens: 6000, // Increased for larger batches
            response_format: { type: "json_object" }
        };

        // Network Strategy: Direct -> Proxy
        try {
            // Fetch
            let result = await this._fetchGroq(this.API_URL, payload);

            // Post-Process: Shuffle Options & Enforce Count
            if (result && result.questions) {
                // Hard Slice to ensure exact count requested by user
                if (config.count) result.questions = result.questions.slice(0, config.count);

                result.questions = result.questions.map(q => this._shuffleOptions(q));
            }
            return result;

        } catch (directError) {
            console.warn("[AIQuiz] Direct failed, trying Proxy...", directError);
            try {
                const proxyUrl = 'https://corsproxy.io/?' + encodeURIComponent(this.API_URL);
                let result = await this._fetchGroq(proxyUrl, payload);
                if (result && result.questions) {
                    if (config.count) result.questions = result.questions.slice(0, config.count);
                    result.questions = result.questions.map(q => this._shuffleOptions(q));
                }
                return result;
            } catch (proxyError) {
                console.error("[AIQuiz] All Failed", proxyError);
                return null;
            }
        }
    }

    static _shuffleOptions(question) {
        // Map to keep track of correct answer
        let opts = question.options.map((txt, idx) => ({ txt, isCorrect: idx === question.correct }));

        // Shuffle (Fisher-Yates)
        for (let i = opts.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [opts[i], opts[j]] = [opts[j], opts[i]];
        }

        // Reconstruct
        question.options = opts.map(o => o.txt);
        question.correct = opts.findIndex(o => o.isCorrect);
        return question;
    }

    static async _fetchGroq(url, payload) {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${this.API_KEY}` },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(await res.text());

        const json = await res.json();
        let content = json.choices[0].message.content.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(content);
    }

    static _getMockQuiz(topic, count) {
        // Fallback Mock
        return {
            title: `اختبار تجريبي: ${topic}`,
            questions: Array(count).fill({
                type: 'MCQ',
                text: "سؤال تجريبي (فشل الاتصال بالذكاء الاصطناعي)؟",
                options: ["خيار 1", "خيار 2", "خيار 3", "خيار 4"],
                correct: 0,
                explanation: "هذا سؤال مجهز مسبقاً للعرض فقط."
            })
        };
    }
}
