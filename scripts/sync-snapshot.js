const fs = require('fs');
const path = require('path');
const hackHandler = require('../api/hackathons');

async function main() {
  let payload = null;
  const mockRes = {
    setHeader() {},
    status() {
      return this;
    },
    json(data) {
      payload = data;
    },
  };

  await hackHandler({}, mockRes);
  if (!payload || !Array.isArray(payload.hackathons)) {
    throw new Error('Failed to generate hackathons snapshot');
  }

  const outDir = path.join(process.cwd(), 'public', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'hackathons-snapshot.json');
  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2));
  console.log(`Synced ${payload.hackathons.length} hackathons -> ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
