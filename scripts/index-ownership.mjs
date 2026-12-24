import { writeFileSync } from 'node:fs';

// IndexNow expects a publicly readable challenge file on the host. Keep the
// unpredictable file name out of the repository, sitemap and site navigation.
const key = process.env.INDEXNOW_KEY;
if (key) {
  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw Error('Invalid IndexNow key format');
  writeFileSync(`dist/${key}.txt`, key);
}
