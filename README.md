# ⚓ Context Captain

**Context Captain** is an autonomous, proactive AI Workspace Log Auditor Agent built for modern developers. It seamlessly bridges the gap between educational programming media streams (like YouTube tutorials), active development environments, and browser telemetry. 

Operating on a silent, zero-click event execution loop, Context Captain monitors local file mutations and cross-references them against structured database queries executed over your system logs via **Coral SQL** and **Gemini 2.5 Flash** to stream instant root-cause diagnostics and precision code repair patches directly into your IDE sidebar layout.

---

## 🪸 System Architecture & Data Flow

Context Captain operates as a **Context-Aware Proactive RAG (Retrieval-Augmented Generation) System**. Instead of forcing the developer to copy-paste messy logs or manually write chat prompts, the entire process runs entirely behind the scenes:

1. **Context Syncing (Ingestion):** The developer pastes a target programming video tutorial URL into the sidebar interface. The extension scrapes the subtitle track and maintains it as an active context stream.
2. **Proactive Sensing (Perception):** The extension hooks natively into the VS Code filesystem observer framework via `onDidSaveTextDocument`. The moment you save a file (`Ctrl + S`), an automated audit loop kicks off.
3. **Coral SQL Routing (Refinement):** Instead of dumping massive raw text lines into the cloud (which inflates token bills and causes model hallucinations), the extension speaks to **Coral SQL**. Coral treats your log files (`.jsonl`) as virtual database tables and executes standard, lightning-fast SQL queries locally to filter out background system noise, selecting *only* the specific active crash signatures.
4. **Gemini Synthesis (Execution):** The highly dense, structured dataset containing your active editor snippet, filtered error anomalies, and relevant video subtitles is dispatched to **Gemini 2.5 Flash**. The AI streams a clear human evaluation framework back into your sidebar panel.

---

## ⚙️ Prerequisites & Installation Manual

To ensure the extension works perfectly with both its AI core and high-speed local SQL database features, follow this step-by-step setup guide.

### 1. Download and Install the Coral SQL CLI Engine
**Coral SQL** acts as the local relational query manager for the extension. You need to install the CLI binary onto your machine so that your node environment can execute commands through your terminal.

* **Windows Installation:**
  1. Go to the official [withcoral GitHub Releases Repository](https://github.com/withcoral/coral).
  2. Download the compressed archive matching your architecture: `coral-x86_64-pc-windows-msvc.zip`.
  3. Extract the `coral.exe` file into a dedicated directory on your computer (e.g., `C:\Program Files\Coral\`).
  4. Search for **"Edit the system environment variables"** in your Windows Start Menu.
  5. Click **Environment Variables**, select the **Path** row under System Variables, click **Edit**, and add the folder path where you placed your `coral.exe` file. Click OK to save.
  6. Open a fresh PowerShell or Command Prompt window and type `coral --version` to verify the installation.

* **macOS / Linux Installation:**
  Open your terminal interface and run the native installation brew command or curl shell tap script:
  ```bash
  brew install withcoral/tap/coral
## ⚙️ Setup & Installation Manual

### 2. Verify Your Project Directory Layout
Ensure your folder architecture matches the standard blueprint exactly. Your mock data logs and source schema layouts must sit within your workspace roots:

```text
context-captain/
├── .env                       # 🔑 Your local secure API credential keys
├── package.json               # 📦 Node dependencies & registration manifests
├── media/
│   └── sidebar.html           # 🎨 User interface view panel layout frame
├── mock_data/
│   ├── devtools_errors.jsonl  # 🛠️ Simulated browser/terminal console log streams
│   └── source.yaml            # 🗄️ YAML metadata structure mapping files to SQL tables
└── src/
    ├── extension.js           # ⚓ Pure ESM Extension activator lifecycle hook
    ├── sidebarProvider.js     # 🧠 Complete Local-Cloud data synthesis core agent
    └── utils/
        └── youtube_transcript.js # 📺 Subtitle token processing engine
```
### 3. Build Your Data Source Descriptor File (`mock_data/source.yaml`)
Coral SQL relies on a schema descriptor file to know exactly how to turn flat `.jsonl` text logs into relational SQL rows. Create or verify that `mock_data/source.yaml` contains this definition:

```yaml
name: workspace_telemetry
tables:
  - name: devtools_errors
    description: "Simulated browser telemetry and developer workspace log rows"
    format: jsonl
    source:
      location: "file://mock_data/"
      glob: "devtools_errors.jsonl"
    columns:
      - name: timestamp
        type: Utf8
      - name: error_code
        type: Utf8
      - name: message
        type: Utf8
      - name: stack_trace
        type: Utf8
```
### 4. Setup Extension Node Environment Dependencies
Navigate directly to your root `context-captain/` folder inside your command line terminal and fetch the required ecosystem packages:

```bash
npm install
```
### 5. Configure Your Secure Environment Credentials (`.env`)
Create an environment file named exactly `.env` directly inside your root `context-captain/` directory. Fill it with your personal Google AI Studio identity key:

```env
GEMINI_API_KEY="AIzaSyYourActualSecretKeyGoesRightHere"
