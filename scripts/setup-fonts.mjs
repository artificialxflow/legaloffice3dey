import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const FONTS_DIR = path.join(process.cwd(), 'public', 'fonts');

const FONT_FILES = [
  {
    filename: 'Shabnam-Regular.woff2',
    urls: [
      'https://raw.githubusercontent.com/rastikerdar/shabnam-font/master/dist/Shabnam.woff2',
      'https://raw.githubusercontent.com/rastikerdar/shabnam-font/v5.0.1/dist/Shabnam.woff2',
    ],
  },
  {
    filename: 'Shabnam-Medium.woff2',
    urls: [
      'https://raw.githubusercontent.com/rastikerdar/shabnam-font/master/dist/Shabnam-Medium.woff2',
      'https://raw.githubusercontent.com/rastikerdar/shabnam-font/v5.0.1/dist/Shabnam-Medium.woff2',
    ],
  },
  {
    filename: 'Shabnam-Bold.woff2',
    urls: [
      'https://raw.githubusercontent.com/rastikerdar/shabnam-font/master/dist/Shabnam-Bold.woff2',
      'https://raw.githubusercontent.com/rastikerdar/shabnam-font/v5.0.1/dist/Shabnam-Bold.woff2',
    ],
  },
];

function downloadFile(url, destination, redirectDepth = 0) {
  return new Promise((resolve, reject) => {
    if (redirectDepth > 5) {
      reject(new Error('Too many redirects'));
      return;
    }

    const request = https.get(
      url,
      { timeout: 10000, headers: { 'User-Agent': 'LegalOfficeFontSetup/1.0' } },
      (response) => {
        if (
          response.statusCode &&
          response.statusCode >= 300 &&
          response.statusCode < 400 &&
          response.headers.location
        ) {
          response.resume();
          downloadFile(response.headers.location, destination, redirectDepth + 1)
            .then(resolve)
            .catch(reject);
          return;
        }

        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`HTTP ${response.statusCode} for ${url}`));
          return;
        }

        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () => {
          const buffer = Buffer.concat(chunks);
          if (buffer.length < 1000) {
            reject(new Error(`Downloaded file too small (${buffer.length} bytes)`));
            return;
          }
          fs.writeFileSync(destination, buffer);
          resolve(buffer.length);
        });
      }
    );

    request.on('timeout', () => {
      request.destroy();
      reject(new Error('Request timed out'));
    });

    request.on('error', reject);
  });
}

async function ensureFonts() {
  try {
    fs.mkdirSync(FONTS_DIR, { recursive: true });

    for (const font of FONT_FILES) {
      const targetPath = path.join(FONTS_DIR, font.filename);
      if (fs.existsSync(targetPath) && fs.statSync(targetPath).size > 1000) {
        continue;
      }

      let downloaded = false;
      for (const url of font.urls) {
        try {
          const size = await downloadFile(url, targetPath);
          console.log(`[setup-fonts] Saved ${font.filename} (${size} bytes)`);
          downloaded = true;
          break;
        } catch {
          // Try next fallback URL gracefully
        }
      }

      if (!downloaded) {
        console.warn(
          `[setup-fonts] Offline or unreachable: skipped ${font.filename}. System fallback font remains active.`
        );
      }
    }
  } catch (err) {
    console.warn(`[setup-fonts] Non-fatal font setup warning: ${err.message}`);
  }
}

ensureFonts();
