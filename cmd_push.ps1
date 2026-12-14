# cmd_push.ps1 - stage, commit, sync and push the current branch
# Usage: right-click > Run with PowerShell, or:  .\cmd_push.ps1

# Always run from the folder this script lives in
Set-Location -LiteralPath $PSScriptRoot

function Fail([string]$Message) {
    Write-Host "ERROR: $Message" -ForegroundColor Red
    exit 1
}

# --- Pre-checks -------------------------------------------------------------
git rev-parse --is-inside-work-tree 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { Fail "Not a git repository: $PSScriptRoot" }

$gitDir = (git rev-parse --git-dir).Trim()
foreach ($state in 'rebase-merge', 'rebase-apply', 'MERGE_HEAD', 'CHERRY_PICK_HEAD') {
    if (Test-Path (Join-Path $gitDir $state)) {
        Fail "A merge/rebase is already in progress. Finish or abort it first (git rebase --abort / git merge --abort)."
    }
}

$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if ($LASTEXITCODE -ne 0 -or $branch -eq 'HEAD') {
    Fail "You are on a detached HEAD. Switch to a branch first (git switch main)."
}

$remote = 'origin'
git remote get-url $remote 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    Fail "Remote '$remote' is not configured. Add one with: git remote add origin <url>"
}

Write-Host "Branch : $branch" -ForegroundColor Cyan
Write-Host "Remote : $remote ($(git remote get-url $remote))" -ForegroundColor Cyan

# --- 1. Stage everything (modified, new and deleted files) --------------------
git add -A
if ($LASTEXITCODE -ne 0) { Fail "git add failed." }

# --- 2. Commit only if something is actually staged ---------------------------
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
    $message = Get-Date -Format 'yyyy-MM-dd-HH:mm:ss'
    git commit -m $message
    if ($LASTEXITCODE -ne 0) { Fail "git commit failed." }
    Write-Host "Committed: $message" -ForegroundColor Green
}
else {
    Write-Host "No local changes to commit." -ForegroundColor Yellow
}

# --- 3. Pull latest from the remote (rebase) if the branch exists there -------
git ls-remote --exit-code --heads $remote $branch 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) {
    git pull --rebase $remote $branch
    if ($LASTEXITCODE -ne 0) {
        git rebase --abort 2>$null | Out-Null
        Fail "Pull failed (merge conflict or network issue). Your commit is safe locally. Resolve manually or retry."
    }
}

# --- 4. Push and make sure the branch tracks origin ---------------------------
git push --set-upstream $remote $branch
if ($LASTEXITCODE -ne 0) { Fail "git push failed." }

Write-Host "Done. '$branch' is up to date on $remote." -ForegroundColor Green
exit 0
