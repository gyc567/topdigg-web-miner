/** First-ship workflow catalog. A record is listed only after sample and output checks. */

export const WORKFLOW_PRICE_USD = 29;
export const WORKFLOW_PRICE_CNY = 199;
export const WORKFLOW_UPDATE_MONTHS = 12;

export type WorkflowOutput = "video" | "image";

export type WorkflowRecord = {
  slug: string;
  accepted: boolean;
  output: WorkflowOutput;
  tools: readonly string[];
};

/**
 * Candidates stay off the public shelf until a maintained pack is distinct
 * from any public copy and a sample run has produced the promised file.
 * alien-commerce is a candidate only. The public MIT folder is not the paid pack.
 */
export const WORKFLOW_CANDIDATES: readonly WorkflowRecord[] = [
  {
    slug: "alien-commerce",
    accepted: false,
    output: "video",
    tools: ["LibTV", "Jimeng"],
  },
];

export function listedWorkflows(
  records: readonly WorkflowRecord[] = WORKFLOW_CANDIDATES,
): WorkflowRecord[] {
  return records.filter((record) => record.accepted);
}

export function listedWorkflow(
  slug: string,
  records: readonly WorkflowRecord[] = WORKFLOW_CANDIDATES,
): WorkflowRecord | undefined {
  return listedWorkflows(records).find((record) => record.slug === slug);
}
