import fs from "node:fs";

const path = "src/data/courses/sql-for-data-analysts.json";
const data = JSON.parse(fs.readFileSync(path, "utf8"));
const minutes = {
  "m05-p01": 20, "m05-p02": 20, "m05-p03": 20, "m05-p04": 20, "m05-p05": 25,
  "m11-p01": 25, "m11-p02": 20, "m11-p03": 25, "m11-p04": 20, "m11-p05": 25,
  "m15-p01": 25, "m15-p02": 25, "m15-p03": 30, "m15-p04": 25, "m15-p05": 30,
};
const practice = data.levels.find((l) => l.id === "practice");
practice.completion = [
  "Solve 15 end-to-end SQL analytics projects across ShopNova, PeopleOps, LeadForge, and AdPulse",
  "Explain every SQL concept, edge case, and tuning trade-off in technical interviews",
];
for (const module of practice.modules) {
  if (module.id === "m11") {
    module.summary = "Five business-reporting and window-function projects across ShopNova and PeopleOps.";
  }
  if (module.id === "m15") {
    module.summary = "Five deep-dive analytics projects across LeadForge, AdPulse, and ShopNova.";
    for (const item of module.items || []) {
      if (item.id === "m15-overview") item.topic = "Five deep-dive analytics projects";
      if (item.id === "m15-p05") item.topic = "NTILE(4) R, F, M scoring";
      if (item.kind === "project") item.tags = ["Advanced", "Analytics"];
    }
  }
  for (const item of module.items || []) {
    if (minutes[item.id]) item.minutes = minutes[item.id];
  }
}
data.capstone = [];
fs.writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
console.log("outline patched");
