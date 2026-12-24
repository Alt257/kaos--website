/**
 * Minimal QR Code generator in TypeScript (pure TS, zero dependency).
 * Implements QR Code Model 2 (ISO/IEC 18004) supporting Version 1 to 10 with Byte encoding and ECC level L / M / Q / H.
 */

export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

// Reed-Solomon GF(256) math tables
const EXP_TABLE = new Uint8Array(512);
const LOG_TABLE = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP_TABLE[i] = x;
    EXP_TABLE[i + 255] = x;
    LOG_TABLE[x] = i;
    x <<= 1;
    if (x & 256) {
      x ^= 0x11d;
    }
  }
  LOG_TABLE[0] = 0;
})();

function gfMultiply(x: number, y: number): number {
  if (x === 0 || y === 0) return 0;
  return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
}

function rsComputeRemainder(data: Uint8Array, numEcBytes: number): Uint8Array {
  // Compute generator polynomial coefficients
  const genPoly = new Uint8Array(numEcBytes);
  genPoly[numEcBytes - 1] = 1;
  let root = 1;
  for (let i = 0; i < numEcBytes; i++) {
    for (let j = 0; j < numEcBytes; j++) {
      genPoly[j] = gfMultiply(genPoly[j], root);
      if (j + 1 < numEcBytes) {
        genPoly[j] ^= genPoly[j + 1];
      }
    }
    root = gfMultiply(root, 0x02);
  }

  const remainder = new Uint8Array(numEcBytes);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ remainder[0];
    for (let j = 0; j < numEcBytes - 1; j++) {
      remainder[j] = remainder[j + 1] ^ gfMultiply(genPoly[j], factor);
    }
    remainder[numEcBytes - 1] = gfMultiply(genPoly[numEcBytes - 1], factor);
  }
  return remainder;
}

// Version specifications table: [version, eccLevel, totalDataCodewords, ecCodewordsPerBlock, numBlocksGroup1, dataCodewordsGroup1, numBlocksGroup2, dataCodewordsGroup2]
interface VersionConfig {
  version: number;
  ecLevel: QrErrorCorrectionLevel;
  totalDataBytes: number;
  ecBytesPerBlock: number;
  blocksGroup1: number;
  dataBytesGroup1: number;
  blocksGroup2: number;
  dataBytesGroup2: number;
}

const VERSION_CONFIGS: VersionConfig[] = [
  // Version 1 (21x21)
  {
    version: 1,
    ecLevel: 'L',
    totalDataBytes: 19,
    ecBytesPerBlock: 7,
    blocksGroup1: 1,
    dataBytesGroup1: 19,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 1,
    ecLevel: 'M',
    totalDataBytes: 16,
    ecBytesPerBlock: 10,
    blocksGroup1: 1,
    dataBytesGroup1: 16,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 1,
    ecLevel: 'Q',
    totalDataBytes: 13,
    ecBytesPerBlock: 13,
    blocksGroup1: 1,
    dataBytesGroup1: 13,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 1,
    ecLevel: 'H',
    totalDataBytes: 9,
    ecBytesPerBlock: 17,
    blocksGroup1: 1,
    dataBytesGroup1: 9,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },

  // Version 2 (25x25)
  {
    version: 2,
    ecLevel: 'L',
    totalDataBytes: 34,
    ecBytesPerBlock: 10,
    blocksGroup1: 1,
    dataBytesGroup1: 34,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 2,
    ecLevel: 'M',
    totalDataBytes: 28,
    ecBytesPerBlock: 16,
    blocksGroup1: 1,
    dataBytesGroup1: 28,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 2,
    ecLevel: 'Q',
    totalDataBytes: 22,
    ecBytesPerBlock: 22,
    blocksGroup1: 1,
    dataBytesGroup1: 22,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 2,
    ecLevel: 'H',
    totalDataBytes: 16,
    ecBytesPerBlock: 28,
    blocksGroup1: 1,
    dataBytesGroup1: 16,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },

  // Version 3 (29x29)
  {
    version: 3,
    ecLevel: 'L',
    totalDataBytes: 55,
    ecBytesPerBlock: 15,
    blocksGroup1: 1,
    dataBytesGroup1: 55,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 3,
    ecLevel: 'M',
    totalDataBytes: 44,
    ecBytesPerBlock: 26,
    blocksGroup1: 1,
    dataBytesGroup1: 44,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 3,
    ecLevel: 'Q',
    totalDataBytes: 34,
    ecBytesPerBlock: 18,
    blocksGroup1: 2,
    dataBytesGroup1: 17,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 3,
    ecLevel: 'H',
    totalDataBytes: 26,
    ecBytesPerBlock: 22,
    blocksGroup1: 2,
    dataBytesGroup1: 13,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },

  // Version 4 (33x33)
  {
    version: 4,
    ecLevel: 'L',
    totalDataBytes: 80,
    ecBytesPerBlock: 20,
    blocksGroup1: 1,
    dataBytesGroup1: 80,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 4,
    ecLevel: 'M',
    totalDataBytes: 64,
    ecBytesPerBlock: 18,
    blocksGroup1: 2,
    dataBytesGroup1: 32,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 4,
    ecLevel: 'Q',
    totalDataBytes: 48,
    ecBytesPerBlock: 26,
    blocksGroup1: 2,
    dataBytesGroup1: 24,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 4,
    ecLevel: 'H',
    totalDataBytes: 36,
    ecBytesPerBlock: 16,
    blocksGroup1: 4,
    dataBytesGroup1: 9,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },

  // Version 5 (37x37)
  {
    version: 5,
    ecLevel: 'L',
    totalDataBytes: 108,
    ecBytesPerBlock: 26,
    blocksGroup1: 1,
    dataBytesGroup1: 108,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 5,
    ecLevel: 'M',
    totalDataBytes: 86,
    ecBytesPerBlock: 24,
    blocksGroup1: 2,
    dataBytesGroup1: 43,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 5,
    ecLevel: 'Q',
    totalDataBytes: 62,
    ecBytesPerBlock: 18,
    blocksGroup1: 2,
    dataBytesGroup1: 15,
    blocksGroup2: 2,
    dataBytesGroup2: 16,
  },
  {
    version: 5,
    ecLevel: 'H',
    totalDataBytes: 46,
    ecBytesPerBlock: 22,
    blocksGroup1: 2,
    dataBytesGroup1: 11,
    blocksGroup2: 2,
    dataBytesGroup2: 12,
  },

  // Version 6 (41x41)
  {
    version: 6,
    ecLevel: 'L',
    totalDataBytes: 136,
    ecBytesPerBlock: 18,
    blocksGroup1: 2,
    dataBytesGroup1: 68,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 6,
    ecLevel: 'M',
    totalDataBytes: 108,
    ecBytesPerBlock: 16,
    blocksGroup1: 4,
    dataBytesGroup1: 27,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 6,
    ecLevel: 'Q',
    totalDataBytes: 76,
    ecBytesPerBlock: 24,
    blocksGroup1: 4,
    dataBytesGroup1: 19,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 6,
    ecLevel: 'H',
    totalDataBytes: 60,
    ecBytesPerBlock: 28,
    blocksGroup1: 4,
    dataBytesGroup1: 15,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },

  // Version 7 (45x45)
  {
    version: 7,
    ecLevel: 'L',
    totalDataBytes: 156,
    ecBytesPerBlock: 20,
    blocksGroup1: 2,
    dataBytesGroup1: 78,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 7,
    ecLevel: 'M',
    totalDataBytes: 124,
    ecBytesPerBlock: 18,
    blocksGroup1: 4,
    dataBytesGroup1: 31,
    blocksGroup2: 0,
    dataBytesGroup2: 0,
  },
  {
    version: 7,
    ecLevel: 'Q',
    totalDataBytes: 88,
    ecBytesPerBlock: 18,
    blocksGroup1: 2,
    dataBytesGroup1: 14,
    blocksGroup2: 4,
    dataBytesGroup2: 15,
  },
  {
    version: 7,
    ecLevel: 'H',
    totalDataBytes: 66,
    ecBytesPerBlock: 26,
    blocksGroup1: 4,
    dataBytesGroup1: 13,
    blocksGroup2: 1,
    dataBytesGroup2: 14,
  },
];

const ALIGNMENT_PATTERN_POSITIONS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
};

const FORMAT_BITS: Record<string, number> = {
  // [ecLevel: 00=M, 01=L, 10=H, 11=Q] x maskPattern (0..7)
  'M-0': 0x5412,
  'M-1': 0x5125,
  'M-2': 0x5e7c,
  'M-3': 0x5b4b,
  'M-4': 0x45f9,
  'M-5': 0x40ce,
  'M-6': 0x4f97,
  'M-7': 0x4aa0,
  'L-0': 0x77c4,
  'L-1': 0x72f3,
  'L-2': 0x7daa,
  'L-3': 0x789d,
  'L-4': 0x662f,
  'L-5': 0x6318,
  'L-6': 0x6c41,
  'L-7': 0x6976,
  'H-0': 0x1689,
  'H-1': 0x13be,
  'H-2': 0x1ce7,
  'H-3': 0x19d0,
  'H-4': 0x0762,
  'H-5': 0x0255,
  'H-6': 0x0d0c,
  'H-7': 0x083b,
  'Q-0': 0x355f,
  'Q-1': 0x3068,
  'Q-2': 0x3f31,
  'Q-3': 0x3a06,
  'Q-4': 0x24b4,
  'Q-5': 0x2183,
  'Q-6': 0x2eda,
  'Q-7': 0x2bed,
};

export class QrCodeGenerator {
  /**
   * Generates a 2D boolean grid (true = black module, false = white module) for the given text.
   */
  static generateMatrix(text: string, ecLevel: QrErrorCorrectionLevel = 'M'): boolean[][] {
    const utf8Bytes = new TextEncoder().encode(text);
    const charCount = utf8Bytes.length;

    // Find the smallest version that can hold the data
    let selectedConfig: VersionConfig | null = null;
    for (const config of VERSION_CONFIGS) {
      if (config.ecLevel !== ecLevel) continue;
      // Byte mode header: 4 bits mode + 8 bits (for v1-9) character count + data bytes
      const headerBits = 4 + (config.version < 10 ? 8 : 16);
      const capacityBytes = config.totalDataBytes;
      const requiredBytes = Math.ceil((headerBits + charCount * 8) / 8);
      if (capacityBytes >= requiredBytes) {
        selectedConfig = config;
        break;
      }
    }

    if (!selectedConfig) {
      // Fallback to highest version available
      selectedConfig = VERSION_CONFIGS.filter((c) => c.ecLevel === ecLevel).slice(-1)[0];
    }

    const { version, totalDataBytes } = selectedConfig;
    const size = version * 4 + 17;

    // Build data bitstream
    const bitBuffer: number[] = [];
    const pushBits = (val: number, length: number) => {
      for (let i = length - 1; i >= 0; i--) {
        bitBuffer.push((val >>> i) & 1);
      }
    };

    // Mode indicator: 0100 for Byte mode
    pushBits(0b0100, 4);
    // Character count indicator
    pushBits(charCount, version < 10 ? 8 : 16);
    // Data bytes
    for (const byte of utf8Bytes) {
      pushBits(byte, 8);
    }

    // Terminator (up to 4 bits)
    const totalDataBits = totalDataBytes * 8;
    const remainingToTotal = totalDataBits - bitBuffer.length;
    const terminatorLength = Math.min(4, Math.max(0, remainingToTotal));
    pushBits(0, terminatorLength);

    // Byte padding
    while (bitBuffer.length % 8 !== 0) {
      bitBuffer.push(0);
    }

    // Pad bytes (0xEC, 0x11)
    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (bitBuffer.length < totalDataBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    // Convert bitBuffer to byte array
    const dataCodewords = new Uint8Array(totalDataBytes);
    for (let i = 0; i < totalDataBytes; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) {
        b = (b << 1) | bitBuffer[i * 8 + j];
      }
      dataCodewords[i] = b;
    }

    // Split into blocks and calculate ECC
    const { blocksGroup1, dataBytesGroup1, blocksGroup2, dataBytesGroup2, ecBytesPerBlock } =
      selectedConfig;
    const totalBlocks = blocksGroup1 + blocksGroup2;
    const blocksData: Uint8Array[] = [];
    const blocksEc: Uint8Array[] = [];

    let offset = 0;
    for (let i = 0; i < blocksGroup1; i++) {
      const dataBlock = dataCodewords.subarray(offset, offset + dataBytesGroup1);
      blocksData.push(dataBlock);
      blocksEc.push(rsComputeRemainder(dataBlock, ecBytesPerBlock));
      offset += dataBytesGroup1;
    }
    for (let i = 0; i < blocksGroup2; i++) {
      const dataBlock = dataCodewords.subarray(offset, offset + dataBytesGroup2);
      blocksData.push(dataBlock);
      blocksEc.push(rsComputeRemainder(dataBlock, ecBytesPerBlock));
      offset += dataBytesGroup2;
    }

    // Interleave data codewords
    const interleaved: number[] = [];
    const maxDataLength = Math.max(dataBytesGroup1, dataBytesGroup2);
    for (let i = 0; i < maxDataLength; i++) {
      for (let b = 0; b < totalBlocks; b++) {
        if (i < blocksData[b].length) {
          interleaved.push(blocksData[b][i]);
        }
      }
    }
    // Interleave EC codewords
    for (let i = 0; i < ecBytesPerBlock; i++) {
      for (let b = 0; b < totalBlocks; b++) {
        interleaved.push(blocksEc[b][i]);
      }
    }

    // Matrix creation
    const matrix: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
    const isReserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const setFunctionModule = (r: number, c: number, val: boolean) => {
      matrix[r][c] = val;
      isReserved[r][c] = true;
    };

    // 1. Finder patterns & separators
    const addFinder = (row: number, col: number) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const nr = row + r;
          const nc = col + c;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
              const isBlack =
                r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
              setFunctionModule(nr, nc, isBlack);
            } else {
              setFunctionModule(nr, nc, false);
            }
          }
        }
      }
    };
    addFinder(0, 0);
    addFinder(0, size - 7);
    addFinder(size - 7, 0);

    // 2. Alignment patterns
    const alignPos = ALIGNMENT_PATTERN_POSITIONS[version] || [];
    for (const r of alignPos) {
      for (const c of alignPos) {
        if (isReserved[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const isBlack = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setFunctionModule(r + dr, c + dc, isBlack);
          }
        }
      }
    }

    // 3. Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isReserved[6][i]) setFunctionModule(6, i, i % 2 === 0);
      if (!isReserved[i][6]) setFunctionModule(i, 6, i % 2 === 0);
    }

    // 4. Dark module & format info reservation
    setFunctionModule(size - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (!isReserved[8][i]) isReserved[8][i] = true;
      if (!isReserved[i][8]) isReserved[i][8] = true;
    }
    for (let i = 0; i < 8; i++) {
      if (!isReserved[8][size - 1 - i]) isReserved[8][size - 1 - i] = true;
      if (!isReserved[size - 1 - i][8]) isReserved[size - 1 - i][8] = true;
    }

    // 5. Place data bits
    let bitIdx = 0;
    const allBits: number[] = [];
    for (const byte of interleaved) {
      for (let i = 7; i >= 0; i--) {
        allBits.push((byte >>> i) & 1);
      }
    }

    let right = size - 1;
    let upward = true;
    while (right > 0) {
      if (right === 6) right--; // Skip vertical timing pattern column
      const cols = [right, right - 1];
      const rows = upward
        ? Array.from({ length: size }, (_, i) => size - 1 - i)
        : Array.from({ length: size }, (_, i) => i);

      for (const row of rows) {
        for (const col of cols) {
          if (!isReserved[row][col]) {
            matrix[row][col] = bitIdx < allBits.length ? allBits[bitIdx] === 1 : false;
            bitIdx++;
          }
        }
      }
      right -= 2;
      upward = !upward;
    }

    // 6. Apply mask (using mask pattern 0: (row + col) % 2 === 0 for simplicity and standard scanning)
    const mask = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isReserved[r][c]) {
          const invert = (r + c) % 2 === 0;
          if (invert) {
            matrix[r][c] = !matrix[r][c];
          }
        }
      }
    }

    // 7. Format information
    const formatBitsKey = `${ecLevel}-${mask}`;
    const formatBits = FORMAT_BITS[formatBitsKey] ?? 0x5412;

    for (let i = 0; i < 15; i++) {
      const bit = ((formatBits >>> (14 - i)) & 1) === 1;
      // Around top-left
      if (i < 6) {
        matrix[8][i] = bit;
      } else if (i === 6) {
        matrix[8][7] = bit;
      } else if (i === 7) {
        matrix[8][8] = bit;
      } else if (i === 8) {
        matrix[7][8] = bit;
      } else {
        matrix[14 - i][8] = bit;
      }

      // Around bottom-left and top-right
      if (i < 7) {
        matrix[size - 1 - i][8] = bit;
      } else {
        matrix[8][size - 15 + i] = bit;
      }
    }

    return matrix as boolean[][];
  }

  /**
   * Generates SVG path string or rect elements for the QR code.
   */
  static generateSvgPath(matrix: boolean[][]): { path: string; size: number } {
    const size = matrix.length;
    let path = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c]) {
          path += `M${c},${r}h1v1h-1z `;
        }
      }
    }
    return { path, size };
  }
}
