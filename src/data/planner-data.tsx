import { uuid } from 'expo';
import { openDatabaseSync } from 'expo-sqlite';
import { createContext, use, useState, type PropsWithChildren } from 'react';
import { Alert } from 'react-native';

import { t } from '@/i18n';

import type { Db } from './db';
import { migrate } from './migrations';

export const newId = () => uuid.v4();

function openPlanner(): Db {
  const db = openDatabaseSync('hinabi.db');
  try {
    db.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    migrate(db);
    return db;
  } catch (error) {
    db.closeSync();
    throw error;
  }
}

const DbContext = createContext<Db | null>(null);

/** Opens the saved planner before anything shows. If that fails, the root error screen takes over. */
export function PlannerDataProvider({ children }: PropsWithChildren) {
  const [db] = useState(openPlanner);
  return <DbContext value={db}>{children}</DbContext>;
}

export function useDb() {
  const db = use(DbContext);
  if (!db) throw new Error('useDb needs PlannerDataProvider');
  return db;
}

/** Runs a save. If it fails, says so and returns false, so the screen keeps showing what is really saved. */
export function trySave(save: () => void): boolean {
  try {
    save();
    return true;
  } catch (error) {
    console.error(error);
    Alert.alert(t.saveFailed, t.saveFailedBody);
    return false;
  }
}
