/**
 * Browser Abstraction Layer
 * Centralizes all browser calls for consistent error handling
 */

export interface BrowserConfig {
  timeoutMs?: number;
  maxWidth?: number;
}

const defaultConfig: BrowserConfig = {
  timeoutMs: 30000,
  maxWidth: 1200
}

/**
 * Wrapper around OpenClaw browser tool with error handling
 */
export async function browser(
  options: {
    action: 'navigate' | 'snapshot' | 'act' | 'screenshot' | 'open' | 'close';
    targetUrl?: string;
    request?: any;
    snapshotFormat?: 'aria' | 'ai';
  },
  config: BrowserConfig = defaultConfig
) {
  try {
    const result = await browser({
      ...options,
      timeoutMs: config.timeoutMs,
      maxWidth: config.maxWidth
    });
    return result;
  } catch (error) {
    console.error('Browser error:', error);
    return null;
  }
}

/**
 * Navigate to a URL
 */
export async function navigate(url: string): Promise<boolean> {
  const result = await browser({
    action: 'navigate',
    targetUrl: url
  });
  return result !== null;
}

/**
 * Take a snapshot of the current page
 */
export async function snapshot(format: 'aria' | 'ai' = 'aria'): Promise<any> {
  const result = await browser({
    action: 'snapshot',
    snapshotFormat: format
  });
  return result;
}

/**
 * Perform an action on the page
 */
export async function act(
  kind: 'click' | 'type' | 'scroll' | 'wait' | 'extract' | 'hover' | 'select',
  options: any
): Promise<any> {
  const result = await browser({
    action: 'act',
    request: { kind, ...options }
  });
  return result;
}

/**
 * Wait for a specified time
 */
export async function wait(timeMs: number): Promise<void> {
  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs }
  });
}

/**
 * Extract data from the page
 */
export async function extract(selector: string, fields: string[]): Promise<any> {
  return act('extract', { selector, fields });
}

/**
 * Click an element
 */
export async function click(selector: string): Promise<any> {
  return act('click', { selector });
}

/**
 * Type text into an element
 */
export async function type(selector: string, text: string): Promise<any> {
  return act('type', { selector, text });
}
