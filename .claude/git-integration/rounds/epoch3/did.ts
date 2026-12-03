const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function a(hex: string) { let n = (BigInt(`0x${hex.slice(0, 19)}`) >> 2n) | (1n << 74n); let t = ""; for (let i = 0; i < 15; i++) { t = alphabet[Number(n % 32n)] + t; n /= 32n; } return t; }
function b(hash: string, ms?: number) { const bits = (d: string, w: number) => BigInt(`0x${d}`) & ((1n << BigInt(w)) - 1n); const beneath = ms === undefined ? bits(hash.slice(0, 19), 74) : ((BigInt(ms) & ((1n << 44n) - 1n)) << 30n) | bits(hash.slice(0, 8), 30); let n = (1n << 74n) | beneath; let t = ""; for (let i = 0; i < 15; i++, n >>= 5n) t = alphabet[Number(n & 31n)] + t; return t; }
const h = "55c06819f2a1b3c4d5e6f7a8b9c0d1e2f3a4b5c6";
console.log(a(h), b(h), a(h) === b(h));
let same = 0; for (let i = 0; i < 1000; i++) { const x = crypto.getRandomValues(new Uint8Array(20)); const hx = [...x].map(v => v.toString(16).padStart(2, "0")).join(""); if (a(hx) === b(hx)) same++; } console.log("same over 1000 random hashes:", same);
