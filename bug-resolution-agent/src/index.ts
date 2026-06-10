import { buildContext } from './analyzers/buildContext';
import { flowAnalyzer } from './analyzers/flowAnalyzer';
import { generateReport } from './reports/generateReport';

function log(message: string): void {
  const ts = new Date().toISOString().slice(11, 19);
  console.log(`[${ts}] ${message}`);
}

async function run(): Promise<void> {
  const ticketId = process.argv[2];

  if (!ticketId) {
    console.error('Usage: npm start <ticket-id>');
    console.error('Example: npm start 12345');
    process.exit(1);
  }

  log(`Fetching ticket: ${ticketId}`);
  const context = await buildContext(ticketId);
  log(`Ticket loaded — "${context.ticket.title}" [${context.ticket.type}] ${context.ticket.state}`);
  log(`Source files: ${context.sourceCode.length} | Flow docs: ${context.flowDocuments.length}`);

  log('Analysing with Claude...');
  const analysis = await flowAnalyzer(context);
  log(`Analysis complete — ${analysis.affectedFiles.length} affected files, ${analysis.proposedFixes.length} proposed fixes`);

  log('Generating report...');
  const reportPath = generateReport(context.ticket, analysis);

  log(`Done. Report saved to: ${reportPath}`);
}

run().catch((err: Error) => {
  console.error(`\n[ERROR] ${err.message}`);
  process.exit(1);
});
