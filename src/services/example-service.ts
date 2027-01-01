export interface ExampleResult {
  original: string;
  normalized: string;
  length: number;
}

export function processExample(message: string): ExampleResult {
  const normalized = message.trim();

  return {
    original: message,
    normalized,
    length: Array.from(normalized).length,
  };
}
