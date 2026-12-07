// ==================== STALŲ REGISTRAS (MODULINĖ ARCHITEKTŪRA) ====================
// Norint ateityje pridėti 2, 3, 4, 5, 6... stalus, užtenka sukurti naują failą
// aplanke `js/tables/` ir pridėti jį į žemiau esantį `TABLES` masyvą.

import { TEST_TABLE } from './test_table.js?v=20261122b';

export const TABLES = [TEST_TABLE];

export function getDefaultTable() {
  return TABLES[0];
}

export function getTableById(id) {
  return TABLES.find((t) => t.id === id) || TABLES[0];
}
