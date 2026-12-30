let lastId = 0;
// shortcut: unique only while the app is open, switch to UUIDs when SQLite arrives
export const newId = () => `new-${++lastId}`;
