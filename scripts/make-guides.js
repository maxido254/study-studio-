// Builds build-from-scratch/*.md from build-from-scratch/templates/*.md.
// A line like  <!--file:projects/tray-pad/Config.cs|csharp-->  is replaced by that file's
// real code, so the guides always match the projects that GitHub compiles.
// Run:  node scripts/make-guides.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const tdir = path.join(root, "build-from-scratch", "templates");
for (const name of fs.readdirSync(tdir).filter(f => f.endsWith(".md"))) {
  const out = fs.readFileSync(path.join(tdir, name), "utf8").replace(/<!--file:([^|]+)\|([a-z]+)-->/g, (_, file, lang) => {
    const code = fs.readFileSync(path.join(root, file), "utf8").replace(/\s+$/, "");
    const shown = file.split("/").slice(2).join("/");
    return "**File: `" + shown + "`**\n\n```" + lang + "\n" + code + "\n```";
  });
  fs.writeFileSync(path.join(root, "build-from-scratch", name), out);
  console.log("wrote build-from-scratch/" + name);
}
