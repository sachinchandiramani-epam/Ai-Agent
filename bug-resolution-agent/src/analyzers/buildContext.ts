import fs from 'fs';
import path from 'path';
import { getWorkItem } from '../tickets/azureClient';
import { findSourceFiles, findDocFiles } from './findFiles';
import type { BugContext } from '../types';

export async function buildContext(ticketId: string): Promise<BugContext> {
  const ticket = await getWorkItem(ticketId);

  const docPaths = findDocFiles();
  const flowDocuments = docPaths.map((filePath) => ({
    name: path.basename(filePath),
    content: fs.readFileSync(filePath, 'utf8'),
  }));

  const sourcePaths = findSourceFiles();
  const sourceCode = sourcePaths.map((filePath) => ({
    path: filePath,
    content: fs.readFileSync(filePath, 'utf8'),
  }));

  return {
    ticketId,
    ticket,
    flowDocuments,
    sourceCode,
  };
}
