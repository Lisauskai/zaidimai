// ==================== STALŲ KATALOGO REGISTRAS ====================
// Norint pridėti 4, 5, 6... stalus, sukurkite naują failą aplanke `js/tables/`
// ir įtraukite jį į `TABLES` masyvą žemiau.

import { STATION_TABLE } from './station.js?v=20261207b';
import { WORKSHOP_TABLE } from './workshop.js?v=20261207b';
import { CYBERCITY_TABLE } from './cybercity.js?v=20261207b';

export const TABLES = [STATION_TABLE, WORKSHOP_TABLE, CYBERCITY_TABLE];

export function getDefaultTable() {
  return TABLES[0];
}

export function getTableById(id) {
  return TABLES.find((t) => t.id === id) || TABLES[0];
}

export function getTotalBestScore(saveBucket) {
  const scores = Object.values(saveBucket?.bestScores || {}).map((v) => Number(v) || 0);
  return scores.reduce((acc, v) => acc + v, 0);
}

/**
 * 1 stalas atrakintas iškart; 2 ir 3 stalai atrakinami taškais ARBA įvykdžius bent 1 misiją.
 */
export function isTableUnlocked(table, saveBucket) {
  if (!table || (Number(table.unlockCost) || 0) <= 0) return true;
  if ((Number(saveBucket?.missionsCompleted) || 0) >= 1) return true;
  return getTotalBestScore(saveBucket) >= Number(table.unlockCost);
}
