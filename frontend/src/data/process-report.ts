export type ProcessSchema = {
  type?: string;
  description?: string;
  $ref?: string;
  "x-java-type"?: string;
  format?: string;
  enum?: unknown[];
  properties?: Record<string, ProcessSchema>;
  items?: ProcessSchema;
  [key: string]: unknown;
};

export type ProcessElement = {
  type: string;
  name?: string;
  description?: string;
  icon?: string;
  tags?: string[];
  config?: { processCall?: string; [key: string]: unknown };
  param?: ProcessSchema | null;
  result?: ProcessSchema | null;
  [key: string]: unknown;
};

export type ProcessReport = {
  elements: ProcessElement[];
  $defs?: Record<string, ProcessSchema>;
  [key: string]: unknown;
};
