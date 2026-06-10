import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config';
import type { BugContext, AnalysisResult } from '../types';

const client = new Anthropic({ apiKey: config.anthropicApiKey });

const SYSTEM_PROMPT = `You are a senior software engineer specialising in bug analysis and root cause investigation.
Your job is to compare a bug ticket, flow specification documents, and the actual source code implementation,
then identify exactly where and why the implementation diverges from the spec.
Always be specific: name files, functions, and line ranges where possible.
Return ONLY valid JSON — no markdown fencing, no prose outside the JSON object.`;

function buildPrompt(context: BugContext): string {
  const docsSection = context.flowDocuments
    .map((d) => `=== ${d.name} ===\n${d.content}`)
    .join('\n\n');

  const codeSection = context.sourceCode
    .map((f) => `=== ${f.path} ===\n${f.content}`)
    .join('\n\n');

  return `TICKET ID: ${context.ticketId}
TITLE: ${context.ticket.title}
TYPE: ${context.ticket.type}
STATE: ${context.ticket.state}
PRIORITY: ${context.ticket.priority}
${context.ticket.assignedTo ? `ASSIGNED TO: ${context.ticket.assignedTo}` : ''}
${context.ticket.tags.length ? `TAGS: ${context.ticket.tags.join(', ')}` : ''}

DESCRIPTION:
${context.ticket.description || '(no description provided)'}

---

FLOW SPECIFICATION DOCUMENTS:
${docsSection || '(no flow documents found)'}

---

SOURCE CODE:
${codeSection || '(no source files found)'}

---

Analyse the above and return a JSON object with exactly this shape:

{
  "rootCause": "A precise explanation of why the bug exists — what was missing, wrong, or misaligned with the spec",
  "affectedFiles": ["relative/path/to/file.ts"],
  "missingRequirements": ["Each requirement from the flow doc that is not correctly implemented"],
  "recommendations": ["Ordered list of concrete actions to resolve the bug"],
  "proposedFixes": [
    {
      "file": "relative/path/to/file.ts",
      "description": "What to change and why",
      "code": "Optional corrected code snippet — omit if not applicable"
    }
  ]
}`;
}

export async function flowAnalyzer(context: BugContext): Promise<AnalysisResult> {
  const response = await client.messages.create({
    model: config.model,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildPrompt(context) }],
  });

  const block = response.content[0];
  if (block.type !== 'text') {
    throw new Error('Unexpected response type from Claude API.');
  }

  try {
    return JSON.parse(block.text) as AnalysisResult;
  } catch {
    throw new Error(
      `Claude returned non-JSON output. Partial response:\n${block.text.slice(0, 300)}`,
    );
  }
}
