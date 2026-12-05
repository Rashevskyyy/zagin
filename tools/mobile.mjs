// Prepares the single-file web build for Capacitor: copies dist/index.html into
// www/ (Capacitor's webDir) and syncs any native platforms that already exist.
// First-time setup on a machine with Android Studio / Xcode:
//   npm run mobile:prepare && npx cap add android   (or: npx cap add ios)
import { existsSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
if (!process.argv.includes('--no-build')) run('npm run build');
if (!existsSync('dist/index.html')) throw new Error('dist/index.html is missing: the build did not run');

mkdirSync('www', { recursive: true });
copyFileSync('dist/index.html', 'www/index.html');
console.log(`www/index.html ready (${(statSync('www/index.html').size / 1024).toFixed(0)} KB)`);

const platforms = ['android', 'ios'].filter((p) => existsSync(p));
if (platforms.length) run('npx cap sync');
else console.log('No native platforms yet. Add one with: npx cap add android');
