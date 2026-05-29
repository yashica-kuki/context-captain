import fs from 'fs';
import path from 'path';

export function readLiveWorkspaceLogs() {
  const vscodePath = path.join(process.cwd(), 'mock_data', 'vscode_workspace.jsonl');
  const devtoolsPath = path.join(process.cwd(), 'mock_data', 'devtools_errors.jsonl');

  return {
    vscodeWorkspaceRaw: fs.existsSync(vscodePath) ? fs.readFileSync(vscodePath, 'utf8') : 'No active workspace log file.',
    devtoolsLogsRaw: fs.existsSync(devtoolsPath) ? fs.readFileSync(devtoolsPath, 'utf8') : 'No browser telemetry log file.',
  };
}