export const SCHEMA_VERSION = 1;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseVersionedJson(text: string): Record<string, unknown> {
  const data: unknown = JSON.parse(text);

  if (!isRecord(data)) {
    throw new Error("Expected a JSON object");
  }

  if (data.schemaVersion !== SCHEMA_VERSION) {
    throw new Error(`Unsupported schema version: ${data.schemaVersion}`);
  }

  return data;
}

export function serializeJson(data: Record<string, unknown>): string {
  return JSON.stringify(data, null, 2) + "\n";
}
