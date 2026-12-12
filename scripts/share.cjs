const { createRequire } = require("node:module");

async function main() {
  const port = process.argv[2] || "8081";
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error("Porta duhet të jetë numër nga 1 deri në 65535.");
  }

  const origin = `http://127.0.0.1:${port}`;
  const response = await fetch(`${origin}/_expo/open?runtime=expo&platform=android`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Serveri Expo nuk është gati.");
  const discovery = await response.json();
  const nativeUrl = new URL(discovery.url);
  if (discovery.runtime !== "expo" || !["exp:", "exps:"].includes(nativeUrl.protocol)) {
    throw new Error("Nise serverin për Expo Go me npm start.");
  }
  const url = new URL(discovery.url.replace(/^exps:/, "https:").replace(/^exp:/, "http:"));
  if (url.hostname.endsWith(".exp.direct")) {
    url.protocol = "https:";
    if (url.port === "80") url.port = "";
  }
  url.pathname = "/nisja.html";
  url.search = "";
  url.hash = "";

  const page = await fetch(`${origin}/nisja.html`, { signal: AbortSignal.timeout(5000) });
  if (!page.ok || !(await page.text()).includes('id="open-app"')) {
    throw new Error("Faqja e nisjes mungon. Rinise serverin në këtë projekt.");
  }

  console.log("\nQR për kolegët — skano me kamerën e telefonit, jo brenda Expo Go:");
  console.log(url.href + "\n");
  // Reuse the QR encoder shipped with the installed Expo CLI; no extra package.
  const expoRequire = createRequire(require.resolve("@expo/cli/package.json"));
  const { toQR } = expoRequire("toqr");
  const qr = toQR(url.href);
  const size = Math.sqrt(qr.length);
  const cell = (x, y) => x >= 0 && y >= 0 && x < size && y < size ? qr[y * size + x] : 0;
  for (let y = -2; y < size + 2; y += 2) {
    let line = "";
    for (let x = -2; x < size + 2; x++) {
      line += [" ", "▄", "▀", "█"][(cell(x, y) << 1) | cell(x, y + 1)];
    }
    console.log(`\x1b[30;47m${line}\x1b[0m`);
  }
  console.log("Hape faqen në shfletues, pastaj prek ‘Hap në Expo Go’.\n");
}

main().catch((error) => {
  console.error(`Nuk u krijua QR-ja: ${error.message}`);
  console.error("Mbaje npm start hapur. Nëse përdor një portë tjetër: npm run share -- PORTA.");
  process.exitCode = 1;
});
