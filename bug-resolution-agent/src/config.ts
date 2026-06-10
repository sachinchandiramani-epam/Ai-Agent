import { config as loadEnv } from 'dotenv';

loadEnv();

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}\n` +
      `Copy .env.example to .env and fill in your credentials.`,
    );
  }
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const config = {
  anthropicApiKey: required('ANTHROPIC_API_KEY'),
  azure: {
    url: required('AZURE_DEVOPS_URL'),
    pat: required('AZURE_PAT'),
  },
  model: optional('CLAUDE_MODEL', 'claude-opus-4-8'),
  paths: {
    src: optional('SRC_PATH', 'src'),
    docs: optional('DOCS_PATH', 'docs'),
    reports: optional('REPORTS_PATH', 'reports'),
  },
} as const;
