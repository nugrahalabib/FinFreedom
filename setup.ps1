Write-Host "FinFreedom Setup" -ForegroundColor Green

Set-Location $PSScriptRoot

Write-Host "Installing dependencies..."
npm install

Write-Host "Generating Prisma client..."
Set-Location packages/database
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
Set-Location ../..

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "Run: npm run dev"
Write-Host "Demo login: demo@finfreedom.id / demo123456"
