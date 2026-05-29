import * as vscode from 'vscode';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { execSync } from 'child_process';

import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// Safely load external bare npm modules via CommonJS bridge hooks
const { generateText } = require('ai');
const { createGoogleGenerativeAI } = require('@ai-sdk/google');

import { getYouTubeTranscript } from './utils/youtube_transcript.js';

export class SidebarProvider {
    constructor(extensionUri) {
        this._extensionUri = extensionUri;
        this._view = undefined;
        this._cachedTranscript = "No active tutorial context stream detected on the browser logging layer.";
        this.googleProvider = undefined;

        // 🧠 CRITICAL FIX: Explicitly resolve the absolute extension root folder path to load the environment file
        try {
            const rootPath = extensionUri.fsPath;
            const envPath = path.join(rootPath, '.env');
            
            if (fs.existsSync(envPath)) {
                dotenv.config({ path: envPath });
                console.log("⚓ Environment parameters resolved successfully from absolute disk layout.");
            } else {
                console.warn(`⚠️ .env file missing at expected path: ${envPath}`);
            }

            const apiKey = process.env.GEMINI_API_KEY || "";
            this.googleProvider = createGoogleGenerativeAI({ apiKey });
        } catch (err) {
            console.error("Failed to boot Gemini Provider: ", err.message);
        }
    }

    resolveWebviewView(webviewView) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        setTimeout(() => {
            try {
                webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
            } catch (err) {
                console.error("HTML Injection Framework Fallback: ", err.message);
            }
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
        this._view.webview.postMessage({ type: 'status', text: '⚙️ Processing workspace logs...' });

        try {
            let filteredLogsRaw = "";

            // Compute project workspace path to safely anchor execution scopes
            const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || process.cwd();

            try {
                // 🤖 Run via local Coral SQL CLI Engine query mapping over your sources
                const query = `
                    SELECT error_code, message 
                    FROM devtools_errors 
                    WHERE error_code IN ('DEP0040', 'ETARGET') 
                    LIMIT 5
                `;
                
                const configPath = path.join(workspaceRoot, 'mock_data', 'source.yaml');
                
                // Call Coral SQL with absolute path parameters
                filteredLogsRaw = execSync(`coral sql "${query}" --source "${configPath}"`, { 
                    cwd: workspaceRoot,
                    timeout: 2000 
                }).toString();
                
                console.log("📊 Coral SQL parsed log rows successfully.");
            } catch (coralError) {
                console.log("Coral SQL CLI tool standby. Switching to local structural file streams.");
                const { readLiveWorkspaceLogs } = await import('./utils/fallback_logger.js');
                const { devtoolsLogsRaw } = readLiveWorkspaceLogs();
                filteredLogsRaw = devtoolsLogsRaw;
            }

            if (!this.googleProvider) {
                throw new Error("Gemini AI instance is uninitialized. Verify your API key placement inside your .env configuration file.");
            }

            const modelInstance = this.googleProvider('gemini-2.5-flash');
            const activeFileName = fileName.split(/[\\/]/).pop();

            const result = await generateText({
                model: modelInstance,
                system: `
                    You are 'Context Captain', an elite real-time AI code auditor.
                    Your mission is to evaluate whether the developer's modifications match the requirements of their tutorial.
                    Cross-reference the active code modifications, system logs, and tutorial transcript.
                    Format your response explicitly using this markdown layout:
                    ### ⚓ Captain's Log
                    ### 💡 The Root Cause
                    ### 🛠️ The Fix
                `,
                prompt: `
                    Reviewing current active file modifications: ${activeFileName}
                    CURRENT EDITOR SNIPPET LAYER:
                    ${fileContent}
                    TELEMETRY LOGS (Parsed via Core Data Layer):
                    ${filteredLogsRaw}
                    LIVE TUTORIAL TRANSCRIPT CONTENT:
                    "${this._cachedTranscript}"
                `
            });

            this._view.webview.postMessage({ type: 'renderResponse', text: result.text });
            this._view.webview.postMessage({ type: 'status', text: '⚓ Standby' });

        } catch (error) {
            this._view.webview.postMessage({ type: 'status', text: `❌ Engine Error: ${error.message}` });
        }
    }

    _getHtmlForWebview(webview) {
        const htmlPath = path.join(this._extensionUri.fsPath, 'media', 'sidebar.html');
        if (!fs.existsSync(htmlPath)) {
            return `<html><body style="padding:20px;color:red;"><h3>❌ sidebar.html missing</h3></body></html>`;
        }
        return fs.readFileSync(htmlPath, 'utf8');
    }
}