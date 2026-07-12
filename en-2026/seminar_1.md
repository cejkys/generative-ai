# I. Setting up the development environment

This first seminar gets your machine ready for the whole course: a code editor, Git, Node.js, a Git hosting account, and an SSH key wired into both your system and your account. Follow the section for **your operating system** where the steps differ (Windows / macOS / Ubuntu).

> You need to be able to test your app in a local browser during development (dev mode). Everything below is the baseline every later seminar assumes.

By the end you will have:

- **VS Code** installed and opening from the terminal.
- **Git** installed and configured with your name and email.
- **Node.js (LTS) + npm**.
- *(Optional)* **Python 3** -- recommended if your project is data-science, scientific, or otherwise technical.
- A **GitHub** account (or a GitLab / Bitbucket alternative) with an empty test repository.
- An **SSH key** loaded automatically at every login, registered with your account, and added to the shared course spreadsheet.

---

## 1) Install VS Code

[Visual Studio Code](https://code.visualstudio.com) is our default editor. Alternatives that work the same way for this course: [Cursor](https://cursor.com/download), [Google Antigravity](https://antigravity.google).

### Windows

- Download the **User Installer** (64-bit) from [code.visualstudio.com/download](https://code.visualstudio.com/download).
- Run it and keep the defaults. **Leave "Add to PATH" checked** so the `code` command works in the terminal.

### macOS

- Download the **macOS Universal** build from [code.visualstudio.com/download](https://code.visualstudio.com/download).
- Move **Visual Studio Code.app** into `/Applications`.
- Open VS Code, then press `Cmd+Shift+P` → run **Shell Command: Install 'code' command in PATH**.

### Ubuntu

The cleanest way is the official APT repository (gives automatic updates):

```bash
sudo apt-get install -y wget gpg
wget -qO- https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor > packages.microsoft.gpg
sudo install -D -o root -g root -m 644 packages.microsoft.gpg /etc/apt/keyrings/packages.microsoft.gpg
echo "deb [arch=amd64,arm64,armhf signed-by=/etc/apt/keyrings/packages.microsoft.gpg] https://packages.microsoft.com/repos/code stable main" \
  | sudo tee /etc/apt/sources.list.d/vscode.list > /dev/null
rm -f packages.microsoft.gpg
sudo apt-get update
sudo apt-get install -y code
```

> Simpler alternative: `sudo snap install code --classic`.

**Verify (any OS):** open a terminal and run `code --version`.

### Add the Remote - SSH extension

Later seminars connect VS Code directly to a remote server over SSH so you can edit files and run a terminal there as if they were local. Install the extension now so it is ready.

- Open VS Code and press `Ctrl+Shift+X` (macOS: `Cmd+Shift+X`) to open the **Extensions** view.
- Search for **Remote - SSH** (publisher **Microsoft**) and click **Install**.
- Alternatively, install it from the terminal:

```bash
code --install-extension ms-vscode-remote.remote-ssh
```

> Once you have an SSH key set up (section 6) and a server to connect to, you open a remote session with `F1` → **Remote-SSH: Connect to Host…**. We use this from seminar 7 onward.

**Verify:** `code --list-extensions | grep remote-ssh` should print `ms-vscode-remote.remote-ssh`.

---

## 2) Install Git

### Windows

Install **Git for Windows** to get the `git` command. On Windows we run the course commands in **PowerShell** -- it has a built-in OpenSSH client and works with everything we install -- not Git Bash or CMD.

- Download and install from [git-scm.com/download/win](https://git-scm.com/download/win). Keep the default options.
- Open **PowerShell** from the Start menu (search for "PowerShell").
- Some tools we install run PowerShell scripts, which are blocked by default. Open **PowerShell as Administrator** (right-click → **Run as administrator**) and allow local scripts once:

```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

> `RemoteSigned` lets scripts you write locally run, while still blocking unsigned scripts downloaded from the internet. `-Scope CurrentUser` keeps the change to your account only.

### macOS

Git is usually preinstalled. Trigger the Command Line Tools install if it is missing:

```bash
xcode-select --install
```

### Ubuntu

```bash
sudo apt-get update
sudo apt-get install -y git
```

**Verify (any OS):** `git --version`.

Then set your identity once (used on every commit):

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

---

## 3) Install Node.js and npm

Install the **LTS** (Long-Term Support) release of Node.js. The installer bundles **npm** (Node's package manager), so you get both the `node` and `npm` commands at once.

### Windows

- Download the **LTS** Windows Installer (`.msi`) from [nodejs.org/en/download](https://nodejs.org/en/download) and run it, keeping the defaults (npm is included).
- Alternatively, in PowerShell:

```powershell
winget install OpenJS.NodeJS.LTS
```

> Open a **new** PowerShell window afterwards so the updated PATH takes effect.

### macOS

- Download the **LTS** macOS Installer (`.pkg`) from [nodejs.org/en/download](https://nodejs.org/en/download) and run it (npm is included).
- If you use Homebrew, `brew install node` works too.

### Ubuntu

Install the current LTS from the official NodeSource repository (gives a recent Node, unlike the default apt package):

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verify (any OS):** `node -v && npm -v`.

---

## 4) (Optional) Install Python

Install Python only if your project is **data-science, scientific, or otherwise technical/ML** -- data analysis, Jupyter notebooks, libraries like pandas or scikit-learn, or a Python backend (FastAPI, Flask). For a plain Node.js web app you can skip this section.

### Windows

- Download the latest stable release from [python.org/downloads](https://www.python.org/downloads/) and run the installer.
- **Check "Add python.exe to PATH"** on the first installer screen before clicking Install.
- Alternatively, in PowerShell run `winget search Python.Python` to find the newest version, then install it, e.g. `winget install Python.Python.3.13`.

### macOS

- Download the macOS installer from [python.org/downloads](https://www.python.org/downloads/) and run it.
- If you use Homebrew, `brew install python` works too.

### Ubuntu

```bash
sudo apt-get update
sudo apt-get install -y python3 python3-pip python3-venv
```

**Verify:** `python3 --version` and `pip3 --version` (on Windows: `python --version` and `pip --version`).

> Tip: keep each project's packages isolated in a virtual environment. In the project folder run `python3 -m venv .venv`, then activate it with `source .venv/bin/activate` (macOS / Ubuntu) or `.venv\Scripts\Activate.ps1` (PowerShell).

---

## 5) Create a Git hosting account

You need a place to host your repositories. We use **GitHub** in the course; the alternatives work the same way for Git purposes.

- Sign up: [github.com/signup](https://github.com/signup) (you can register with a Google account).

### Alternatives

| Service | Sign-up | Good to know |
|---|---|---|
| **GitHub** (course default) | [github.com/signup](https://github.com/signup) | Largest ecosystem; most tutorials and CI examples target it. |
| **GitLab** | [gitlab.com/users/sign_up](https://gitlab.com/users/sign_up) | Strong built-in CI/CD; can be self-hosted for free. |
| **Bitbucket** | [bitbucket.org/account/signup](https://bitbucket.org/account/signup) | Integrates tightly with Atlassian (Jira, Trello). |

> The rest of the course assumes GitHub. If you pick an alternative, the SSH step below is identical -- only the "add key to account" page differs.

Create an empty test repository so you have somewhere to push: on GitHub go to [github.com/new](https://github.com/new), give it a name, and create it (no README needed).

---

## 6) Create an SSH key and use it permanently

An SSH key lets you push to your repositories without typing a password each time.

### 6a) Generate the key

In the terminal (macOS / Ubuntu) or **PowerShell** (Windows):

```bash
# generate an Ed25519 key; use the email of your Git account
ssh-keygen -t ed25519 -C "you@example.com" -f ~/.ssh/id_ed25519
```

Press Enter to accept the default location. You may set a passphrase (or ignore by pressing ENTER) -- the next step makes sure you only type it once per session.

### 6b) Load the key automatically at every login

So you do not have to run `ssh-add` by hand every time, configure the SSH agent per OS.

**Windows** -- do everything in **PowerShell**. First enable the built-in OpenSSH Authentication Agent so it starts on every boot. In **PowerShell as Administrator**:

```powershell
Set-Service ssh-agent -StartupType Automatic
Start-Service ssh-agent
```

Next lock down the private key's file permissions -- `ssh-add` refuses a key that other accounts can read. In a normal **PowerShell** window:

```powershell
icacls "$env:USERPROFILE\.ssh\id_ed25519" /inheritance:r /grant:r "$($env:USERNAME):F"
```

Then add the key to the agent once:

```powershell
ssh-add "$env:USERPROFILE\.ssh\id_ed25519"
```

> The Windows ssh-agent stores added keys in the registry, so the key stays loaded after every reboot -- you run `ssh-add` only once, not at each login.

**macOS** -- store the passphrase in the Keychain and auto-load the key. Add this to `~/.ssh/config` (create the file if needed):

```
Host github.com
  AddKeysToAgent yes
  UseKeychain yes
  IdentityFile ~/.ssh/id_ed25519
```

Then load it once into the Keychain:

```bash
ssh-add --apple-use-keychain ~/.ssh/id_ed25519
```

**Ubuntu** -- most desktops start an SSH agent on login. Tell SSH to add the key on first use by adding this to `~/.ssh/config`:

```
Host github.com
  AddKeysToAgent yes
  IdentityFile ~/.ssh/id_ed25519
```

On a headless/server shell you can start the agent manually per session:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

### 6c) Upload the public key to GitHub

Copy the **public** key (the `.pub` file -- never share the private one):

```bash
cat ~/.ssh/id_ed25519.pub
```

> On Windows PowerShell, `cat` also works (it is an alias for `Get-Content`), or run `Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub"`.

- On GitHub: **Settings → SSH and GPG keys → New SSH key** → paste the output → **Add SSH key**.
- On GitLab: **Preferences → SSH Keys**. On Bitbucket: **Personal settings → SSH keys**.

### 6d) Add your public key to the course spreadsheet

Later in the course the administrator sets up a **virtual private server (VPS)** for each of you. You will reach it two ways: over **SSH** for a terminal and file access, and over **HTTPS** at your own `<surname>.aibr.cz` subdomain once your app is deployed. SSH access is granted by your **public key** -- that is why the admin needs it up front -- so paste it into the shared course spreadsheet now.

Print the public key and copy the whole line:

```bash
cat ~/.ssh/id_ed25519.pub
```

It is one long line that starts with `ssh-ed25519` and ends with your email. Open the shared course spreadsheet and paste it on the row with your name: [course spreadsheet (SharePoint)](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw).

> Paste the **public** key (`.pub`) only. Your private key -- the file `id_ed25519` with no extension -- must never leave your machine.

### 6e) Verify the connection

```bash
ssh -T git@github.com
```

You should see a message like *"Hi <username>! You've successfully authenticated…"*. That confirms the key works.

---

## 7) Checkpoint

Run these and confirm each prints a version or succeeds:

```bash
code --version
code --list-extensions | grep remote-ssh
git --version
node -v && npm -v
ssh -T git@github.com
```

> If you installed Python, `python3 --version` (Windows: `python --version`) should also print a version.

If all of these work, your environment is ready for the next seminar.
