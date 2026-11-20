// Copyright (c) 2026 Matthew Owen
// Distributed under MIT license

export interface IRawTestColorData {
  version: string;
  data: IRawTestColorDataItem[];
}

export interface IRawTestColorDataItem {
  name?: string;
  hexrgb?: string;
  rgb?: string;
  normalizedrgb?: string;
  xyzd50?: string;
  xyzd65?: string;
  xyyd50?: string;
  xyyd65?: string;
  labd50?: string;
  labd65?: string;
  lchd50?: string;
  lchd65?: string;
  luvd50?: string;
  luvd65?: string;
  lchuvd50?: string;
  lchuvd65?: string;
  cctd50?: string;
  cctd65?: string;
  dominantwavelengthd50?: string;
  dominantwavelengthd65?: string;
  cctToxyzd50?: string;
  cctToxyzd65?: string;
}

export function parseArray(input?: string | null, expectedLength: number = 3): number[] {
  if (input === undefined || input === null) {
    throw new Error(`Input is null or undefined: ${input}`);
  }
  const split: string[] = input.split(",");
  if (split.length !== expectedLength) {
    throw Error(`Input split into length ${split.length} but expected ${expectedLength}`);
  }
  const retVal: number[] = new Array<number>(expectedLength);
  for (let i: number = 0; i < split.length; i++) {
    const parsed: number = Number(split[i]);
    if (isNaN(parsed)) {
      throw Error(`Input split index ${i} is NaN`);
    }
    retVal[i] = parsed;
  }
  return retVal;
}
