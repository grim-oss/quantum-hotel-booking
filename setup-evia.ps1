# Save as: setup-evia.ps1 in C:\Users\user\Desktop\EVIA\evia

Write-Host "🚀 Setting up EVIA Quantum Hotel Booking..." -ForegroundColor Cyan

# 1. Create root package.json
$rootPackageJson = @'
{
  "name": "evia-ultimate-hotel-booking",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "QUANTUM-CORE-THREAD",
    "AI-THREAD",
    "BLOCKCHAIN-THREAD", 
    "SPATIAL-IOT-THREAD",
    "APPS-THREAD/*",
    "THREAD-ORCHESTRATION"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "dev:all": "turbo run dev --parallel",
    "build": "turbo run build",
    "build:all": "turbo run build",
    "test": "turbo run test",
    "test:all": "turbo run test",
    "lint": "turbo run lint",
    "format": "prettier --write \"**/*.{ts,tsx,md}\"",
    "clean": "turbo run clean",
    "setup": "node scripts/setup.js"
  },
  "devDependencies": {
    "turbo": "^1.10.16",
    "typescript": "^5.3.3",
    "@types/node": "^20.10.5",
    "prettier": "^3.1.1"
  },
  "engines": {
    "node": ">=18.0.0",
    "pnpm": ">=8.0.0"
  },
  "packageManager": "pnpm@8.15.0"
}
'@

Set-Content -Path "package.json" -Value $rootPackageJson
Write-Host "✅ Created root package.json" -ForegroundColor Green

# 2. Create turbo.json
$turboJson = @'
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env.*local"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["build"],
      "inputs": ["src/**/*.tsx", "src/**/*.ts", "test/**/*.ts", "test/**/*.tsx"],
      "outputs": []
    },
    "lint": {
      "outputs": []
    },
    "clean": {
      "cache": false
    }
  }
}
'@

Set-Content -Path "turbo.json" -Value $turboJson
Write-Host "✅ Created turbo.json" -ForegroundColor Green

# 3. Create pnpm-workspace.yaml
$pnpmWorkspace = @'
packages:
  - "QUANTUM-CORE-THREAD"
  - "AI-THREAD"
  - "BLOCKCHAIN-THREAD"
  - "SPATIAL-IOT-THREAD"
  - "APPS-THREAD/*"
  - "THREAD-ORCHESTRATION"
'@

Set-Content -Path "pnpm-workspace.yaml" -Value $pnpmWorkspace
Write-Host "✅ Created pnpm-workspace.yaml" -ForegroundColor Green

# 4. Create .gitignore
$gitignore = @'
# Dependencies
node_modules
.pnp
.pnp.js

# Build
dist
build
.next
out

# Environment
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*
.pnpm-debug.log*

# Runtime
*.pid
*.seed
*.pid.lock

# Coverage
coverage
*.lcov

# Editor
.vscode
.idea
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Turbo
.turbo

# TypeScript
*.tsbuildinfo

# Quantum
*.quantum
*.entangled
*.superposition
'@

Set-Content -Path ".gitignore" -Value $gitignore
Write-Host "✅ Created .gitignore" -ForegroundColor Green

# 5. Create tsconfig.base.json
$tsconfigBase = @'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "allowSyntheticDefaultImports": true,
    "forceConsistentCasingInFileNames": true,
    "esModuleInterop": true
  }
}
'@

Set-Content -Path "tsconfig.base.json" -Value $tsconfigBase
Write-Host "✅ Created tsconfig.base.json" -ForegroundColor Green

Write-Host "`n🎉 Basic setup complete!" -ForegroundColor Cyan
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Run: pnpm install" -ForegroundColor White
Write-Host "2. Run: pnpm dev" -ForegroundColor White