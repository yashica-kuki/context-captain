import * as vscode from 'vscode';
import { SidebarProvider } from './sidebarProvider.js'; // Note the explicit .js extension

export function activate(context) {
    console.log('⚓ Context Captain Background Systems Activated (ESM Mode)!');

    const provider = new SidebarProvider(context.extensionUri);
    
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('contextCaptainSidebar', provider)
    );

    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(async (document) => {
            if (document.languageId === 'log' || document.uri.scheme !== 'file') return;
            provider.triggerProactiveAudit(document.fileName, document.getText());
        })
    );
}

export function deactivate() {}