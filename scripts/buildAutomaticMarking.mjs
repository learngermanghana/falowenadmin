// Bundle the SAME tutor marking pipeline for Firebase; do not fork its parsers.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..');
if (!process.argv.includes('--prepared') && !process.argv.includes('--offline')) execFileSync(process.execPath, ['scripts/syncCourseMarkingSnapshot.mjs'], { cwd: root, stdio: 'inherit' });
// Firebase must bundle the committed Admin marking source, not mutate it by
// replaying legacy source-rewrite scripts. Several older patch scripts refer
// to removed Live Classes UI and transaction imports. Keep the old patching
// route available explicitly for maintenance, never as an implicit deploy step.
JSON.parse(fs.readFileSync(path.join(root, 'src/data/answers_dictionary.json'), 'utf8'));
if (process.argv.includes('--legacy-source-patches') && !process.argv.includes('--prepared')) {
  const commands = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).scripts['sync:build'].split(' && ');
  let markingPatches = false;
  for (const command of commands) {
    if (command === 'node scripts/repairAnswersJson.mjs') markingPatches = true;
    if (command === 'node scripts/patchA1AttendanceDayLabels.mjs') break;
    if (markingPatches && /^node scripts\/[^ ]+\.mjs$/.test(command))
      execFileSync(process.execPath, [command.slice(5)], { cwd: root, stdio: 'inherit' });
  }
}
execFileSync(process.execPath, ['--test', 'tests/course-marking-current-contract.test.js', 'tests/a2-b1-lesson-profile.test.js', 'tests/a2-writing-formats.test.js', 'functions/markingReliability.test.cjs', 'tests/ai-marking-transport.test.js'], { cwd: root, stdio: 'inherit' });
await build({
  stdin: { contents: `export { markSubmissionWithAI } from './src/services/markingService.js';\nexport { canonicalCourseReference } from './src/utils/canonicalCourseReference.js';`, resolveDir: root },
  outfile: path.join(root, 'functions/automaticMarkingPipeline.cjs'),
  bundle: true, minify: true, platform: 'node', target: 'node22', format: 'cjs',
  external: ['firebase-admin', './automaticMarkingContext.js'],
  define: { 'import.meta.env': '{}' },
  plugins: [{ name: 'server-marking-adapters', setup(build) {
    build.onResolve({ filter: /firebase\/firestore$|\/firebase\.js$/ }, () => ({ path: path.join(root, 'scripts/automatic-marking/firebase.mjs') }));
    // Only the Firebase bundle uses the worker-scoped transport; the browser
    // must always obtain a real Firebase ID token before sending learner work.
    build.onResolve({ filter: /^\.\/aiMarkingRequest\.js$/ }, () => ({ path: './automaticMarkingContext.js', external: true }));
    build.onLoad({ filter: /src\/services\/(markingService|markingServiceBase)\.js$/ }, async ({ path: file }) => ({
      contents: `import { markingTransport } from './automaticMarkingContext.js';\n` + fs.readFileSync(file, 'utf8').replace(/\bfetch\(/g, 'markingTransport('), loader: 'js', resolveDir: path.dirname(file),
    }));
  }}],
});

// Generate the worker adapter from the same source used by the tutor UI.
await build({
  entryPoints: [path.join(root, 'src/utils/a1FamilyRecordingReference.js')],
  outfile: path.join(root, 'functions/a1FamilyRecordingReference.js'),
  bundle: true, platform: 'node', target: 'node22', format: 'cjs',
});
