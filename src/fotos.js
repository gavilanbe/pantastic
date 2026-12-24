// Las fotos en papel del juego. En la copia de un solo archivo viajan dentro.
export const retrato = (n) => globalThis.__FOTOS__?.[n] || `./src/fotos/${n}.webp`;
