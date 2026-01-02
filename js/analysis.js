/**
 * Analysis Processing Module
 * Orchestrates calls to CyberAPI and manages state/history.
 */

class AnalysisController {

    constructor() {
        this.HISTORY_KEY = 'cyber_platform_history';
    }

    /**
     * Determines input type and routes to appropriate API.
     * @param {string|File} input - User input
     */
    async processInput(input) {
        let result;

        if (input instanceof File) {
            result = await CyberAPI.scanMedia(input);
        } else if (this._isValidUrl(input)) {
            result = await CyberAPI.scanUrl(input);
        } else {
            result = await CyberAPI.analyzeText(input);
        }

        // Add timestamp and ID
        result.id = Date.now();
        result.timestamp = new Date().toISOString();
        result.inputPreview = input instanceof File ? input.name : input.substring(0, 30) + '...';

        this._saveToHistory(result);
        return result;
    }

    _isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    _saveToHistory(result) {
        const history = this.getHistory();
        history.unshift(result);
        if (history.length > 20) history.pop(); // Keep last 20
        localStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
    }

    getHistory() {
        const stored = localStorage.getItem(this.HISTORY_KEY);
        return stored ? JSON.parse(stored) : [];
    }

    clearHistory() {
        localStorage.removeItem(this.HISTORY_KEY);
    }
}

// Export global instance
const Analyzer = new AnalysisController();
