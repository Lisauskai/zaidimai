// ==================== STALŲ KATALOGO REGISTRAS ====================
// Norint pridėti 4, 5, 6... stalus, sukurkite naują failą aplanke `js/tables/`
// ir įtraukite jį į `TABLES` masyvą žemiau.

import { STATION_TABLE } from './station.js?v=20261209b';
import { WORKSHOP_TABLE } from './workshop.js?v=20261209b';
import { VOLCANO_TABLE } from './volcano.js?v=20261209b';

export const TABLES = [STATION_TABLE, WORKSHOP_TABLE, VOLCANO_TABLE];

export function getDefaultTable() {
  return TABLES[0];
}

export function getTableById(id) {
  if (id === 'cybercity') return VOLCANO_TABLE;
  return TABLES.find((t) => t.id === id) || TABLES[0];
}

export function getTotalBestScore(saveBucket) {
  const scores = Object.values(saveBucket?.bestScores || {}).map((v) => Number(v) || 0);
  return scores.reduce((acc, v) => acc + v, 0);
}

export function getAccumulatedPoints(saveBucket) {
  return Math.max(Number(saveBucket?.totalPointsEarned) || 0, getTotalBestScore(saveBucket));
}

/**
 * 1 stalas atrakintas iškart; 2 stalas – 100 000, o 3 stalas – 250 000 sukauptų taškų.
 */
export function isTableUnlocked(table, saveBucket) {
  if (!table || (Number(table.unlockCost) || 0) <= 0) return true;
  return getAccumulatedPoints(saveBucket) >= Number(table.unlockCost);
}
