import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { buildWorkflow, defaultConfig } from "@/lib/workflow";

const OUTPUT_PATH = resolve(process.cwd(), "workflows");
const OUTPUT_FILE = resolve(
  OUTPUT_PATH,
  `${defaultConfig.workflowName.toLowerCase().replace(/\s+/g, "-")}.json`
);

mkdirSync(OUTPUT_PATH, { recursive: true });

const { pretty } = buildWorkflow(defaultConfig);

writeFileSync(OUTPUT_FILE, pretty, "utf8");

console.log(`Workflow written to ${OUTPUT_FILE}`);
