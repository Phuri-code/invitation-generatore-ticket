# move to the script folder so the paths below work
Set-Location -LiteralPath $PSScriptRoot

# Stage all changes in the current directory (modified and untracked files)
git add .

# Pull the latest changes from the remote branch into the current branch
git pull

# Commit the staged changes using the current date and time as the commit message
git commit -m "$(Get-Date -Format 'yyyy-MM-dd-HH:mm:ss')"

# Push the local commits to the remote branch
# git push
# git rebase
git push --set-upstream origin $(git rev-parse --abbrev-ref HEAD)
