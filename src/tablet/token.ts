import * as SecureStore from 'expo-secure-store';

/** The only thing the tablet stores. */
const KEY = 'tablet-token';

export const readToken = () => SecureStore.getItemAsync(KEY);
export const saveToken = (token: string) => SecureStore.setItemAsync(KEY, token);
export const deleteToken = () => SecureStore.deleteItemAsync(KEY);
