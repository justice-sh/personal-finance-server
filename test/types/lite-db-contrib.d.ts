declare module '@electric-sql/pglite/contrib/citext' {
  export const citext: {
    name: string;
    setup: (...args: unknown[]) => Promise<{ bundlePath: URL }>;
  };
}

declare module '@electric-sql/pglite/contrib/uuid_ossp' {
  export const uuid_ossp: {
    name: string;
    setup: (...args: unknown[]) => Promise<{ bundlePath: URL }>;
  };
}
