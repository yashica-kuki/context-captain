import * as vscode from 'vscode';
import { SidebarProvider } from './sidebarProvider.js';

export function activate(context) {
    console.log('⚓ Context Captain Core Engine Initialized!');

    // Initialize your autonomous sidebar provider layout
    const provider = new SidebarProvider(context.extensionUri);
    
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('contextCaptainSidebar', provider)
    );

    // Watch files safely on save to trigger your Coral SQL / AI agent loop proactively
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(async (document) => {
            if (document.languageId === 'log' || document.uri.scheme !== 'file') return;
            provider.triggerProactiveAudit(document.fileName, document.getText());
        })
    );
}

export function deactivate() {}