# I. Setting up the development environment

This first seminar gets your machine ready for the whole course: a code editor, a Git hosting account, and an SSH key wired into both your system and your account. Follow the section for **your operating system** where the steps differ (Windows / macOS / Ubuntu).

> Your computer only needs an editor and an SSH key this term. **Git, Node.js, Python and the rest of the toolchain get installed on your course server** (seminar 3), where the app is built and runs -- you reach it from VS Code over SSH and test it in your local browser. So there is nothing to install locally beyond VS Code.

By the end you will have:

- **VS Code** installed and opening from the terminal, with the **Remote - SSH** extension.
- A **GitHub** account (or a GitLab / Bitbucket alternative).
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

> Once you have an SSH key set up (section 3) and a server to connect to, you open a remote session with `F1` → **Remote-SSH: Connect to Host…**. We use this from seminar 7 onward.

**Verify:** `code --list-extensions | grep remote-ssh` should print `ms-vscode-remote.remote-ssh`.

---

## 2) Create a Git hosting account

You need a place to host your repositories. We use **GitHub** in the course; the alternatives work the same way for Git purposes.

- Sign up: [github.com/signup](https://github.com/signup) (you can register with a Google account).

### Alternatives

| Service | Sign-up | Good to know |
|---|---|---|
| **GitHub** (course default) | [github.com/signup](https://github.com/signup) | Largest ecosystem; most tutorials and CI examples target it. |
| **GitLab** | [gitlab.com/users/sign_up](https://gitlab.com/users/sign_up) | Strong built-in CI/CD; can be self-hosted for free. |
| **Bitbucket** | [bitbucket.org/account/signup](https://bitbucket.org/account/signup) | Integrates tightly with Atlassian (Jira, Trello). |

> The rest of the course assumes GitHub. If you pick an alternative, the SSH step below is identical -- only the "add key to account" page differs.

---

## 3) Create an SSH key and use it permanently

An SSH key lets you push to your repositories without typing a password each time.

### 3a) Generate the key

**Windows** -- in **PowerShell**, first move to your home folder and make sure a `.ssh` folder exists there, then generate the key inside it:

```powershell
# go to your home folder and create the .ssh folder if it is missing
cd $env:USERPROFILE
New-Item -ItemType Directory -Force -Path .ssh | Out-Null

# generate an Ed25519 key; use the email of your Git account
ssh-keygen -t ed25519 -C "you@example.com" -f "$env:USERPROFILE\.ssh\id_ed25519"
```

**macOS / Ubuntu** -- in the terminal:

```bash
# generate an Ed25519 key; use the email of your Git account
ssh-keygen -t ed25519 -C "you@example.com" -f ~/.ssh/id_ed25519
```

Press Enter through the prompts to accept the default location. You may set a passphrase or leave it empty by pressing Enter -- the next step makes sure you only type any passphrase once per session.

### 3b) Load the key automatically at every login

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

### 3c) Upload the public key to GitHub

Copy the **public** key (the `.pub` file -- never share the private one):

```bash
cat ~/.ssh/id_ed25519.pub
```

> On Windows PowerShell, `cat` also works (it is an alias for `Get-Content`), or run `Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub"`.

- On GitHub: **Settings → SSH and GPG keys → New SSH key** → paste the output → **Add SSH key**.
- On GitLab: **Preferences → SSH Keys**. On Bitbucket: **Personal settings → SSH keys**.

### 3d) Add your public key to the course spreadsheet

Later in the course the administrator sets up a **virtual private server (VPS)** for each of you. You will reach it two ways: over **SSH** for a terminal and file access, and over **HTTPS** at your own `<surname>.aibr.cz` subdomain once your app is deployed. SSH access is granted by your **public key** -- that is why the admin needs it up front -- so paste it into the shared course spreadsheet now.

Print the public key and copy the whole line:

```bash
cat ~/.ssh/id_ed25519.pub
```

It is one long line that starts with `ssh-ed25519` and ends with your email. Open the shared course spreadsheet and paste it on the row with your name: [course spreadsheet (SharePoint)](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw).

> Paste the **public** key (`.pub`) only. Your private key -- the file `id_ed25519` with no extension -- must never leave your machine.

### 3e) Verify the connection

```bash
ssh -T git@github.com
```

You should see a message like *"Hi <username>! You've successfully authenticated…"*. That confirms the key works.

---

## 4) Checkpoint

Run these and confirm each prints a version or succeeds:

```bash
code --version
code --list-extensions | grep remote-ssh
ssh -T git@github.com
```

If all of these work, your environment is ready for the next seminar.
