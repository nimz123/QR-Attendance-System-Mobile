/** Browser demo only (`npm run demo`). Tablets use the secure storage in token.ts. */
const KEY = 'tablet-token';

export const readToken = async () => localStorage.getItem(KEY);
export const saveToken = async (token: string) => localStorage.setItem(KEY, token);
export const deleteToken = async () => localStorage.removeItem(KEY);
