"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
global.window = global;
require(path.join(ROOT, "assets/js/data.js"));
const R = require(path.join(ROOT, "assets/js/renderers.js"));
const D = global.ASAB_DATA;

const jobs = JSON.parse(fs.readFileSync(0, "utf8"));
const out = {};
for (const job of jobs) {
  const l = job.lang || "ar";
  switch (job.kind) {
    case "statusLegend": out[job.key] = R.statusLegend(D, l); break;
    case "platformCard": out[job.key] = R.platformCard(D, l); break;
    case "priorityCards": out[job.key] = R.priorityCards(D, l); break;
    case "services": out[job.key] = R.servicesGrid(D, l, job.idx || null); break;
    case "agents": out[job.key] = R.agentsGrid(D, l); break;
    case "sectors": out[job.key] = R.sectorsGrid(D, l); break;
    case "process": out[job.key] = R.processSteps(D, l); break;
    case "layers": out[job.key] = R.layersGrid(D, l); break;
    case "security": out[job.key] = R.securityGrid(D, l); break;
    case "tech": out[job.key] = R.techGroups(D, l); break;
    case "packages": out[job.key] = R.packagesGrid(D, l, job.limit || 0); break;
    case "faqs": out[job.key] = R.faqsHTML(D, l, job.limit || 0); break;
    case "related": out[job.key] = R.relatedLinks(D, l, job.ids || []); break;
    case "flowSection":
      out[job.key] = '<div class="flow-tabs" role="tablist" aria-label="سيناريوهات سير العمل">' + R.flowTabs(D, l, 0) + "</div>" + R.flowPanel(D, l, 0);
      break;
    case "categoryChips":
      out[job.key] = '<button type="button" class="chip active" data-cat="all" aria-pressed="true">الكل (48)</button>' +
        D.categories.map((c, i) => '<button type="button" class="chip" data-cat="' + i + '" aria-pressed="false">' + R.esc(c) + "</button>").join("");
      break;
    case "catalogInitial":
      out[job.key] = R.catalogCards(D, l, D.products.slice(0, 12));
      break;
    default: out[job.key] = "";
  }
}
process.stdout.write(JSON.stringify(out));
