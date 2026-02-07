{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable",
      "WebWorker",
      "WebAssembly"
    ],
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": false,
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noImplicitOverride": true,
    "useUnknownInCatchVariables": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@quantum-thread/*": ["../../quantum-core-thread/src/*"],
      "@ai-thread/*": ["../../ai-thread/src/*"],
      "@blockchain-thread/*": ["../../blockchain-thread/src/*"],
      "@shared/*": ["../../shared/*"],
      "@test-utils/*": ["../../tests/utils/*"]
    },
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "types": [
      "vitest/globals",
      "node",
      "react",
      "react-dom",
      "three",
      "@types/three",
      "@testing-library/jest-dom"
    ]
  },
  "include": [
    "src/**/*",
    "tests/**/*",
    "scripts/**/*",
    "vite.config.ts",
    "vitest.config.ts"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "coverage",
    "**/*.test.ts",
    "**/*.spec.ts",
    "**/__mocks__/**"
  ],
  "references": [
    {
      "path": "../../quantum-core-thread"
    },
    {
      "path": "../../ai-thread"
    },
    {
      "path": "../../shared"
    }
  ],
  "ts-node": {
    "transpileOnly": true,
    "compilerOptions": {
      "module": "CommonJS"
    }
  }
}