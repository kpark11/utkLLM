# Introduction to Git

Git is a distributed version control system that helps developers track changes in their source code during software development. It allows multiple developers to work on the same project simultaneously without overwriting each other's work.

## Key Concepts

- **Repository (Repo):** A directory where Git stores all the project files and the history of changes.
- **Commit:** A snapshot of your project's files at a specific point in time. Each commit has a unique identifier (hash).
- **Branch:** A parallel line of development. You can create branches to work on new features or bug fixes without affecting the main codebase.
- **Merge:** Combining changes from different branches.
- **Remote Repository:** A version of the repository hosted on a server (like GitHub, GitLab, Bitbucket).
- **Working Directory:** The current state of your files that you're actively editing.
- **Staging Area (Index):** A temporary area where you prepare changes before committing them.
- **HEAD:** A pointer to the current branch and commit you're working on.

---

# Installing Git

## Windows
1. Download Git from [git-scm.com](https://git-scm.com/)
2. Run the installer with default settings
3. Verify installation: Open Command Prompt and run `git --version`

## macOS
1. **Using Homebrew (recommended):**
   ```sh
   brew install git
   ```
2. **Using Xcode Command Line Tools:**
   ```sh
   xcode-select --install
   ```
3. Verify installation: `git --version`

## Linux (Ubuntu/Debian)
```sh
sudo apt update
sudo apt install git
```

---

# Initial Git Configuration

Before using Git, configure your identity:

```sh
# Set your name and email (required)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Set default branch name to 'main'
git config --global init.defaultBranch main

# Set default editor (optional)
git config --global core.editor "code --wait"  # For VS Code
git config --global core.editor "nano"         # For nano

# View your configuration
git config --list
```

---

# Basic Git Commands

## 1. `git init`
Initializes a new Git repository in the current directory. This creates a hidden `.git` folder where Git stores its data.

```sh
git init
```

**Example:**
```sh
mkdir my-project
cd my-project
git init
# Output: Initialized empty Git repository in /path/to/my-project/.git/
```

## 2. `git add`
Stages changes for the next commit. You can specify individual files or use a dot (`.`) to stage all changes in the current directory.

Add a specific file:
```sh
git add my_file.py
```

Add all changes in the current directory:
```sh
git add .
```

Add files by pattern:
```sh
git add *.py          # Add all Python files
git add src/          # Add entire src directory
```

**Example workflow:**
```sh
# Create some files
echo "print('Hello, World!')" > hello.py
echo "# My Project" > README.md

# Check status
git status
# Output shows untracked files

# Stage specific file
git add hello.py

# Check status again
git status
# Shows hello.py as staged, README.md as untracked
```

## 3. `git commit`
Records the staged changes to the repository. You need to provide a commit message explaining the changes.

```sh
git commit -m "Add initial Python script"
```

**Best practices for commit messages:**
```sh
# Good commit messages
git commit -m "Add user authentication feature"
git commit -m "Fix bug in payment processing"
git commit -m "Update documentation for API endpoints"

# Bad commit messages (avoid these)
git commit -m "changes"
git commit -m "fix"
git commit -m "stuff"
```

**Commit message conventions:**
```sh
# Format: <type>: <description>
git commit -m "feat: add user login functionality"
git commit -m "fix: resolve memory leak in data processing"
git commit -m "docs: update installation instructions"
git commit -m "refactor: reorganize utility functions"
```

## 4. `git status`
Shows the status of your working directory and staged changes. It tells you which files have been modified, which are staged, and which are untracked.

```sh
git status
```

**Example output:**
```
On branch main
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
        new file:   hello.py

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
        modified:   README.md

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        config.txt
```

## 5. `git log`
Shows the commit history of the repository.

```sh
git log
git log --oneline              # Compact view
git log --graph --oneline      # Visual branch representation
git log -n 5                   # Show last 5 commits
git log --author="John Doe"    # Filter by author
```

**Example output:**
```
commit a1b2c3d4e5f6 (HEAD -> main)
Author: John Doe <john@example.com>
Date:   Thu Jul 3 10:30:00 2025 -0700
    Add user authentication feature
```

## 6. `git clone`
Copies a remote repository to your local machine.

Clone a repository from GitHub:
```sh
git clone https://github.com/your_username/your_repo.git
```

**Examples:**
```sh
# Clone to current directory
git clone https://github.com/octocat/Hello-World.git

# Clone to specific directory
git clone https://github.com/octocat/Hello-World.git my-project

# Clone specific branch
git clone -b develop https://github.com/octocat/Hello-World.git
```

## 7. `git push`
Uploads your local commits to a remote repository.

Push to the `main` branch of the `origin` remote:
```sh
git push origin main
```

**Common push scenarios:**
```sh
# Push current branch to origin
git push

# Push specific branch
git push origin feature-branch

# Push and set upstream branch
git push -u origin feature-branch

# Force push (use with caution!)
git push --force origin main
```

## 8. `git pull`
Downloads changes from a remote repository and merges them into your current branch.

Pull from the `main` branch of the `origin` remote:
```sh
git pull origin main
```

**Pull vs Fetch:**
```sh
# git pull = git fetch + git merge
git pull origin main

# Equivalent to:
git fetch origin
git merge origin/main
```

## 9. `git branch`
Lists existing branches, creates a new branch, or deletes a branch.

List branches:
```sh
git branch                    # Local branches
git branch -r                 # Remote branches
git branch -a                 # All branches
```

Create a new branch named `feature/my-new-feature`:
```sh
git branch feature/my-new-feature
```

**Branch management:**
```sh
# Create and switch to new branch
git checkout -b feature/user-profile

# Delete local branch
git branch -d feature/old-feature

# Delete remote branch
git push origin --delete feature/old-feature

# Rename current branch
git branch -m new-branch-name
```

## 10. `git checkout` / `git switch`
Switches between branches or restores working tree files.

Switch to `feature/my-new-feature`:
```sh
git checkout feature/my-new-feature
# or using newer command
git switch feature/my-new-feature
```

**Modern Git commands (Git 2.23+):**
```sh
# Create and switch to new branch
git switch -c feature/new-feature

# Switch to existing branch
git switch main

# Restore file from last commit
git restore my_file.py

# Restore file from specific commit
git restore --source=HEAD~2 my_file.py
```

Checkout a specific file to revert changes (**use with caution!**):
```sh
git checkout -- my_file.py
```

## 11. `git merge`
Merges the changes from one branch into another.

While on the `main` branch, merge changes from `feature/my-new-feature`:
```sh
git merge feature/my-new-feature
```

**Merge strategies:**
```sh
# Fast-forward merge (when possible)
git merge feature-branch

# Create merge commit even if fast-forward is possible
git merge --no-ff feature-branch

# Squash all commits from feature branch into one
git merge --squash feature-branch
```

## 12. `git remote`
Manages remote repositories.

List configured remotes:
```sh
git remote -v
```

Add a new remote:
```sh
git remote add origin https://github.com/your_username/your_repo.git
```

**Remote management:**
```sh
# Add remote
git remote add upstream https://github.com/original/repo.git

# Remove remote
git remote remove origin

# Rename remote
git remote rename origin my-origin

# Change remote URL
git remote set-url origin https://github.com/new-url/repo.git
```

---

# Advanced Git Commands

## 1. `git stash`
Temporarily saves your uncommitted changes.

```sh
# Stash current changes
git stash

# Stash with message
git stash save "Work in progress on user feature"

# List stashes
git stash list

# Apply most recent stash
git stash pop

# Apply specific stash
git stash apply stash@{2}

# Drop stash
git stash drop stash@{1}
```

**Example workflow:**
```sh
# You're working on a feature but need to switch branches quickly
echo "unfinished work" >> feature.py
git stash save "Unfinished user validation"
git switch main
# Do some work on main
git switch feature-branch
git stash pop  # Continue where you left off
```

## 2. `git rebase`
Reapplies commits on top of another base tip.

```sh
# Rebase current branch onto main
git rebase main

# Interactive rebase to edit commit history
git rebase -i HEAD~3

# Continue rebase after resolving conflicts
git rebase --continue

# Abort rebase
git rebase --abort
```

## 3. `git cherry-pick`
Apply specific commits from one branch to another.

```sh
# Apply specific commit to current branch
git cherry-pick a1b2c3d

# Cherry-pick multiple commits
git cherry-pick a1b2c3d e4f5g6h

# Cherry-pick without committing
git cherry-pick --no-commit a1b2c3d
```

## 4. `git reset`
Moves the current branch tip backward and optionally modifies working directory.

```sh
# Soft reset (keep changes staged)
git reset --soft HEAD~1

# Mixed reset (unstage changes, keep in working directory)
git reset HEAD~1

# Hard reset (discard all changes - DANGEROUS!)
git reset --hard HEAD~1

# Reset specific file
git reset HEAD my_file.py
```

## 5. `git diff`
Shows differences between commits, branches, or working directory.

```sh
# Show unstaged changes
git diff

# Show staged changes
git diff --staged

# Compare branches
git diff main feature-branch

# Compare specific commits
git diff a1b2c3d e4f5g6h

# Show changes in specific file
git diff my_file.py
```

---

# Working with Remotes and GitHub

## Setting up SSH Keys (Recommended)

1. **Generate SSH key:**
```sh
ssh-keygen -t ed25519 -C "your.email@example.com"
```

2. **Add SSH key to ssh-agent:**
```sh
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

3. **Copy public key to GitHub:**
```sh
cat ~/.ssh/id_ed25519.pub
# Copy the output and add it to GitHub Settings > SSH Keys
```

4. **Test connection:**
```sh
ssh -T git@github.com
```

## Working with Forks

```sh
# Fork a repository on GitHub, then clone your fork
git clone git@github.com:yourusername/forked-repo.git
cd forked-repo

# Add original repository as upstream
git remote add upstream git@github.com:originalowner/original-repo.git

# Sync your fork with upstream
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

---

# Git Workflow Examples

## Feature Branch Workflow

```sh
# 1. Start from main branch
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feature/user-authentication

# 3. Make changes and commit
echo "def login(username, password):" >> auth.py
git add auth.py
git commit -m "Add login function skeleton"

# 4. Continue development
echo "    # TODO: implement authentication logic" >> auth.py
git add auth.py
git commit -m "Add TODO for authentication logic"

# 5. Push feature branch
git push -u origin feature/user-authentication

# 6. Create Pull Request on GitHub
# After review and approval, merge via GitHub

# 7. Clean up local branches
git checkout main
git pull origin main
git branch -d feature/user-authentication
```

## Gitflow Workflow

```sh
# Main branches: main (production), develop (integration)

# Create develop branch
git checkout -b develop main
git push -u origin develop

# Feature development
git checkout -b feature/new-feature develop
# ... work on feature ...
git checkout develop
git merge --no-ff feature/new-feature
git branch -d feature/new-feature
git push origin develop

# Release preparation
git checkout -b release/1.0.0 develop
# ... final testing and bug fixes ...
git checkout main
git merge --no-ff release/1.0.0
git tag -a v1.0.0 -m "Release version 1.0.0"
git checkout develop
git merge --no-ff release/1.0.0
git branch -d release/1.0.0
```

---

# Handling Merge Conflicts

## Understanding Conflicts

Conflicts occur when Git can't automatically merge changes. Here's how to resolve them:

```sh
# When conflict occurs during merge
git merge feature-branch
# Output: CONFLICT (content): Merge conflict in file.py

# Check status
git status
# Shows conflicted files

# Open conflicted file - you'll see conflict markers:
```

**Example conflict in `app.py`:**
```python
def calculate_total(items):
<<<<<<< HEAD
    total = sum(item.price for item in items)
    return total * 1.1  # Add 10% tax
=======
    total = 0
    for item in items:
        total += item.price * item.quantity
    return total
>>>>>>> feature-branch
```

**Resolve the conflict:**
```python
def calculate_total(items):
    total = 0
    for item in items:
        total += item.price * item.quantity
    return total * 1.1  # Add 10% tax
```

**Complete the merge:**
```sh
git add app.py
git commit -m "Resolve merge conflict in calculate_total function"
```

---

# Git Best Practices

## 1. Commit Messages
- Use present tense: "Add feature" not "Added feature"
- Keep first line under 50 characters
- Add detailed description after blank line if needed
- Reference issue numbers: "Fix #123: resolve login bug"

## 2. Branching Strategy
- Use descriptive branch names: `feature/user-auth`, `bugfix/login-error`
- Keep branches focused on single features/fixes
- Delete branches after merging
- Regularly sync with main branch

## 3. Repository Organization
```
.gitignore          # Specify files to ignore
README.md           # Project documentation
LICENSE             # License information
CONTRIBUTING.md     # Contribution guidelines
docs/               # Documentation
src/                # Source code
tests/              # Test files
```

## 4. .gitignore Examples

**Python .gitignore:**
```
# Python
__pycache__/
*.py[cod]
*.so
.env
venv/
.pytest_cache/

# IDE
.vscode/
.idea/
*.swp

# OS
.DS_Store
Thumbs.db
```

**Node.js .gitignore:**
```
# Dependencies
node_modules/
npm-debug.log*

# Production builds
dist/
build/

# Environment variables
.env
.env.local

# IDE
.vscode/
.idea/
```

---

# Troubleshooting Common Issues

## 1. "Permission denied (publickey)" Error
```sh
# Check SSH connection
ssh -T git@github.com

# If fails, check SSH key setup
ls -la ~/.ssh
cat ~/.ssh/id_ed25519.pub
```

## 2. Accidentally Committed to Wrong Branch
```sh
# Move commits to correct branch
git log --oneline -n 3  # Find commit hash
git checkout correct-branch
git cherry-pick abc123  # Use actual commit hash
git checkout wrong-branch
git reset --hard HEAD~1  # Remove commit from wrong branch
```

## 3. Undo Last Commit (Keep Changes)
```sh
git reset --soft HEAD~1
```

## 4. Undo Last Commit (Discard Changes)
```sh
git reset --hard HEAD~1
```

## 5. Recover Deleted Files
```sh
# If file was tracked by Git
git checkout HEAD -- deleted_file.py

# Find commit where file was deleted
git log --oneline --follow -- deleted_file.py
git checkout abc123 -- deleted_file.py
```

---

# GitHub Desktop

GitHub Desktop is a graphical user interface for Git that makes version control more accessible, especially for beginners or those who prefer visual tools over command line.

## Installing GitHub Desktop

1. **Download:** Visit [desktop.github.com](https://desktop.github.com/)
2. **Install:** Run the installer for your operating system
3. **Sign in:** Use your GitHub account credentials

## Getting Started with GitHub Desktop

### Initial Setup

1. **Configure Git:**
   - Open GitHub Desktop
   - Go to Preferences (File > Options on Windows)
   - Set your name and email under "Git" tab

2. **Authentication:**
   - Sign in to GitHub.com in the app
   - This automatically sets up authentication

### Creating a New Repository

1. **File > New Repository**
2. Fill in repository details:
   - **Name:** my-awesome-project
   - **Description:** A sample project for learning
   - **Local Path:** Choose where to store the repository
   - **Initialize with README:** Check this option
   - **Git ignore:** Select appropriate template (e.g., Python, Node)
   - **License:** Choose a license (e.g., MIT)

3. **Create Repository**

### Cloning an Existing Repository

1. **File > Clone Repository**
2. Choose from:
   - **GitHub.com:** Your repositories and organizations
   - **URL:** Paste repository URL
   - **GitHub Enterprise:** If you use enterprise GitHub

**Example: Cloning a repository**
1. Go to GitHub.com and find a repository
2. Click "Code" button and copy HTTPS URL
3. In GitHub Desktop: File > Clone Repository > URL
4. Paste URL and choose local path
5. Click "Clone"

## Working with Files in GitHub Desktop

### Making Changes

1. **Edit files** in your preferred editor (VS Code, Sublime Text, etc.)
2. **GitHub Desktop automatically detects changes**
3. **View changes** in the "Changes" tab:
   - Green lines: additions
   - Red lines: deletions
   - Modified files show with "M" icon

### Staging and Committing

1. **Review changes** in the left panel
2. **Select files to commit** by checking boxes (or commit all changes)
3. **Write commit message:**
   - **Summary:** Brief description (required)
   - **Description:** Detailed explanation (optional)
4. **Commit to [branch-name]** button

**Example commit workflow:**
```
Summary: Add user registration form
Description: 
- Create registration.html with form fields
- Add form validation JavaScript
- Style form with CSS
- Connect form to backend API endpoint
```

### Viewing History

1. **History tab** shows all commits
2. **Click any commit** to see:
   - Files changed
   - Lines added/removed
   - Commit details
3. **Search commits** using the search box

## Branch Management in GitHub Desktop

### Creating Branches

1. **Current branch dropdown** (top of interface)
2. **New Branch** button
3. **Name your branch:** `feature/user-profile`
4. **Create branch based on:** usually `main`
5. **Create Branch**

### Switching Branches

1. **Current branch dropdown**
2. **Select branch** from list
3. GitHub Desktop switches your working directory

### Branch Operations

**Publishing a branch:**
1. After creating local branch
2. **Publish branch** button appears
3. Click to push branch to GitHub

**Creating Pull Requests:**
1. **Branch menu > Create Pull Request**
2. Opens GitHub in browser
3. Fill in PR details and create

**Merging branches:**
1. Usually done via GitHub web interface
2. Or use **Branch menu > Merge into current branch**

## Syncing with Remote Repository

### Pulling Changes

1. **Repository menu > Pull** (Ctrl+Shift+P / Cmd+Shift+P)
2. Or click **Fetch origin** button to check for changes
3. If changes exist, **Pull origin** button appears

### Pushing Changes

1. After committing locally
2. **Push origin** button appears
3. Click to upload commits to GitHub

### Fetch vs Pull

- **Fetch:** Downloads remote changes but doesn't merge
- **Pull:** Downloads and merges changes into current branch

## Handling Merge Conflicts in GitHub Desktop

When conflicts occur:

1. **GitHub Desktop shows conflict notification**
2. **Open in external editor** to resolve conflicts
3. **Look for conflict markers:**
   ```
   <<<<<<< HEAD
   Your changes
   =======
   Remote changes
   >>>>>>> branch-name
   ```
4. **Edit file to resolve conflicts**
5. **Save file**
6. **Return to GitHub Desktop**
7. **Mark as resolved** and commit

## Advanced Features in GitHub Desktop

### Stashing Changes

1. **Branch menu > Stash changes**
2. **Name your stash:** "Work in progress on login"
3. **Restore stash** later from Branch menu

### Reverting Commits

1. **Right-click commit** in history
2. **Revert changes** (creates new commit that undoes changes)

### Discarding Changes

1. **Right-click modified file**
2. **Discard changes** (permanently loses uncommitted changes)

### Viewing Diffs

1. **Select modified file** in changes list
2. **View changes** in right panel:
   - **Side-by-side:** Split view
   - **Unified:** Single column view

## GitHub Desktop vs Command Line

### When to Use GitHub Desktop

**Advantages:**
- Visual representation of changes
- Easy conflict resolution
- Built-in GitHub integration
- Beginner-friendly
- Great for reviewing changes

**Best for:**
- New Git users
- Visual learners
- Simple workflows
- Code review

### When to Use Command Line

**Advantages:**
- Full Git functionality
- Faster for experienced users
- Scriptable and automatable
- Works over SSH
- Advanced Git features

**Best for:**
- Complex Git operations
- Automation and scripting
- Advanced workflows
- Server environments

## GitHub Desktop Workflow Example

### Complete Feature Development Workflow

1. **Start new feature:**
   ```
   1. Ensure you're on main branch
   2. Pull latest changes (Fetch/Pull)
   3. Create new branch: feature/shopping-cart
   4. Switch to new branch
   ```

2. **Development cycle:**
   ```
   1. Edit files in your editor
   2. Review changes in GitHub Desktop
   3. Stage files for commit
   4. Write descriptive commit message
   5. Commit changes
   6. Repeat as needed
   ```

3. **Share your work:**
   ```
   1. Publish branch to GitHub
   2. Create Pull Request
   3. Collaborate and review
   4. Merge when ready
   ```

4. **Clean up:**
   ```
   1. Switch back to main branch
   2. Pull latest changes
   3. Delete feature branch locally
   ```

---

# Working with Git Workflow (Common Steps)

## Complete Project Setup Example

Let's walk through setting up a Python web application project:

1. **Initialize a repository:**  
   ```sh
   mkdir my-web-app
   cd my-web-app
   git init
   ```

2. **Create initial project structure:**
   ```sh
   # Create directories
   mkdir src tests docs

   # Create files
   echo "# My Web Application" > README.md
   echo "flask" > requirements.txt
   touch src/app.py
   touch tests/test_app.py
   ```

3. **Create .gitignore file:**
   ```sh
   cat > .gitignore << EOF
   __pycache__/
   *.pyc
   .env
   venv/
   .pytest_cache/

   # IDE
   .vscode/
   .idea/
   *.swp

   # OS
   .DS_Store
   Thumbs.db
   EOF
   ```

4. **Initial commit:**
   ```sh
   git add .
   git status  # Review what will be committed
   git commit -m "Initial project setup with basic structure"
   ```

5. **Connect to GitHub:**
   ```sh
   # Create repository on GitHub first, then:
   git remote add origin https://github.com/yourusername/my-web-app.git
   git branch -M main
   git push -u origin main
   ```

6. **Feature development workflow:**
   ```sh
   # Create and switch to feature branch
   git checkout -b feature/user-authentication

   # Make changes
   echo "from flask import Flask" > src/app.py
   echo "app = Flask(__name__)" >> src/app.py

   # Stage and commit
   git add src/app.py
   git commit -m "Add basic Flask application setup"

   # Push feature branch
   git push -u origin feature/user-authentication
   ```

7. **Code review and merge:**
   ```sh
   # Create Pull Request on GitHub
   # After approval, merge via GitHub interface
   # Then locally:
   git checkout main
   git pull origin main
   git branch -d feature/user-authentication
   ```

8. **Continue development:**
   ```sh
   # Always start new features from updated main
   git checkout main
   git pull origin main
   git checkout -b feature/database-setup
   ```

## Team Collaboration Workflow

```sh
# Daily workflow for team member
git checkout main
git pull origin main                    # Get latest changes
git checkout -b feature/new-feature     # Create feature branch
# ... make changes ...
git add .
git commit -m "Implement new feature"
git push -u origin feature/new-feature  # Push for backup/collaboration

# When feature is complete
# Create Pull Request on GitHub
# After review and approval, feature gets merged

# Clean up
git checkout main
git pull origin main                    # Get merged changes
git branch -d feature/new-feature       # Delete local branch
git push origin --delete feature/new-feature  # Delete remote branch
```

---

# Git Hooks and Automation

## Pre-commit Hooks

Create `.git/hooks/pre-commit` file:

```bash
#!/bin/sh
# Run tests before allowing commit
python -m pytest tests/
if [ $? -ne 0 ]; then
    echo "Tests failed. Commit aborted."
    exit 1
fi

# Check code formatting
black --check src/
if [ $? -ne 0 ]; then
    echo "Code formatting issues found. Run 'black src/' to fix."
    exit 1
fi
```

Make it executable:
```sh
chmod +x .git/hooks/pre-commit
```

---

# Resources and Further Learning

## Official Documentation
- [Git Documentation](https://git-scm.com/doc)
- [GitHub Docs](https://docs.github.com/)
- [GitHub Desktop Documentation](https://docs.github.com/en/desktop)

## Interactive Learning
- [Learn Git Branching](https://learngitbranching.js.org/) - Visual and interactive Git tutorial
- [GitHub Skills](https://skills.github.com/) - Hands-on courses

## Git GUI Tools
- **GitHub Desktop** - Beginner-friendly, GitHub integration
- **GitKraken** - Advanced features, visual git history
- **Sourcetree** - Free tool by Atlassian
- **VS Code** - Built-in Git integration

## Command Line Enhancements
```sh
# Git aliases for productivity
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
git config --global alias.lg "log --oneline --graph --decorate --all"
```

## Books
- "Pro Git" by Scott Chacon (free online)
- "Git Pocket Guide" by Richard Silverman

---

This comprehensive guide covers both command-line Git and GitHub Desktop, providing practical examples and real-world workflows. Practice these commands and workflows with sample projects to build confidence with version control!
