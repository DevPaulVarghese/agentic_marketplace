let runtimeApiKey: string | undefined;

export function getApiKey(): string {
  return runtimeApiKey || process.env.GOOGLE_AI_KEY || "";
}

export function setApiKey(key: string) {
  runtimeApiKey = key;
}

export function hasApiKey(): boolean {
  return !!(runtimeApiKey || process.env.GOOGLE_AI_KEY);
}
