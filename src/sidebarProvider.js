import * as vscode from 'vscode';
import fs from 'fs';
import path from 'path';

// 🛠️ The ESM 'Bare Package' Bypasser
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// Load the bare NPM modules safely via the CommonJS resolver hook
const { generateText } = require('ai');
const { createGoogleGenerativeAI } = require('@ai-sdk/google');

// Keep your standard local file imports as they are!
import { getYouTubeTranscript } from './utils/youtube_transcript.js';
import { readLiveWorkspaceLogs } from './utils/fallback_logger.js';

export class SidebarProvider {
    constructor(extensionUri) {
        this._extensionUri = extensionUri;
        this._view = undefined;
        this._cachedTranscript = "No active tutorial context stream detected on the browser logging layer.";
        
        this.googleProvider = createGoogleGenerativeAI({
            apiKey: process.env.GEMINI_API_KEY,
        });
    }

    resolveWebviewView(webviewView) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        // Standard timing macro-task to let the layout engine boot
        setTimeout(() => {
            webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        }, 50);

        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'submitUrl': {
                    webviewView.webview.postMessage({ type: 'status', text: '🔗 Downloading subtitles...' });
                    this._cachedTranscript = await getYouTubeTranscript(data.url);
                    webviewView.webview.postMessage({ type: 'status', text: '✅ Transcript synced successfully!' });
                    break;
                }
            }
        });
    }

    async triggerProactiveAudit(fileName, fileContent) {
        if (!this._view) return;
        this._view.webview.postMessage({ type: 'status', text: '⚙️ Auditing workspace logs...' });

        try {
            const { vscodeWorkspaceRaw, devtoolsLogsRaw } = readLiveWorkspaceLogs();
            const modelInstance = this.googleProvider('gemini-2.5-flash');

            const result = await generateText({
                model: modelInstance,
                system: `You are 'Context Captain', an elite real-time AI code auditor.`,
                prompt: `Reviewing: ${path.basename(fileName)}\nCode:\n${fileContent}\nLogs:\n${devtoolsLogsRaw}\nTranscript:\n${this._cachedTranscript}`
            });

            this._view.webview.postMessage({ type: 'renderResponse', text: result.text });
            this._view.webview.postMessage({ type: 'status', text: '⚓ Standby' });
        } catch (error) {
            this._view.webview.postMessage({ type: 'status', text: `❌ Engine Error: ${error.message}` });
        }
    }

    _getHtmlForWebview(webview) {
        const htmlPath = path.join(this._extensionUri.fsPath, 'media', 'sidebar.html');
        return fs.readFileSync(htmlPath, 'utf8');
    }
}