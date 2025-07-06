# Complete Guide to Bash Commands

Bash (Bourne Again Shell) is a command-line interface and scripting language that's the default shell on most Linux distributions and macOS. This guide covers essential bash commands with practical examples.

## Table of Contents
1. [Getting Started](#getting-started)
2. [Basic Navigation](#basic-navigation)
3. [File and Directory Operations](#file-and-directory-operations)
4. [File Content Operations](#file-content-operations)
5. [File Permissions](#file-permissions)
6. [Process Management](#process-management)
7. [System Information](#system-information)
8. [Text Processing](#text-processing)
9. [Network Commands](#network-commands)
10. [Archive and Compression](#archive-and-compression)
11. [Environment Variables](#environment-variables)
12. [Bash Scripting Basics](#bash-scripting-basics)
13. [Advanced Features](#advanced-features)

---

## Getting Started

### Opening Terminal
- **macOS:** Press `Cmd + Space`, type "Terminal", press Enter
- **Linux:** Press `Ctrl + Alt + T` or search for "Terminal"
- **Windows:** Use WSL (Windows Subsystem for Linux) or Git Bash

### Basic Terminal Concepts
- **Prompt:** The text that appears before your cursor (e.g., `user@hostname:~$`)
- **Command:** The instruction you type
- **Arguments:** Additional information passed to commands
- **Options/Flags:** Modify how commands behave (usually start with `-` or `--`)

### Command Structure
```bash
command [options] [arguments]
```

**Example:**
```bash
ls -la /home/user
# ls: command
# -la: options (long format, show hidden files)
# /home/user: argument (directory to list)
```

---

## Basic Navigation

### 1. `pwd` - Print Working Directory
Shows your current location in the file system.

```bash
pwd
# Output: /Users/username (on macOS) or /home/username (on Linux)
```

### 2. `ls` - List Directory Contents
Lists files and directories in the current or specified directory.

```bash
# Basic listing
ls

# Long format with details
ls -l

# Include hidden files (starting with .)
ls -a

# Combine options
ls -la

# List specific directory
ls /usr/local/bin

# Human-readable file sizes
ls -lh

# Sort by modification time (newest first)
ls -lt
```

**Example output:**
```
drwxr-xr-x  3 user staff   96 Jul  3 10:30 Documents
-rw-r--r--  1 user staff 1.2K Jul  3 09:15 README.md
-rwxr-xr-x  1 user staff  256 Jul  2 14:20 script.sh
```

### 3. `cd` - Change Directory
Navigate between directories.

```bash
# Go to home directory
cd
cd ~

# Go to specific directory
cd /usr/local/bin

# Go to parent directory
cd ..

# Go back to previous directory
cd -

# Go up two levels
cd ../..

# Relative path navigation
cd Documents/Projects
```

**Navigation shortcuts:**
```bash
~     # Home directory
.     # Current directory
..    # Parent directory
-     # Previous directory
/     # Root directory
```

---

## File and Directory Operations

### 1. `mkdir` - Create Directories

```bash
# Create single directory
mkdir my_project

# Create multiple directories
mkdir dir1 dir2 dir3

# Create nested directories
mkdir -p projects/web/frontend/src

# Create with specific permissions
mkdir -m 755 secure_folder
```

### 2. `rmdir` - Remove Empty Directories

```bash
# Remove empty directory
rmdir empty_folder

# Remove multiple empty directories
rmdir dir1 dir2 dir3
```

### 3. `rm` - Remove Files and Directories

```bash
# Remove file
rm file.txt

# Remove multiple files
rm file1.txt file2.txt

# Remove files with pattern
rm *.tmp

# Remove directory and all contents (DANGEROUS!)
rm -r directory_name

# Force removal without prompts
rm -f file.txt

# Interactive removal (ask before each file)
rm -i *.txt

# Remove directory forcefully
rm -rf directory_name
```

**⚠️ Warning:** `rm -rf` is extremely powerful and dangerous. There's no "undo" in bash!

### 4. `cp` - Copy Files and Directories

```bash
# Copy file
cp source.txt destination.txt

# Copy to directory
cp file.txt /path/to/directory/

# Copy multiple files to directory
cp file1.txt file2.txt /destination/

# Copy directory recursively
cp -r source_directory destination_directory

# Preserve file attributes
cp -p file.txt backup.txt

# Interactive copy (ask before overwriting)
cp -i source.txt destination.txt

# Verbose output
cp -v file.txt copy.txt
```

### 5. `mv` - Move/Rename Files and Directories

```bash
# Rename file
mv old_name.txt new_name.txt

# Move file to directory
mv file.txt /path/to/directory/

# Move multiple files
mv file1.txt file2.txt /destination/

# Move directory
mv old_directory new_directory

# Interactive move
mv -i source.txt destination.txt
```

### 6. `find` - Search for Files and Directories

```bash
# Find files by name
find . -name "*.txt"

# Find files by type
find /home -type f -name "*.log"

# Find directories
find . -type d -name "*project*"

# Find files by size
find . -size +100M    # Files larger than 100MB
find . -size -1k      # Files smaller than 1KB

# Find files by modification time
find . -mtime -7      # Modified in last 7 days
find . -mtime +30     # Modified more than 30 days ago

# Find and execute command
find . -name "*.tmp" -delete
find . -name "*.txt" -exec ls -l {} \;
```

---

## File Content Operations

### 1. `cat` - Display File Contents

```bash
# Display file content
cat file.txt

# Display multiple files
cat file1.txt file2.txt

# Number lines
cat -n file.txt

# Show non-printing characters
cat -A file.txt
```

### 2. `less` and `more` - View File Contents Page by Page

```bash
# View file with less (more features)
less large_file.txt

# View file with more (basic pager)
more large_file.txt
```

**Navigation in `less`:**
- `Space` or `f`: Next page
- `b`: Previous page
- `q`: Quit
- `/pattern`: Search forward
- `?pattern`: Search backward
- `G`: Go to end
- `g`: Go to beginning

### 3. `head` and `tail` - View Beginning or End of Files

```bash
# First 10 lines (default)
head file.txt

# First 20 lines
head -n 20 file.txt

# Last 10 lines (default)
tail file.txt

# Last 20 lines
tail -n 20 file.txt

# Follow file changes (useful for logs)
tail -f /var/log/system.log

# Follow with line numbers
tail -fn 50 logfile.txt
```

### 4. `touch` - Create Empty Files or Update Timestamps

```bash
# Create empty file
touch newfile.txt

# Create multiple files
touch file1.txt file2.txt file3.txt

# Update timestamp of existing file
touch existing_file.txt
```

### 5. `wc` - Word, Line, Character, and Byte Count

```bash
# Count lines, words, and characters
wc file.txt

# Count only lines
wc -l file.txt

# Count only words
wc -w file.txt

# Count only characters
wc -c file.txt

# Count multiple files
wc *.txt
```

### 6. `nano` - Simple Text Editor

```bash
# Open/create file with nano
nano file.txt

# Open file at specific line
nano +25 file.txt

# Open with line numbers displayed
nano -l file.txt

# Open in read-only mode
nano -v file.txt
```

**Navigation in `nano`:**
- `Ctrl+X`: Exit (will prompt to save if modified)
- `Ctrl+O`: Save file (WriteOut)
- `Ctrl+R`: Read/Insert file
- `Ctrl+W`: Search (Where Is)
- `Ctrl+\`: Search and replace
- `Ctrl+G`: Get help
- `Ctrl+K`: Cut line
- `Ctrl+U`: Paste line
- `Ctrl+C`: Show cursor position
- `Ctrl+_`: Go to line number

### 7. `vi` and `vim` - Advanced Text Editor

```bash
# Open/create file with vi
vi file.txt

# Open file at specific line
vi +25 file.txt

# Open file and go to last line
vi + file.txt

# Open multiple files
vi file1.txt file2.txt
```

**Vi has different modes:**
- **Normal mode**: Navigate and execute commands
- **Insert mode**: Edit text
- **Command mode**: Execute commands (save, quit, etc.)

**Basic Vi commands:**
```bash
# Entering insert mode
i          # Insert before cursor
I          # Insert at beginning of line
a          # Insert after cursor
A          # Insert at end of line
o          # Insert new line below
O          # Insert new line above

# Navigation (Normal mode)
h, j, k, l # Left, down, up, right
w          # Next word
b          # Previous word
0          # Beginning of line
$          # End of line
G          # Go to last line
gg         # Go to first line
:n         # Go to line n

# Editing (Normal mode)
x          # Delete character
dd         # Delete line
yy         # Copy line
p          # Paste after cursor
P          # Paste before cursor
u          # Undo
Ctrl+r     # Redo

# Exiting Vi
:w         # Save file
:q         # Quit
:wq        # Save and quit
:q!        # Quit without saving
ZZ         # Save and quit (shortcut)
```

**Vi Search and Replace:**
```bash
/pattern      # Search forward
?pattern      # Search backward
n             # Next match
N             # Previous match
:%s/old/new/g # Replace all occurrences
:s/old/new/g  # Replace in current line
```

**Tips for Vi beginners:**
- Start with `vimtutor` command for interactive tutorial
- Use `vim` instead of `vi` for enhanced features
- Press `Esc` to return to Normal mode
- If stuck, press `Esc` then type `:q!` to quit without saving

---

## File Permissions

### Understanding Permissions

File permissions in Unix/Linux systems are represented by three groups:
- **Owner (u):** The user who owns the file
- **Group (g):** Users in the file's group
- **Others (o):** All other users

Each group has three permission types:
- **Read (r):** Permission to read the file
- **Write (w):** Permission to modify the file
- **Execute (x):** Permission to execute the file

### 1. `chmod` - Change File Permissions

```bash
# Symbolic notation
chmod u+x script.sh        # Add execute permission for owner
chmod g-w file.txt         # Remove write permission for group
chmod o+r file.txt         # Add read permission for others
chmod a+x script.sh        # Add execute permission for all

# Numeric notation (octal)
chmod 755 script.sh        # rwxr-xr-x
chmod 644 file.txt         # rw-r--r--
chmod 600 private.txt      # rw-------

# Recursive permission change
chmod -R 755 directory/
```

**Common permission combinations:**
```bash
755  # rwxr-xr-x (executable files)
644  # rw-r--r-- (regular files)
600  # rw------- (private files)
777  # rwxrwxrwx (full permissions - avoid!)
```

### 2. `chown` - Change File Ownership

```bash
# Change owner
sudo chown newowner file.txt

# Change owner and group
sudo chown newowner:newgroup file.txt

# Recursive ownership change
sudo chown -R newowner:newgroup directory/
```

### 3. `chgrp` - Change Group Ownership

```bash
# Change group
chgrp newgroup file.txt

# Recursive group change
chgrp -R newgroup directory/
```

---

## Process Management

### 1. `ps` - Display Running Processes

```bash
# Show processes for current user
ps

# Show all processes
ps aux

# Show processes in tree format
ps -ef --forest

# Filter processes
ps aux | grep firefox
```

### 2. `top` and `htop` - Real-time Process Viewer

```bash
# Basic process monitor
top

# Enhanced process monitor (if installed)
htop
```

**Navigation in `top`:**
- `q`: Quit
- `k`: Kill process
- `r`: Renice process
- `Space`: Refresh immediately

### 3. `jobs` - Show Active Jobs

```bash
# List active jobs
jobs

# List with process IDs
jobs -l
```

### 4. `bg` and `fg` - Background and Foreground Jobs

```bash
# Run command in background
command &

# Send current job to background
Ctrl+Z
bg

# Bring job to foreground
fg
fg %1    # Bring job number 1 to foreground
```

### 5. `kill` and `killall` - Terminate Processes

```bash
# Kill process by PID
kill 1234

# Force kill process
kill -9 1234

# Kill process by name
killall firefox

# Kill all processes of a user
sudo killall -u username
```

### 6. `nohup` - Run Commands Immune to Hangups

```bash
# Run command that continues after logout
nohup long_running_script.sh &

# Output goes to nohup.out by default
nohup python script.py > output.log 2>&1 &
```

---

## System Information

### 1. `whoami` - Current User

```bash
whoami
# Output: username
```

### 2. `id` - User and Group IDs

```bash
id
# Output: uid=1000(user) gid=1000(user) groups=1000(user),27(sudo)
```

### 3. `passwd` - Change Password

```bash
# Change your own password
passwd

# Change another user's password (requires sudo)
sudo passwd username

# Change password with specific options
passwd -d username    # Delete password (make account passwordless)
passwd -l username    # Lock user account
passwd -u username    # Unlock user account
passwd -e username    # Expire password (force change on next login)

# Check password status
passwd -S username    # Show password status
```

**Example interaction:**
```bash
$ passwd
Current password: [enter current password]
New password: [enter new password]
Retype new password: [confirm new password]
passwd: password updated successfully
```

**Security tips:**
- Use strong passwords with mix of letters, numbers, and symbols
- Avoid common words or personal information
- Consider using a password manager
- Regular password changes for sensitive accounts

### 4. `uname` - System Information

```bash
# System name
uname

# All system information
uname -a

# Kernel version
uname -r

# Machine hardware
uname -m
```

### 5. `df` - Disk Space Usage

```bash
# Show disk usage
df

# Human-readable format
df -h

# Show specific filesystem
df -h /
```

### 6. `du` - Directory Space Usage

```bash
# Current directory size
du -sh .

# Size of all subdirectories
du -h

# Size of specific directory
du -sh /path/to/directory

# Top 10 largest directories
du -h | sort -hr | head -10
```

### 7. `free` - Memory Usage

```bash
# Memory usage
free

# Human-readable format
free -h
```

### 8. `uptime` - System Uptime

```bash
uptime
# Output: 10:30AM up 5 days, 2:15, 3 users, load average: 0.1, 0.2, 0.1
```

### 9. `date` - Current Date and Time

```bash
# Current date and time
date

# Custom format
date "+%Y-%m-%d %H:%M:%S"

# UTC time
date -u
```

---

## Text Processing

### 1. `grep` - Search Text Patterns

```bash
# Search for pattern in file
grep "error" logfile.txt

# Case-insensitive search
grep -i "error" logfile.txt

# Show line numbers
grep -n "error" logfile.txt

# Search recursively in directories
grep -r "TODO" src/

# Invert match (lines that don't contain pattern)
grep -v "debug" logfile.txt

# Count matching lines
grep -c "error" logfile.txt

# Show context (lines before and after)
grep -C 3 "error" logfile.txt
```

### 2. `sed` - Stream Editor

```bash
# Replace first occurrence in each line
sed 's/old/new/' file.txt

# Replace all occurrences
sed 's/old/new/g' file.txt

# Edit file in place
sed -i 's/old/new/g' file.txt

# Delete lines containing pattern
sed '/pattern/d' file.txt

# Print specific lines
sed -n '1,5p' file.txt    # Print lines 1-5
```

### 3. `awk` - Text Processing Tool

```bash
# Print specific columns
awk '{print $1, $3}' file.txt

# Print lines matching condition
awk '/pattern/ {print}' file.txt

# Sum a column
awk '{sum += $1} END {print sum}' numbers.txt

# Print with custom separator
awk -F',' '{print $1}' csvfile.csv
```

### 4. `sort` - Sort Lines

```bash
# Sort alphabetically
sort file.txt

# Sort numerically
sort -n numbers.txt

# Reverse sort
sort -r file.txt

# Sort by specific column
sort -k2 file.txt

# Remove duplicates while sorting
sort -u file.txt
```

### 5. `uniq` - Remove or Report Duplicate Lines

```bash
# Remove consecutive duplicates
uniq file.txt

# Count occurrences
uniq -c file.txt

# Show only duplicates
uniq -d file.txt

# Show only unique lines
uniq -u file.txt
```

### 6. `cut` - Extract Columns

```bash
# Extract characters 1-5
cut -c1-5 file.txt

# Extract fields (tab-separated)
cut -f1,3 file.txt

# Extract fields (custom delimiter)
cut -d',' -f1,2 csvfile.csv
```

---

## Network Commands

### 1. `ping` - Test Network Connectivity

```bash
# Ping a host
ping google.com

# Ping specific number of times
ping -c 4 google.com

# Ping with specific interval
ping -i 2 google.com
```

### 2. `wget` and `curl` - Download Files

```bash
# Download file with wget
wget https://example.com/file.zip

# Download with custom name
wget -O myfile.zip https://example.com/file.zip

# Download with curl
curl -O https://example.com/file.zip

# Download with custom name using curl
curl -o myfile.zip https://example.com/file.zip

# Follow redirects
curl -L https://example.com/redirect-url
```

### 3. `ssh` - Secure Shell

```bash
# Connect to remote server
ssh user@hostname

# Connect with specific port
ssh -p 2222 user@hostname

# Execute command remotely
ssh user@hostname 'ls -la'

# SSH with key file
ssh -i ~/.ssh/mykey.pem user@hostname
```

### 4. `scp` - Secure Copy

```bash
# Copy file to remote server
scp file.txt user@hostname:/path/to/destination/

# Copy file from remote server
scp user@hostname:/path/to/file.txt ./

# Copy directory recursively
scp -r directory/ user@hostname:/path/to/destination/
```

---

## Archive and Compression

### 1. `tar` - Archive Files

```bash
# Create archive
tar -cvf archive.tar file1 file2 directory/

# Create compressed archive (gzip)
tar -czvf archive.tar.gz file1 file2 directory/

# Create compressed archive (bzip2)
tar -cjvf archive.tar.bz2 file1 file2 directory/

# Extract archive
tar -xvf archive.tar

# Extract compressed archive
tar -xzvf archive.tar.gz

# List archive contents
tar -tvf archive.tar
```

**Tar options:**
- `c`: Create archive
- `x`: Extract archive
- `v`: Verbose output
- `f`: Specify filename
- `z`: Gzip compression
- `j`: Bzip2 compression

### 2. `zip` and `unzip` - ZIP Archives

```bash
# Create zip archive
zip archive.zip file1 file2

# Create zip with directory
zip -r archive.zip directory/

# Extract zip archive
unzip archive.zip

# List zip contents
unzip -l archive.zip

# Extract to specific directory
unzip archive.zip -d /path/to/destination/
```

### 3. `gzip` and `gunzip` - Gzip Compression

```bash
# Compress file
gzip file.txt          # Creates file.txt.gz

# Decompress file
gunzip file.txt.gz     # Restores file.txt

# Keep original file while compressing
gzip -k file.txt
```

---

## Environment Variables

### 1. Viewing Environment Variables

```bash
# Show all environment variables
env

# Show specific variable
echo $HOME
echo $PATH
echo $USER

# Show variable with default value
echo ${MYVAR:-"default_value"}
```

### 2. Setting Environment Variables

```bash
# Set for current session
export MYVAR="hello world"

# Set temporarily for one command
MYVAR="value" command

# Add to PATH
export PATH=$PATH:/new/directory
```

### 3. Common Environment Variables

```bash
$HOME     # User's home directory
$PATH     # Executable search path
$USER     # Current username
$PWD      # Current working directory
$SHELL    # Current shell
$PS1      # Primary prompt string
```

### 4. Making Variables Permanent

Add to `~/.bashrc` or `~/.bash_profile`:

```bash
# Edit bash configuration
nano ~/.bashrc

# Add lines like:
export MYVAR="permanent_value"
export PATH=$PATH:/my/custom/path

# Reload configuration
source ~/.bashrc
```

---

## Bash Scripting Basics

### 1. Creating a Script

```bash
#!/bin/bash
# This is a comment

echo "Hello, World!"
echo "Current date: $(date)"
echo "Current user: $USER"
```

### 2. Making Script Executable

```bash
chmod +x myscript.sh
./myscript.sh
```

### 3. Variables in Scripts

```bash
#!/bin/bash

# Variable assignment (no spaces around =)
name="John"
age=25

echo "Name: $name"
echo "Age: $age"

# Command substitution
current_dir=$(pwd)
echo "Current directory: $current_dir"
```

### 4. User Input

```bash
#!/bin/bash

echo "What's your name?"
read name
echo "Hello, $name!"

# Read with prompt
read -p "Enter your age: " age
echo "You are $age years old"
```

### 5. Conditional Statements

```bash
#!/bin/bash

read -p "Enter a number: " num

if [ $num -gt 10 ]; then
    echo "Number is greater than 10"
elif [ $num -eq 10 ]; then
    echo "Number is equal to 10"
else
    echo "Number is less than 10"
fi
```

### 6. Loops

```bash
#!/bin/bash

# For loop
for i in {1..5}; do
    echo "Number: $i"
done

# For loop with files
for file in *.txt; do
    echo "Processing: $file"
done

# While loop
counter=1
while [ $counter -le 5 ]; do
    echo "Counter: $counter"
    ((counter++))
done
```

### 7. Functions

```bash
#!/bin/bash

# Function definition
greet() {
    echo "Hello, $1!"
}

# Function with return value
add_numbers() {
    local num1=$1
    local num2=$2
    echo $((num1 + num2))
}

# Function calls
greet "Alice"
result=$(add_numbers 5 3)
echo "5 + 3 = $result"
```

### 8. Command Line Arguments

```bash
#!/bin/bash

echo "Script name: $0"
echo "First argument: $1"
echo "Second argument: $2"
echo "Number of arguments: $#"
echo "All arguments: $@"
```

Run with:
```bash
./myscript.sh arg1 arg2 arg3
```

---

## Advanced Features

### 1. Pipes and Redirection

```bash
# Pipe output to another command
ls -la | grep "txt"

# Chain multiple commands
cat file.txt | grep "error" | wc -l

# Redirect output to file
ls -la > filelist.txt

# Append to file
echo "new line" >> file.txt

# Redirect error output
command 2> error.log

# Redirect both output and error
command > output.log 2>&1

# Input redirection
sort < unsorted.txt
```

### 2. Command Substitution

```bash
# Using $()
current_date=$(date)
echo "Today is $current_date"

# Using backticks (older syntax)
files=`ls -1 | wc -l`
echo "Number of files: $files"
```

### 3. Globbing and Wildcards

```bash
# Asterisk (*) - matches any characters
ls *.txt
rm temp*

# Question mark (?) - matches single character
ls file?.txt

# Square brackets [] - matches character set
ls file[123].txt
ls [a-z]*.txt

# Brace expansion {}
echo {1..10}
cp file.txt{,.backup}    # Copies file.txt to file.txt.backup
```

### 4. History and Command Line Editing

```bash
# View command history
history

# Execute last command
!!

# Execute command by number
!123

# Search history
Ctrl+R

# Execute last command starting with 'git'
!git
```

### 5. Aliases

```bash
# Create alias
alias ll='ls -la'
alias grep='grep --color=auto'

# View aliases
alias

# Make aliases permanent (add to ~/.bashrc)
echo "alias ll='ls -la'" >> ~/.bashrc
```

### 6. Tab Completion

```bash
# Complete command names
git <Tab><Tab>

# Complete file/directory names
cd Doc<Tab>

# Complete command options
ls --<Tab><Tab>
```

### 7. Keyboard Shortcuts

```bash
Ctrl+C    # Interrupt current command
Ctrl+Z    # Suspend current command
Ctrl+D    # End of file/logout
Ctrl+A    # Move to beginning of line
Ctrl+E    # Move to end of line
Ctrl+U    # Delete from cursor to beginning
Ctrl+K    # Delete from cursor to end
Ctrl+L    # Clear screen
```

---

## Practical Examples

### 1. Backup Script

```bash
#!/bin/bash
# Simple backup script

backup_dir="/backup"
source_dir="/home/user/documents"
date_stamp=$(date +%Y%m%d_%H%M%S)

# Create backup directory if it doesn't exist
mkdir -p "$backup_dir"

# Create compressed backup
tar -czf "$backup_dir/backup_$date_stamp.tar.gz" "$source_dir"

echo "Backup completed: backup_$date_stamp.tar.gz"
```

### 2. Log Analysis

```bash
#!/bin/bash
# Analyze web server logs

log_file="/var/log/apache2/access.log"

echo "=== Log Analysis Report ==="
echo "Total requests: $(wc -l < $log_file)"
echo "Unique IPs: $(awk '{print $1}' $log_file | sort -u | wc -l)"
echo "Top 5 IPs:"
awk '{print $1}' $log_file | sort | uniq -c | sort -nr | head -5
echo "404 errors: $(grep ' 404 ' $log_file | wc -l)"
```

### 3. System Monitoring

```bash
#!/bin/bash
# Simple system monitoring script

echo "=== System Status ==="
echo "Date: $(date)"
echo "Uptime: $(uptime)"
echo "Disk usage:"
df -h
echo "Memory usage:"
free -h
echo "CPU usage:"
top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1
```

### 4. File Organization

```bash
#!/bin/bash
# Organize files by extension

for file in *; do
    if [ -f "$file" ]; then
        extension="${file##*.}"
        if [ "$extension" != "$file" ]; then
            mkdir -p "$extension"
            mv "$file" "$extension/"
            echo "Moved $file to $extension/"
        fi
    fi
done
```

---

## Tips and Best Practices

### 1. Safety Tips

```bash
# Always use quotes around variables
rm "$filename"    # Good
rm $filename      # Bad (fails with spaces)

# Check if file exists before operations
if [ -f "$file" ]; then
    cp "$file" backup/
fi

# Use absolute paths in scripts
/usr/bin/python3 script.py    # Good
python3 script.py             # May fail if not in PATH
```

### 2. Debugging Scripts

```bash
# Run script in debug mode
bash -x myscript.sh

# Add debug info to script
set -x    # Enable debugging
set +x    # Disable debugging

# Exit on error
set -e
```

### 3. Performance Tips

```bash
# Use built-in commands when possible
if [[ -f "$file" ]]; then    # Built-in test
if [ -f "$file" ]; then      # External test command

# Avoid unnecessary subshells
var=${var:-default}          # Good
var=$(echo ${var:-default})  # Unnecessary subshell
```

---

## Common Command Combinations

### File Management

```bash
# Find and delete old files
find /tmp -name "*.tmp" -mtime +7 -delete

# Copy only newer files
rsync -av source/ destination/

# Find large files
find . -type f -size +100M | head -10

# Count files by extension
find . -name "*.txt" | wc -l
```

### Text Processing

```bash
# Remove duplicate lines from file
sort file.txt | uniq > cleaned.txt

# Find lines common to two files
comm -12 <(sort file1.txt) <(sort file2.txt)

# Replace text in multiple files
find . -name "*.txt" -exec sed -i 's/old/new/g' {} \;

# Extract email addresses
grep -oE '\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b' file.txt
```

### System Administration

```bash
# Monitor log files in real-time
tail -f /var/log/syslog

# Check which process is using a port
lsof -i :8080

# Find processes using most CPU
ps aux --sort=-%cpu | head

# Clean up old log files
find /var/log -name "*.log" -mtime +30 -delete
```

---

## Resources for Further Learning

### Man Pages
```bash
man command_name    # View manual page
man -k keyword      # Search manual pages
```

### Online Resources
- [Bash Manual](https://www.gnu.org/software/bash/manual/)
- [ShellCheck](https://www.shellcheck.net/) - Online shell script validator
- [Explain Shell](https://explainshell.com/) - Breakdown complex commands

### Practice
- Try commands in a safe environment
- Write small scripts to automate daily tasks
- Read other people's scripts on GitHub
- Practice with online bash tutorials

---

This guide covers the essential bash commands and concepts you'll need for daily command-line work. Start with the basic commands and gradually work your way up to scripting and advanced features. Remember: practice makes perfect!