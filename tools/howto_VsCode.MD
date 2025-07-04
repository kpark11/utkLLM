# Complete Guide to Visual Studio Code

Visual Studio Code (VS Code) is a free, open-source code editor developed by Microsoft. It's lightweight, highly customizable, and supports a vast ecosystem of extensions. This guide covers everything from installation to advanced productivity features.

## Table of Contents
1. [Installation and Setup](#installation-and-setup)
2. [First Launch and Interface](#first-launch-and-interface)
3. [Essential Settings](#essential-settings)
4. [Must-Have Extensions](#must-have-extensions)
5. [File and Project Management](#file-and-project-management)
6. [Editing Features](#editing-features)
7. [Search and Replace](#search-and-replace)
8. [Debugging](#debugging)
9. [Integrated Terminal](#integrated-terminal)
10. [Git Integration](#git-integration)
11. [Keyboard Shortcuts](#keyboard-shortcuts)
12. [Customization](#customization)
13. [Language-Specific Setup](#language-specific-setup)
14. [Productivity Tips](#productivity-tips)

---

## Installation and Setup

### Download and Install

#### Windows
1. Visit [code.visualstudio.com](https://code.visualstudio.com/)
2. Download the Windows installer
3. Run the installer with these recommended options:
   - ✅ Add "Open with Code" action to Windows Explorer file context menu
   - ✅ Add "Open with Code" action to Windows Explorer directory context menu
   - ✅ Register Code as an editor for supported file types
   - ✅ Add to PATH (requires shell restart)

#### macOS
1. Download VS Code for macOS
2. Open the downloaded `.zip` file
3. Drag `Visual Studio Code.app` to the `Applications` folder
4. Launch VS Code from Applications or Spotlight

**Add to PATH (macOS):**
1. Open VS Code
2. Press `Cmd+Shift+P` to open Command Palette
3. Type "shell command" and select "Shell Command: Install 'code' command in PATH"

#### Linux (Ubuntu/Debian)
```bash
# Method 1: Download .deb package from website and install
sudo dpkg -i code_*.deb

# Method 2: Use APT repository
wget -qO- https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor > packages.microsoft.gpg
sudo install -o root -g root -m 644 packages.microsoft.gpg /etc/apt/trusted.gpg.d/
sudo sh -c 'echo "deb [arch=amd64,arm64,armhf signed-by=/etc/apt/trusted.gpg.d/packages.microsoft.gpg] https://packages.microsoft.com/repos/code stable main" > /etc/apt/sources.list.d/vscode.list'
sudo apt update
sudo apt install code

# Method 3: Using Snap
sudo snap install --classic code
```

### Initial Setup

#### Sign in to Sync Settings
1. Click the account icon in the bottom left (👤)
2. Choose "Turn on Settings Sync"
3. Sign in with Microsoft, GitHub, or other provider
4. Select what to sync:
   - Settings
   - Extensions
   - Keyboard shortcuts
   - Snippets
   - UI State

---

## First Launch and Interface

### Main Interface Components

```
┌─────────────────────────────────────────────────┐
│ Title Bar (File Edit View...)                    │
├─────────────────────────────────────────────────┤
│ Activity Bar │ Side Bar │ Editor │ Panel       │
│             │          │        │             │
│  📁 Explorer │ Files    │ Code   │ Terminal    │
│  🔍 Search   │ Search   │ Editor │ Problems    │
│  🌿 Git      │ Git      │        │ Output      │
│  🐛 Debug    │ Debug    │        │ Debug       │
│  📦 Extensions│ Ext     │        │             │
├─────────────────────────────────────────────────┤
│ Status Bar (line/col, errors, language...)      │
└─────────────────────────────────────────────────┘
```

#### Activity Bar (Left Side)
- **Explorer** (`Ctrl+Shift+E`): File and folder navigation
- **Search** (`Ctrl+Shift+F`): Global search and replace
- **Source Control** (`Ctrl+Shift+G`): Git operations
- **Run and Debug** (`Ctrl+Shift+D`): Debugging tools
- **Extensions** (`Ctrl+Shift+X`): Extension marketplace

#### Editor Area
- **Tabs**: Open files
- **Split Views**: Multiple editors side by side
- **Minimap**: Overview of file structure

#### Panel (Bottom)
- **Terminal**: Integrated command line
- **Problems**: Errors and warnings
- **Output**: Extension and process output
- **Debug Console**: Debugging information

---

## Essential Settings

### Accessing Settings
- **UI**: `Ctrl+,` (Cmd+, on macOS)
- **JSON**: `Ctrl+Shift+P` → "Preferences: Open Settings (JSON)"

### Recommended Settings

```json
{
  // Editor settings
  "editor.fontSize": 14,
  "editor.fontFamily": "'JetBrains Mono', 'Fira Code', Consolas, monospace",
  "editor.fontLigatures": true,
  "editor.lineHeight": 1.5,
  "editor.wordWrap": "on",
  "editor.minimap.enabled": true,
  "editor.cursorBlinking": "smooth",
  "editor.cursorSmoothCaretAnimation": "on",
  
  // Code formatting
  "editor.formatOnSave": true,
  "editor.formatOnPaste": true,
  "editor.insertSpaces": true,
  "editor.tabSize": 2,
  "editor.detectIndentation": true,
  
  // Files and workspace
  "files.autoSave": "afterDelay",
  "files.autoSaveDelay": 1000,
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true,
  "files.exclude": {
    "**/node_modules": true,
    "**/.DS_Store": true,
    "**/dist": true,
    "**/build": true
  },
  
  // Appearance
  "workbench.colorTheme": "Dark+ (default dark)",
  "workbench.iconTheme": "material-icon-theme",
  "workbench.tree.indent": 20,
  "workbench.startupEditor": "newUntitledFile",
  
  // Terminal
  "terminal.integrated.fontSize": 13,
  "terminal.integrated.shell.windows": "C:\\Program Files\\Git\\bin\\bash.exe",
  "terminal.integrated.defaultProfile.osx": "zsh",
  
  // Git
  "git.autofetch": true,
  "git.confirmSync": false,
  "git.enableSmartCommit": true,
  
  // IntelliSense
  "editor.suggestSelection": "first",
  "editor.acceptSuggestionOnCommitCharacter": false,
  "editor.acceptSuggestionOnEnter": "on",
  
  // Bracket pairs
  "editor.bracketPairColorization.enabled": true,
  "editor.guides.bracketPairs": true,
  
  // Security
  "security.workspace.trust.untrustedFiles": "prompt"
}
```

---

## Must-Have Extensions

### Essential Extensions

#### General Development
```bash
# Install via Command Palette (Ctrl+Shift+P) → "Extensions: Install Extensions"
```

1. **Prettier - Code formatter**
   - ID: `esbenp.prettier-vscode`
   - Auto-formats code on save

2. **GitLens — Git supercharged**
   - ID: `eamodio.gitlens`
   - Enhanced Git capabilities

3. **Auto Rename Tag**
   - ID: `formulahendry.auto-rename-tag`
   - Automatically renames paired HTML/XML tags

4. **Bracket Pair Colorizer 2**
   - ID: `CoenraadS.bracket-pair-colorizer-2`
   - Colors matching brackets (now built-in)

5. **Material Icon Theme**
   - ID: `PKief.material-icon-theme`
   - Beautiful file icons

6. **Live Server**
   - ID: `ritwickdey.LiveServer`
   - Local development server with live reload

7. **Path Intellisense**
   - ID: `christian-kohler.path-intellisense`
   - Autocompletes file paths

#### Language-Specific Extensions

**JavaScript/TypeScript:**
- **ES7+ React/Redux/React-Native snippets**: `dsznajder.es7-react-js-snippets`
- **TypeScript Importer**: `pmneo.tsimporter`
- **npm Intellisense**: `christian-kohler.npm-intellisense`

**Python:**
- **Python**: `ms-python.python`
- **Pylance**: `ms-python.vscode-pylance`
- **Python Docstring Generator**: `njpwerner.autodocstring`

**Web Development:**
- **HTML CSS Support**: `ecmel.vscode-html-css`
- **CSS Peek**: `pranaygp.vscode-css-peek`
- **Emmet** (built-in): HTML/CSS abbreviations

**Docker:**
- **Docker**: `ms-azuretools.vscode-docker`

**Markdown:**
- **Markdown All in One**: `yzhang.markdown-all-in-one`
- **Markdown Preview Enhanced**: `shd101wyy.markdown-preview-enhanced`

### Installing Extensions

#### Via UI
1. Open Extensions view (`Ctrl+Shift+X`)
2. Search for extension name
3. Click "Install"

#### Via Command Line
```bash
# Install extension via command line
code --install-extension esbenp.prettier-vscode
code --install-extension eamodio.gitlens
code --install-extension ms-python.python
```

#### Via Extensions JSON
Create `.vscode/extensions.json` in your project:
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "eamodio.gitlens",
    "ms-python.python",
    "ritwickdey.LiveServer"
  ]
}
```

---

## File and Project Management

### Opening Files and Folders

#### Quick Open
```bash
Ctrl+P (Cmd+P)  # Quick Open file
Ctrl+Shift+P    # Command Palette
Ctrl+Shift+O    # Go to Symbol in file
Ctrl+T          # Go to Symbol in workspace
```

#### Opening Projects
```bash
# From command line
code .                    # Open current directory
code /path/to/project     # Open specific directory
code file.txt            # Open specific file

# Multiple projects
code --add /path/to/another/project
```

### File Explorer

#### Navigation
- **Create file**: Right-click → "New File" or click the new file icon
- **Create folder**: Right-click → "New Folder"
- **Rename**: `F2` or right-click → "Rename"
- **Delete**: `Delete` key or right-click → "Delete"
- **Copy/Cut/Paste**: Standard shortcuts work

#### Useful Explorer Features
```bash
Ctrl+Shift+E    # Focus on Explorer
Ctrl+0          # Focus on sidebar
Ctrl+1,2,3...   # Focus on editor groups
```

### Workspaces

#### Single Folder Workspace
- Open a folder (`File → Open Folder`)
- VS Code treats it as a workspace

#### Multi-Root Workspace
```json
// workspace.code-workspace
{
  "folders": [
    { "path": "./frontend" },
    { "path": "./backend" },
    { "path": "./shared" }
  ],
  "settings": {
    "editor.tabSize": 2
  },
  "extensions": {
    "recommendations": ["esbenp.prettier-vscode"]
  }
}
```

Save as `.code-workspace` file and open it.

---

## Editing Features

### Basic Editing

#### Selection and Navigation
```bash
# Text selection
Shift + Arrow keys      # Select text
Ctrl+Shift+Right/Left   # Select words
Ctrl+Shift+Up/Down      # Select lines
Ctrl+A                  # Select all
Ctrl+L                  # Select current line

# Navigation
Ctrl+Right/Left         # Move by word
Ctrl+Up/Down           # Scroll page
Ctrl+Home/End          # Go to start/end of file
Ctrl+G                 # Go to line number
```

#### Multi-Cursor Editing
```bash
Alt+Click              # Add cursor at click position
Ctrl+Alt+Up/Down       # Add cursor above/below
Ctrl+D                 # Select next occurrence of word
Ctrl+Shift+L          # Select all occurrences
Alt+Shift+I           # Insert cursor at end of each line in selection
```

**Example Multi-Cursor Usage:**
```javascript
// Select "name" and press Ctrl+D repeatedly to select all instances
const user = {
  name: "John",
  firstName: name.split(' ')[0],
  lastName: name.split(' ')[1],
  displayName: name.toUpperCase()
};
```

### Advanced Editing

#### Line Operations
```bash
Ctrl+X                 # Cut line (when nothing selected)
Ctrl+C                 # Copy line (when nothing selected)
Ctrl+Shift+K          # Delete line
Ctrl+Enter            # Insert line below
Ctrl+Shift+Enter      # Insert line above
Alt+Up/Down           # Move line up/down
Alt+Shift+Up/Down     # Copy line up/down
```

#### Code Folding
```bash
Ctrl+Shift+[          # Fold region
Ctrl+Shift+]          # Unfold region
Ctrl+K Ctrl+0         # Fold all
Ctrl+K Ctrl+J         # Unfold all
```

#### Indentation
```bash
Ctrl+]                # Indent line
Ctrl+[                # Outdent line
Ctrl+Shift+P → "Format Document"  # Format entire document
Ctrl+K Ctrl+F         # Format selection
```

### IntelliSense and Code Completion

#### Triggering IntelliSense
```bash
Ctrl+Space            # Trigger IntelliSense
Ctrl+Shift+Space      # Trigger parameter hints
Ctrl+I                # Trigger quick suggestions
```

#### Code Actions
```bash
Ctrl+.                # Quick fix (light bulb actions)
F2                    # Rename symbol
F12                   # Go to definition
Ctrl+F12              # Go to implementation
Shift+F12             # Go to references
Alt+F12               # Peek definition
```

### Emmet Abbreviations

Built-in HTML/CSS abbreviation expansion:

```html
<!-- Type and press Tab -->
div.container>h1.title+p.description

<!-- Expands to: -->
<div class="container">
  <h1 class="title"></h1>
  <p class="description"></p>
</div>
```

```css
/* Type and press Tab */
m10p5

/* Expands to: */
margin: 10px;
padding: 5px;
```

---

## Search and Replace

### File Search
```bash
Ctrl+F                # Find in current file
F3 / Shift+F3         # Find next/previous
Ctrl+H                # Replace in current file
Ctrl+Shift+F          # Find in files (global search)
Ctrl+Shift+H          # Replace in files (global replace)
```

### Advanced Search Features

#### Search Options
- **Match case**: `Alt+C`
- **Match whole word**: `Alt+W`
- **Use regular expression**: `Alt+R`

#### Search Patterns
```bash
# Regular expressions
\d+                   # Match numbers
[A-Z]+                # Match uppercase letters
(foo|bar)             # Match foo or bar
^start                # Line starts with "start"
end$                  # Line ends with "end"

# Exclude files
!node_modules         # Exclude node_modules
*.js                  # Only JavaScript files
src/**/*.ts          # TypeScript files in src
```

#### Replace with Regex Groups
```bash
# Find: (\w+)\s+(\w+)
# Replace: $2, $1
# "John Doe" becomes "Doe, John"
```

---

## Debugging

### Setting Up Debugging

#### Launch Configuration
Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Launch Node.js",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/app.js",
      "console": "integratedTerminal"
    },
    {
      "name": "Launch Chrome",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}"
    },
    {
      "name": "Python: Current File",
      "type": "python",
      "request": "launch",
      "program": "${file}",
      "console": "integratedTerminal"
    }
  ]
}
```

### Debugging Controls

#### Breakpoints
```bash
F9                    # Toggle breakpoint
Ctrl+Shift+F9         # Toggle conditional breakpoint
Ctrl+K F9            # Remove all breakpoints
```

#### Debug Navigation
```bash
F5                    # Start debugging / Continue
Shift+F5              # Stop debugging
Ctrl+Shift+F5         # Restart debugging
F10                   # Step over
F11                   # Step into
Shift+F11             # Step out
```

#### Debug Views
- **Variables**: View local and global variables
- **Watch**: Monitor specific expressions
- **Call Stack**: Function call hierarchy
- **Breakpoints**: Manage all breakpoints

### Language-Specific Debugging

#### JavaScript/Node.js
```javascript
// Use debugger statement
function calculateTotal(items) {
  debugger; // Execution will pause here
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

#### Python
```python
# Use breakpoint() function (Python 3.7+)
def calculate_total(items):
    breakpoint()  # Execution will pause here
    return sum(item['price'] for item in items)
```

---

## Integrated Terminal

### Opening Terminal
```bash
Ctrl+`                # Toggle terminal
Ctrl+Shift+`          # Create new terminal
Ctrl+Shift+5          # Split terminal
```

### Terminal Management

#### Multiple Terminals
- **New Terminal**: Click "+" in terminal panel
- **Switch Terminal**: Click dropdown in terminal panel
- **Rename Terminal**: Right-click terminal tab

#### Terminal Types
```bash
# PowerShell (Windows)
# Command Prompt (Windows)
# Git Bash (Windows)
# Bash (Linux/macOS)
# Zsh (macOS/Linux)
```

### Useful Terminal Features

#### Running Commands
```bash
# Node.js development
npm install
npm start
npm test

# Python development
pip install -r requirements.txt
python app.py
pytest

# Git operations
git status
git add .
git commit -m "Update feature"
git push
```

#### Terminal Shortcuts
```bash
Ctrl+C                # Interrupt command
Ctrl+L                # Clear terminal
Ctrl+A                # Move to beginning of line
Ctrl+E                # Move to end of line
Tab                   # Auto-complete
```

---

## Git Integration

### Built-in Git Features

#### Source Control View
```bash
Ctrl+Shift+G          # Open Source Control view
```

#### Git Operations via UI
- **Stage changes**: Click "+" next to file
- **Unstage changes**: Click "-" next to staged file
- **Commit**: Enter message and press `Ctrl+Enter`
- **Push/Pull**: Click sync button or use command palette

#### File Status Indicators
- **U**: Untracked (new file)
- **M**: Modified
- **A**: Added (staged)
- **D**: Deleted
- **R**: Renamed
- **C**: Copied

### Git Commands via Command Palette

```bash
Ctrl+Shift+P → Git: Clone
Ctrl+Shift+P → Git: Pull
Ctrl+Shift+P → Git: Push
Ctrl+Shift+P → Git: Checkout to...
Ctrl+Shift+P → Git: Create Branch
Ctrl+Shift+P → Git: Merge Branch
```

### GitLens Extension Features

#### Blame Information
- Line-by-line Git blame information
- Hover over any line to see commit details
- Git code lens showing recent changes

#### Git History
- File history visualization
- Branch comparison
- Repository insights

#### Example GitLens Commands
```bash
Ctrl+Shift+P → GitLens: Toggle File Blame
Ctrl+Shift+P → GitLens: Open Repository on Remote
Ctrl+Shift+P → GitLens: Compare File with Previous
```

---

## Keyboard Shortcuts

### Essential Shortcuts

#### File Operations
```bash
Ctrl+N                # New file
Ctrl+O                # Open file
Ctrl+S                # Save file
Ctrl+Shift+S          # Save as
Ctrl+K S              # Save all files
Ctrl+W                # Close file
Ctrl+K W              # Close all files
Ctrl+Shift+T          # Reopen closed file
```

#### Editor Management
```bash
Ctrl+\                # Split editor
Ctrl+1,2,3            # Focus editor group
Ctrl+K Ctrl+Left/Right # Move editor to group
Ctrl+Shift+PgUp/PgDn  # Move editor tab
Ctrl+Tab              # Switch between files
Alt+1,2,3...          # Switch to tab by number
```

#### View Management
```bash
Ctrl+B                # Toggle sidebar
Ctrl+J                # Toggle panel
F11                   # Toggle full screen
Ctrl+Shift+E          # Explorer
Ctrl+Shift+F          # Search
Ctrl+Shift+G          # Source Control
Ctrl+Shift+D          # Debug
Ctrl+Shift+X          # Extensions
```

### Custom Keyboard Shortcuts

#### Accessing Keyboard Shortcuts
```bash
Ctrl+K Ctrl+S         # Open keyboard shortcuts
```

#### Creating Custom Shortcuts
1. Open keyboard shortcuts (`Ctrl+K Ctrl+S`)
2. Click the "+" icon to add new shortcut
3. Press desired key combination
4. Enter command ID

#### Example Custom Shortcuts in `keybindings.json`:
```json
[
  {
    "key": "ctrl+shift+r",
    "command": "workbench.action.reloadWindow"
  },
  {
    "key": "ctrl+k ctrl+d",
    "command": "editor.action.formatDocument"
  },
  {
    "key": "alt+z",
    "command": "editor.action.toggleWordWrap"
  }
]
```

---

## Customization

### Themes and Appearance

#### Installing Themes
1. Open Extensions (`Ctrl+Shift+X`)
2. Search for "theme"
3. Popular themes:
   - **One Dark Pro**: `zhuangtongfa.Material-theme`
   - **Dracula**: `dracula-theme.theme-dracula`
   - **Night Owl**: `sdras.night-owl`
   - **Monokai Pro**: `monokai.theme-monokai-pro-vscode`

#### Changing Theme
```bash
Ctrl+K Ctrl+T         # Change color theme
Ctrl+Shift+P → "Preferences: Color Theme"
```

#### Icon Themes
Popular icon themes:
- **Material Icon Theme**: `PKief.material-icon-theme`
- **VSCode Icons**: `vscode-icons-team.vscode-icons`

### Fonts

#### Programming Fonts with Ligatures
```json
{
  "editor.fontFamily": "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas",
  "editor.fontLigatures": true,
  "editor.fontSize": 14
}
```

Popular fonts:
- **JetBrains Mono**: Free, excellent ligatures
- **Fira Code**: Popular open-source font
- **Cascadia Code**: Microsoft's programming font
- **Source Code Pro**: Adobe's monospace font

### User Snippets

#### Creating Custom Snippets
1. `Ctrl+Shift+P` → "Preferences: Configure User Snippets"
2. Select language (e.g., "javascript")
3. Add snippets:

```json
{
  "Console Log": {
    "prefix": "cl",
    "body": [
      "console.log('$1:', $1);"
    ],
    "description": "Console log with label"
  },
  "React Component": {
    "prefix": "rfc",
    "body": [
      "import React from 'react';",
      "",
      "const $1 = () => {",
      "  return (",
      "    <div>",
      "      $2",
      "    </div>",
      "  );",
      "};",
      "",
      "export default $1;"
    ],
    "description": "React functional component"
  }
}
```

#### Using Snippets
- Type prefix (e.g., `cl`) and press `Tab`
- Use `Tab` to move between placeholders
- Use `Shift+Tab` to move backward

---

## Language-Specific Setup

### JavaScript/TypeScript

#### Extensions
```bash
code --install-extension ms-vscode.vscode-typescript-next
code --install-extension bradlc.vscode-tailwindcss
code --install-extension formulahendry.auto-rename-tag
```

#### Settings
```json
{
  "typescript.updateImportsOnFileMove.enabled": "always",
  "javascript.updateImportsOnFileMove.enabled": "always",
  "emmet.includeLanguages": {
    "javascript": "javascriptreact"
  }
}
```

### Python

#### Extensions
```bash
code --install-extension ms-python.python
code --install-extension ms-python.vscode-pylance
code --install-extension ms-toolsai.jupyter
```

#### Settings
```json
{
  "python.defaultInterpreterPath": "/usr/bin/python3",
  "python.linting.enabled": true,
  "python.linting.pylintEnabled": true,
  "python.formatting.provider": "black"
}
```

#### Python Environment Setup
1. Install Python extension
2. `Ctrl+Shift+P` → "Python: Select Interpreter"
3. Choose Python version/virtual environment

### Web Development

#### HTML/CSS Extensions
```bash
code --install-extension ecmel.vscode-html-css
code --install-extension pranaygp.vscode-css-peek
code --install-extension ritwickdey.LiveServer
```

#### Live Server Usage
1. Right-click HTML file
2. Select "Open with Live Server"
3. Browser opens with live reload

---

## Productivity Tips

### Workspace Management

#### Project Templates
Create `.vscode/settings.json` for project-specific settings:
```json
{
  "editor.tabSize": 2,
  "files.exclude": {
    "**/node_modules": true,
    "**/dist": true
  },
  "emmet.includeLanguages": {
    "vue-html": "html"
  }
}
```

#### Tasks Configuration
Create `.vscode/tasks.json` for build tasks:
```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "npm install",
      "type": "shell",
      "command": "npm install",
      "group": "build"
    },
    {
      "label": "npm start",
      "type": "shell",
      "command": "npm start",
      "group": "build",
      "isBackground": true
    }
  ]
}
```

Run tasks: `Ctrl+Shift+P` → "Tasks: Run Task"

### Advanced Features

#### Command Palette Mastery
```bash
Ctrl+Shift+P          # Open command palette
> word                # Search for commands containing "word"
@ symbol              # Go to symbol in file
: line                # Go to line number
? help                # Show all available commands
```

#### Quick Open Features
```bash
Ctrl+P                # Quick open file
Ctrl+P > word         # Show commands
Ctrl+P @ symbol       # Go to symbol
Ctrl+P : 50           # Go to line 50
Ctrl+P # search       # Search in current file
```

#### Zen Mode
```bash
Ctrl+K Z              # Enter Zen Mode (distraction-free)
Escape Escape         # Exit Zen Mode
```

### Performance Optimization

#### Exclude Unnecessary Files
```json
{
  "files.exclude": {
    "**/node_modules": true,
    "**/bower_components": true,
    "**/.git": true,
    "**/.DS_Store": true,
    "**/Thumbs.db": true
  },
  "search.exclude": {
    "**/node_modules": true,
    "**/bower_components": true,
    "**/dist": true,
    "**/build": true
  },
  "files.watcherExclude": {
    "**/node_modules/**": true,
    "**/.git/objects/**": true
  }
}
```

#### Large File Handling
```json
{
  "files.maxMemoryForLargeFilesMB": 4096,
  "editor.largeFileOptimizations": true
}
```

---

## Troubleshooting Common Issues

### Performance Issues

#### High CPU Usage
1. Check running extensions (`Ctrl+Shift+P` → "Developer: Show Running Extensions")
2. Disable unused extensions
3. Exclude large directories from file watching

#### Slow IntelliSense
1. Check TypeScript version
2. Restart TypeScript server (`Ctrl+Shift+P` → "TypeScript: Restart TS Server")
3. Clear cache: `Ctrl+Shift+P` → "Developer: Reload Window"

### Extension Issues

#### Extension Not Working
1. Check extension is enabled
2. Restart VS Code
3. Check extension requirements
4. Update extension to latest version

#### Conflicting Extensions
1. Disable all extensions
2. Enable one by one to identify conflict
3. Check extension reviews for known issues

### File and Encoding Issues

#### File Encoding Problems
1. Check encoding in status bar
2. `Ctrl+Shift+P` → "Change File Encoding"
3. Set default encoding in settings:
```json
{
  "files.encoding": "utf8"
}
```

#### Line Ending Issues
```json
{
  "files.eol": "\n"  // Use LF instead of CRLF
}
```

---

## Useful Resources

### Official Documentation
- [VS Code Documentation](https://code.visualstudio.com/docs)
- [VS Code API Reference](https://code.visualstudio.com/api)
- [Extension Marketplace](https://marketplace.visualstudio.com/)

### Community Resources
- [VS Code Tips and Tricks](https://code.visualstudio.com/docs/getstarted/tips-and-tricks)
- [Awesome VS Code](https://github.com/viatsko/awesome-vscode)
- [VS Code on GitHub](https://github.com/microsoft/vscode)

### Learning Resources
- [VS Code Crash Course](https://www.youtube.com/watch?v=WPqXP_kLzpo)
- [VS Code Extensions for Web Development](https://www.youtube.com/watch?v=c5GAS_PMXDs)

---

## Quick Reference Card

### Most Used Shortcuts
```bash
# Essential
Ctrl+Shift+P          # Command palette
Ctrl+P                # Quick open
Ctrl+,                # Settings
Ctrl+`                # Terminal

# File operations
Ctrl+N                # New file
Ctrl+S                # Save
Ctrl+W                # Close file
Ctrl+Shift+T          # Reopen closed file

# Editing
Ctrl+D                # Select next occurrence
Ctrl+/                # Toggle comment
Ctrl+Shift+K          # Delete line
Alt+Up/Down           # Move line

# Navigation
Ctrl+G                # Go to line
F12                   # Go to definition
Ctrl+Tab              # Switch files
Ctrl+Shift+O          # Go to symbol

# View
Ctrl+B                # Toggle sidebar
Ctrl+J                # Toggle panel
Ctrl+\                # Split editor
```

---

VS Code is incredibly powerful and customizable. Start with the basics and gradually explore advanced features as you become more comfortable. The key to productivity is learning the keyboard shortcuts and customizing the editor to match your workflow!