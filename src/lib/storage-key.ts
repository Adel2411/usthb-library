/** Versioned localStorage key. Server-safe (used by inline scripts rendered on the server). */
export const storageKey = (name: string) => `ul:v1:${name}`;
