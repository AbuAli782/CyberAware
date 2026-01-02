/**
 * Text Forensics Engine
 * Analyzes text for statistics, entities, and security threats.
 */
class TextForensics {
    constructor() {
        this.threatWords = [
            'urgent', 'immediately', 'verify', 'account suspended', 'breach', 'password',
            'dark web', 'bank', 'transfer', 'wired', 'unauthorized', 'login', 'social security',
            'عاجل', 'فورا', 'تحقق', 'تعليق حساب', 'اختراق', 'كلمة مرور', 'بنك', 'تحويل', 'دخول غير مصرح'
        ];
        this.positiveWords = ['good', 'great', 'excellent', 'safe', 'secure', 'trusted', 'happy', 'success', 'ممتاز', 'آمن', 'موثوق', 'نجاح', 'جيد'];
        this.negativeWords = ['bad', 'danger', 'risk', 'fail', 'error', 'wrong', 'fake', 'scam', 'سيء', 'خطر', 'فشل', 'خطأ', 'احتيال', 'زائف'];
    }

    analyze(text) {
        if (!text) return null;
        return {
            stats: this.getStats(text),
            entities: this.getEntities(text),
            sentiment: this.getSentiment(text),
            security: this.getSecurityScore(text),
            language: this.detectLanguage(text)
        };
    }

    getStats(text) {
        const words = text.trim().split(/\s+/).filter(w => w.length > 0);
        const chars = text.length;
        const charsNoSpace = text.replace(/\s/g, '').length;
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const avgWordLen = words.length ? (charsNoSpace / words.length).toFixed(1) : 0;

        // Est. reading time (200 wpm)
        const readTimeSec = Math.ceil((words.length / 200) * 60);

        return {
            wordCount: words.length,
            charCount: chars,
            sentenceCount: sentences.length,
            avgWordLen: avgWordLen,
            readTime: readTimeSec < 60 ? `${readTimeSec} sec` : `${Math.ceil(readTimeSec / 60)} min`
        };
    }

    getEntities(text) {
        const emailRegex = /[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}/g;
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const ipRegex = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g;
        const phoneRegex = /\b(\+?\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}\b/g;

        return {
            emails: [...new Set(text.match(emailRegex) || [])],
            urls: [...new Set(text.match(urlRegex) || [])],
            ips: [...new Set(text.match(ipRegex) || [])],
            phones: [...new Set(text.match(phoneRegex) || [])]
        };
    }

    getSentiment(text) {
        let score = 0;
        const lower = text.toLowerCase();

        this.positiveWords.forEach(w => { if (lower.includes(w)) score++; });
        this.negativeWords.forEach(w => { if (lower.includes(w)) score--; });

        let label = 'Neutral';
        if (score > 2) label = 'Positive';
        if (score < -2) label = 'Negative';
        if (score < -5) label = 'Hostile/Alert';

        return { score, label };
    }

    getSecurityScore(text) {
        let riskScore = 0; // 0 to 100
        const triggers = [];
        const lower = text.toLowerCase();

        // 1. Keyword check
        let urgentCount = 0;
        this.threatWords.forEach(w => {
            if (lower.includes(w)) {
                urgentCount++;
                riskScore += 10;
            }
        });
        if (urgentCount > 0) triggers.push(`Suspicious Keywords (${urgentCount})`);

        // 2. Link check
        const links = (text.match(/(https?:\/\/[^\s]+)/g) || []);
        if (links.length > 0) {
            riskScore += 20;
            triggers.push(`${links.length} Links Detected`);
        }

        // 3. Length heuristic (short urgent messages are suspicous)
        if (text.length < 200 && urgentCount > 1) {
            riskScore += 15;
            triggers.push("Short Urgency");
        }

        // 4. IP address check
        if (/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(text)) {
            riskScore += 30;
            triggers.push("IP Address Found");
        }

        return {
            score: Math.min(riskScore, 100),
            level: riskScore > 75 ? 'Critical' : (riskScore > 40 ? 'High' : (riskScore > 20 ? 'Medium' : 'Low')),
            triggers: triggers
        };
    }

    detectLanguage(text) {
        const arabic = /[\u0600-\u06FF]/;
        return arabic.test(text) ? 'Arabic' : 'English/Other';
    }
}

// Export global instance
window.Forensics = new TextForensics();
