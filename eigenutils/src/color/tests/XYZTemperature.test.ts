// Copyright (c) 2026 Matthew Owen
// Distributed under MIT license

import * as rawColorDataNamed from "./colorData_named.json";
import { parseArray, IRawTestColorData, IRawTestColorDataItem } from "./IRawTestColorData";
import { XYZ } from "../IXYZ";
import { xyzToTemperature, temperatureToXYZ } from "../converters/XYZTemperature";

const colorData: IRawTestColorData = rawColorDataNamed;

const signifigantDigits: number = 8;

describe("Tests for XYZTemperature", () => {
  test("Verify test data version", () => {
    expect(colorData.version).toBe("1.0.3");
  });

  test("xyzToTemperature", () => {
    colorData.data.forEach((rawColor: IRawTestColorDataItem) => {
      const rawXYZ: number[] = parseArray(rawColor.xyzd65);
      const xyz: XYZ = new XYZ(rawXYZ[0], rawXYZ[1], rawXYZ[2]);
      const temperature: number = xyzToTemperature(xyz);

      const knownTemperature = Number(rawColor.cctd65);

      expect(temperature).toBeCloseTo(knownTemperature, signifigantDigits);
    });
  });

  test("temperatureToXYZ", () => {
    colorData.data.forEach((rawColor: IRawTestColorDataItem) => {
      const temperature: number = Number(rawColor.cctd65);
      const xyz: XYZ = temperatureToXYZ(temperature);

      const knownXYZ: number[] = parseArray(rawColor.cctToxyzd65);
      
      expect(xyz.x).toBeCloseTo(knownXYZ[0], signifigantDigits);
      expect(xyz.y).toBeCloseTo(knownXYZ[1], signifigantDigits);
      expect(xyz.z).toBeCloseTo(knownXYZ[2], signifigantDigits);
    });
  });
});
