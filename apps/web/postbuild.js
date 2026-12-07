const fs = require('fs');
const path = require('path');

const standaloneDir = path.join(__dirname, '.next', 'standalone');
const nestedWeb = fs.existsSync(path.join(standaloneDir, 'apps', 'web'))
  ? path.join(standaloneDir, 'apps', 'web')
  : path.join(standaloneDir, 'frontend');

try {
  if (fs.existsSync(nestedWeb)) {
    const nestedNext = path.join(nestedWeb, '.next');
    const targetNext = path.join(standaloneDir, '.next');

    if (fs.existsSync(nestedNext) && !fs.existsSync(targetNext)) {
      console.log('[Postbuild] Mirroring nested .next for Catalyst/OpenNext compatibility...');
      fs.cpSync(nestedNext, targetNext, { recursive: true });
    }

    const nestedServerJs = path.join(nestedWeb, 'server.js');
    const targetServerJs = path.join(standaloneDir, 'server.js');
    if (fs.existsSync(nestedServerJs) && !fs.existsSync(targetServerJs)) {
      fs.copyFileSync(nestedServerJs, targetServerJs);
    }
  }

  // Ensure pages-manifest.json is always present for OpenNext/Catalyst page scanning
  const serverDir = path.join(standaloneDir, '.next', 'server');
  if (fs.existsSync(serverDir)) {
    const pagesManifest = path.join(serverDir, 'pages-manifest.json');
    if (!fs.existsSync(pagesManifest)) {
      console.log('[Postbuild] Creating empty pages-manifest.json fallback for App Router...');
      fs.writeFileSync(pagesManifest, JSON.stringify({}, null, 2));
    }
  }
  console.log('[Postbuild] Standalone build directory structure verified successfully.');
} catch (err) {
  console.warn('[Postbuild] Notice during standalone post-processing:', err.message);
}

