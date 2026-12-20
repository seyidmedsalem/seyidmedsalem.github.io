// Génère data/github.json et js/github-data.js à partir de l'API GraphQL de GitHub.
// Lancé chaque jour par .github/workflows/github-stats.yml.
// Le jeton (GITHUB_TOKEN) reste côté serveur : il n'apparaît jamais dans le site.
import { writeFileSync, mkdirSync } from "node:fs";

const LOGIN = process.env.GH_LOGIN || "seyidmedsalem";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!TOKEN) { console.error("GH_TOKEN manquant"); process.exit(1); }

const query = `query($login:String!){
  user(login:$login){
    contributionsCollection{
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
    }
    repositories(first:100, privacy:PUBLIC, ownerAffiliations:OWNER, isFork:false){
      totalCount
      nodes{ name languages(first:20){ edges{ size node{ name } } } }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "portfolio-stats" },
  body: JSON.stringify({ query, variables: { login: LOGIN } })
});
const json = await res.json();
if (!res.ok || json.errors) { console.error(JSON.stringify(json.errors || json)); process.exit(1); }

const u = json.data.user;
// Le dépôt du portfolio et celui du profil ne sont pas des projets : on les exclut.
const EXCLUDE = new Set([`${LOGIN}.github.io`, LOGIN]);
const repos = u.repositories.nodes.filter(r => !EXCLUDE.has(r.name));
const cal = u.contributionsCollection.contributionCalendar;
const days = cal.weeks.flatMap(w => w.contributionDays).map(d => [d.date, d.contributionCount]);

// Langages : somme des octets de code par langage sur les dépôts publics.
const bytes = {};
for (const r of repos)
  for (const e of r.languages.edges) bytes[e.node.name] = (bytes[e.node.name] || 0) + e.size;
const totalBytes = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
let languages = Object.entries(bytes).sort((a, b) => b[1] - a[1]).map(([n, b]) => [n, Math.round(b / totalBytes * 1000) / 10]);
// Regroupe HTML et CSS, garde les 5 premiers.
const merged = {};
for (const [n, p] of languages) { const k = n === "HTML" || n === "CSS" ? "HTML & CSS" : n; merged[k] = (merged[k] || 0) + p; }
languages = Object.entries(merged).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, p]) => [n, Math.max(1, Math.round(p))]);

const out = {
  updated: new Date().toISOString(),
  login: LOGIN,
  total: cal.totalContributions,
  publicRepos: repos.length,
  days,
  languages
};
mkdirSync("data", { recursive: true });
writeFileSync("data/github.json", JSON.stringify(out) + "\n");
mkdirSync("js", { recursive: true });
writeFileSync("js/github-data.js", "/* Généré par scripts/github-stats.mjs (GitHub Actions). Ne pas modifier à la main. */\nwindow.GH_DATA=" + JSON.stringify(out) + ";\n");
console.log(`OK : ${out.total} contributions, ${out.publicRepos} dépôts publics, ${days.length} jours`);
