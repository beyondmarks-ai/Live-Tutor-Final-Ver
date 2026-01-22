git init
git add .
git commit -m "Initial commit - Live Tutor Final Ver"
git branch -M main
if (git remote get-url origin) {
    git remote set-url origin https://github.com/beyondmarks-ai/Live-Tutor-Final-Ver.git
} else {
    git remote add origin https://github.com/beyondmarks-ai/Live-Tutor-Final-Ver.git
}
Write-Host "Git repository initialized and committed locally."
Write-Host "Run 'git push -u origin main' to push to GitHub."
