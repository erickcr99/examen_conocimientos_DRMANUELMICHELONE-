// ─── Conway's Game of Life Engine ─────────────────────────────────────────────
// Funciones puras de simulación, sin dependencias de React.

export const SIM_SIZE = 20;
export const OFFSET = 8;
export const MAX_GENERATIONS = 500;

/**
 * Crea una cuadrícula vacía de `size x size` celdas.
 * @param {number} size
 * @returns {Uint8Array[]}
 */
export function createGrid(size) {
  return Array.from({ length: size }, () => new Uint8Array(size));
}

/**
 * Coloca un patrón 4x4 en el centro de la cuadrícula (en la posición OFFSET).
 * @param {Uint8Array[]} grid
 * @param {number[][]} pattern4x4
 */
export function placePattern(grid, pattern4x4) {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      grid[OFFSET + r][OFFSET + c] = pattern4x4[r][c];
}

/**
 * Calcula la siguiente generación de la cuadrícula aplicando las reglas de Conway.
 * @param {Uint8Array[]} grid
 * @param {number} size
 * @returns {Uint8Array[]}
 */
export function stepGrid(grid, size) {
  const next = createGrid(size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let neighbors = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size)
            neighbors += grid[nr][nc];
        }
      if (grid[r][c]) next[r][c] = neighbors === 2 || neighbors === 3 ? 1 : 0;
      else next[r][c] = neighbors === 3 ? 1 : 0;
    }
  }
  return next;
}

/**
 * Convierte una cuadrícula en una cadena de texto única (hash).
 * Se usa para detectar estados repetidos (ciclos).
 * @param {Uint8Array[]} grid
 * @param {number} size
 * @returns {string}
 */
export function gridToKey(grid, size) {
  let key = "";
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++) key += grid[r][c];
  return key;
}

/**
 * Convierte un índice entero (0–65535) en un patrón 4x4 de celdas (0 ó 1).
 * Cada bit del número representa una celda.
 * @param {number} idx
 * @returns {number[][]}
 */
export function indexToPattern(idx) {
  const p = [];
  for (let r = 0; r < 4; r++) {
    p[r] = [];
    for (let c = 0; c < 4; c++) {
      p[r][c] = (idx >> (r * 4 + c)) & 1;
    }
  }
  return p;
}

/**
 * Cuenta las celdas vivas en toda la cuadrícula.
 * @param {Uint8Array[]} grid
 * @param {number} size
 * @returns {number}
 */
export function countLiveCells(grid, size) {
  let count = 0;
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++) count += grid[r][c];
  return count;
}

/**
 * Cuenta cuántas celdas están vivas en el patrón inicial (dado por índice).
 * @param {number} idx
 * @returns {number}
 */
export function countInitialCells(idx) {
  let c = 0;
  for (let i = 0; i < 16; i++) c += (idx >> i) & 1;
  return c;
}

/**
 * Clasifica un patrón dado por índice en una de cuatro categorías:
 * - "dead": todas las celdas mueren
 * - "still": alcanza un estado estable (período 1)
 * - "oscillator": entra en un ciclo repetitivo (período ≥ 2)
 * - "complex": no se resuelve en MAX_GENERATIONS pasos
 *
 * @param {number} idx
 * @returns {{ type: string, deathGen: number, period: number, finalPop: number }}
 */
export function classifyPattern(idx) {
  const pattern = indexToPattern(idx);
  const grid = createGrid(SIM_SIZE);
  placePattern(grid, pattern);

  const seen = new Map();
  let current = grid;
  let gen = 0;
  seen.set(gridToKey(current, SIM_SIZE), 0);

  while (gen < MAX_GENERATIONS) {
    const next = stepGrid(current, SIM_SIZE);
    gen++;
    const key = gridToKey(next, SIM_SIZE);

    if (countLiveCells(next, SIM_SIZE) === 0) {
      return { type: "dead", deathGen: gen, period: 0, finalPop: 0 };
    }
    if (seen.has(key)) {
      const prevGen = seen.get(key);
      const period = gen - prevGen;
      if (period === 1)
        return { type: "still", deathGen: 0, period: 1, finalPop: countLiveCells(next, SIM_SIZE) };
      return { type: "oscillator", deathGen: 0, period, finalPop: countLiveCells(next, SIM_SIZE) };
    }
    seen.set(key, gen);
    current = next;
  }
  return { type: "complex", deathGen: 0, period: 0, finalPop: countLiveCells(current, SIM_SIZE) };
}

/**
 * Clasifica un lote de patrones entre `startIdx` y `startIdx + batchSize`.
 * Modifica el array `results` en su lugar para evitar copias innecesarias.
 * @param {number} startIdx
 * @param {number} batchSize
 * @param {Array} results
 * @returns {number} Índice siguiente al último procesado
 */
export function classifyBatch(startIdx, batchSize, results) {
  const end = Math.min(startIdx + batchSize, 65536);
  for (let i = startIdx; i < end; i++) results[i] = classifyPattern(i);
  return end;
}
