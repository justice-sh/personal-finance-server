/**
 * Parse Redis URL (redis:// or rediss://) into connection config
 */
export function parseRedisUrl(url: string): {
  host: string;
  port: number;
  username?: string;
  password?: string;
  tls: boolean;
} {
  try {
    const parsed = new URL(url);
    const isTLS = parsed.protocol === 'rediss:';
    const port = parsed.port ? parseInt(parsed.port, 10) : isTLS ? 6380 : 6379;
    const username = parsed.username || undefined;
    const password = parsed.password || undefined;
    const host = parsed.hostname;

    return { host, port, username, password, tls: isTLS };
  } catch (error) {
    throw new Error(`Invalid Redis URL: ${url}, error: ${error}`);
  }
}
