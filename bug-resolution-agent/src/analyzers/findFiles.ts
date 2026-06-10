import { globSync } from 'glob';
import { config } from '../config';

const SOURCE_IGNORE = [
  '**/*.test.ts',
  '**/*.test.tsx',
  '**/*.spec.ts',
  '**/*.spec.tsx',
  '**/node_modules/**',
  '**/dist/**',
];

export function findSourceFiles(extensions: string[] = ['ts', 'tsx']): string[] {
  const pattern = `${config.paths.src}/**/*.{${extensions.join(',')}}`;
  return globSync(pattern, { ignore: SOURCE_IGNORE });
}

export function findDocFiles(): string[] {
  return globSync(`${config.paths.docs}/**/*.md`);
}
