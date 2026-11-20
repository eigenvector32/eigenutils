// Copyright (c) 2026 Matthew Owen
// Distributed under MIT license

import { IXYZ, XYZ } from "../IXYZ";
import { linearInterpolate } from "../../math/linearInterpolate";

// http://www.brucelindbloom.com/index.html?Eqn_XYZ_to_T.html

const reciprocalTemperature: number[] = [
  Number.MIN_VALUE,
  10.0e-6,
  20.0e-6,
  30.0e-6,
  40.0e-6,
  50.0e-6,
  60.0e-6,
  70.0e-6,
  80.0e-6,
  90.0e-6,
  100.0e-6,
  125.0e-6,
  150.0e-6,
  175.0e-6,
  200.0e-6,
  225.0e-6,
  250.0e-6,
  275.0e-6,
  300.0e-6,
  325.0e-6,
  350.0e-6,
  375.0e-6,
  400.0e-6,
  425.0e-6,
  450.0e-6,
  475.0e-6,
  500.0e-6,
  525.0e-6,
  550.0e-6,
  575.0e-6,
  600.0e-6
];

// See https://en.wikipedia.org/wiki/Correlated_color_temperature for info on what U and V refer to
interface UVT {
  u: number;
  v: number;
  t: number;
}

const uvtTable: UVT[] = [
  { u: 0.18006, v: 0.26352, t: -0.24341 },
  { u: 0.18066, v: 0.26589, t: -0.25479 },
  { u: 0.18133, v: 0.26846, t: -0.26876 },
  { u: 0.18208, v: 0.27119, t: -0.28539 },
  { u: 0.18293, v: 0.27407, t: -0.3047 },
  { u: 0.18388, v: 0.27709, t: -0.32675 },
  { u: 0.18494, v: 0.28021, t: -0.35156 },
  { u: 0.18611, v: 0.28342, t: -0.37915 },
  { u: 0.1874, v: 0.28668, t: -0.40955 },
  { u: 0.1888, v: 0.28997, t: -0.44278 },
  { u: 0.19032, v: 0.29326, t: -0.47888 },
  { u: 0.19462, v: 0.30141, t: -0.58204 },
  { u: 0.19962, v: 0.30921, t: -0.70471 },
  { u: 0.20525, v: 0.31647, t: -0.84901 },
  { u: 0.21142, v: 0.32312, t: -1.0182 },
  { u: 0.21807, v: 0.32909, t: -1.2168 },
  { u: 0.22511, v: 0.33439, t: -1.4512 },
  { u: 0.23247, v: 0.33904, t: -1.7298 },
  { u: 0.2401, v: 0.34308, t: -2.0637 },
  { u: 0.24792, v: 0.34655, t: -2.4681 } /* Note: 0.24792 is a corrected value for the error found in W&S as 0.24702 */,
  { u: 0.25591, v: 0.34951, t: -2.9641 },
  { u: 0.264, v: 0.352, t: -3.5814 },
  { u: 0.27218, v: 0.35407, t: -4.3633 },
  { u: 0.28039, v: 0.35577, t: -5.3762 },
  { u: 0.28863, v: 0.35714, t: -6.7262 },
  { u: 0.29685, v: 0.35823, t: -8.5955 },
  { u: 0.30505, v: 0.35907, t: -11.324 },
  { u: 0.3132, v: 0.35968, t: -15.628 },
  { u: 0.32129, v: 0.36011, t: -23.325 },
  { u: 0.32931, v: 0.36038, t: -40.77 },
  { u: 0.33724, v: 0.36051, t: -116.45 }
];

// Values less than this will be considered too close to zero to give meaningful results
const epsilon: number = 1.0e-20;

// Computes the correlated color temperature from an XYZ color using the Robertson 1968 Correlated Colour Temperature algorithm.
// Note that there are several other different valid ways of computing CCT and so just picking a random bit of code that
// says it calculates temperature will often give different results.
export function xyzToTemperature(input: IXYZ): number {
  if (Math.abs(input.x) < epsilon || Math.abs(input.y) < epsilon || Math.abs(input.z) < epsilon) {
    return 0;
  }

  const us: number = (4.0 * input.x) / (input.x + 15.0 * input.y + 3.0 * input.z);
  const vs: number = (6.0 * input.y) / (input.x + 15.0 * input.y + 3.0 * input.z);
  let dm: number = 0;
  let di: number = 0;
  let matchingIndex: number = -1;
  for (let i: number = 0; i < uvtTable.length; i++) {
    di = vs - uvtTable[i].v - uvtTable[i].t * (us - uvtTable[i].u);
    if (i === 0 && di < 0) {
      // Color is too far into the blue to convert properly
      break;
    }
    if (i > 0 && ((di < 0.0 && dm >= 0.0) || (di >= 0.0 && dm < 0.0))) {
      matchingIndex = i;
      break; /* found lines bounding (us, vs) : i-1 and i */
    }
    dm = di;
  }
  if (matchingIndex < 0) {
    // Color is too far into the red to convert properly
    return 0;
  }
  di = di / Math.sqrt(1.0 + uvtTable[matchingIndex].t * uvtTable[matchingIndex].t);
  dm = dm / Math.sqrt(1.0 + uvtTable[matchingIndex - 1].t * uvtTable[matchingIndex - 1].t);
  const p: number = dm / (dm - di);
  return 1.0 / linearInterpolate(p, reciprocalTemperature[matchingIndex - 1], reciprocalTemperature[matchingIndex]);
}

// 360nm to 830nm in 5nm increments
const CIE1931StandardObserver: XYZ[] = [
  new XYZ(0.0001299, 0.000003917, 0.0006061),
  new XYZ(0.0002321, 0.000006965, 0.001086),
  new XYZ(0.0004149, 0.00001239, 0.001946),
  new XYZ(0.0007416, 0.00002202, 0.003486),
  new XYZ(0.001368, 0.000039, 0.006450001),
  new XYZ(0.002236, 0.000064, 0.01054999),

  new XYZ(0.004243, 0.00012, 0.02005001),
  new XYZ(0.00765, 0.000217, 0.03621),
  new XYZ(0.01431, 0.000396, 0.06785001),
  new XYZ(0.02319, 0.00064, 0.1102),
  new XYZ(0.04351, 0.00121, 0.2074),
  new XYZ(0.07763, 0.00218, 0.3713),
  new XYZ(0.13438, 0.004, 0.6456),
  new XYZ(0.21477, 0.0073, 1.0390501),
  new XYZ(0.2839, 0.0116, 1.3856),
  new XYZ(0.3285, 0.01684, 1.62296),

  new XYZ(0.34828, 0.023, 1.74706),
  new XYZ(0.34806, 0.0298, 1.7826),
  new XYZ(0.3362, 0.038, 1.77211),
  new XYZ(0.3187, 0.048, 1.7441),
  new XYZ(0.2908, 0.06, 1.6692),
  new XYZ(0.2511, 0.0739, 1.5281),
  new XYZ(0.19536, 0.09098, 1.28764),
  new XYZ(0.1421, 0.1126, 1.0419),
  new XYZ(0.09564, 0.13902, 0.8129501),
  new XYZ(0.05795001, 0.1693, 0.6162),

  new XYZ(0.03201, 0.20802, 0.46518),
  new XYZ(0.0147, 0.2586, 0.3533),
  new XYZ(0.0049, 0.323, 0.272),
  new XYZ(0.0024, 0.4073, 0.2123),
  new XYZ(0.0093, 0.503, 0.1582),
  new XYZ(0.0291, 0.6082, 0.1117),
  new XYZ(0.06327, 0.71, 0.07824999),
  new XYZ(0.1096, 0.7932, 0.05725001),
  new XYZ(0.1655, 0.862, 0.04216),
  new XYZ(0.2257499, 0.9148501, 0.02984),

  new XYZ(0.2904, 0.954, 0.0203),
  new XYZ(0.3597, 0.9803, 0.0134),
  new XYZ(0.4334499, 0.9949501, 0.008749999),
  new XYZ(0.5120501, 1.0, 0.005749999),
  new XYZ(0.5945, 0.995, 0.0039),
  new XYZ(0.6784, 0.9786, 0.002749999),
  new XYZ(0.7621, 0.952, 0.0021),
  new XYZ(0.8425, 0.9154, 0.0018),
  new XYZ(0.9163, 0.87, 0.001650001),
  new XYZ(0.9786, 0.8163, 0.0014),

  new XYZ(1.0263, 0.757, 0.0011),
  new XYZ(1.0567, 0.6949, 0.001),
  new XYZ(1.0622, 0.631, 0.0008),
  new XYZ(1.0456, 0.5668, 0.0006),
  new XYZ(1.0026, 0.503, 0.00034),
  new XYZ(0.9384, 0.4412, 0.00024),
  new XYZ(0.8544499, 0.381, 0.00019),
  new XYZ(0.7514, 0.321, 0.0001),
  new XYZ(0.6424, 0.265, 0.00004999999),
  new XYZ(0.5419, 0.217, 0.00003),

  new XYZ(0.4479, 0.175, 0.00002),
  new XYZ(0.3608, 0.1382, 0.00001),
  new XYZ(0.2835, 0.107, 0.0),
  new XYZ(0.2187, 0.0816, 0.0),
  new XYZ(0.1649, 0.061, 0.0),
  new XYZ(0.1212, 0.04458, 0.0),
  new XYZ(0.0874, 0.032, 0.0),
  new XYZ(0.0636, 0.0232, 0.0),
  new XYZ(0.04677, 0.017, 0.0),
  new XYZ(0.0329, 0.01192, 0.0),

  new XYZ(0.0227, 0.00821, 0.0),
  new XYZ(0.01584, 0.005723, 0.0),
  new XYZ(0.01135916, 0.004102, 0.0),
  new XYZ(0.008110916, 0.002929, 0.0),
  new XYZ(0.005790346, 0.002091, 0.0),
  new XYZ(0.004109457, 0.001484, 0.0),
  new XYZ(0.002899327, 0.001047, 0.0),
  new XYZ(0.00204919, 0.00074, 0.0),
  new XYZ(0.001439971, 0.00052, 0.0),
  new XYZ(0.0009999493, 0.0003611, 0.0),

  new XYZ(0.0006900786, 0.0002492, 0.0),
  new XYZ(0.0004760213, 0.0001719, 0.0),
  new XYZ(0.0003323011, 0.00012, 0.0),
  new XYZ(0.0002348261, 0.0000848, 0.0),
  new XYZ(0.0001661505, 0.00006, 0.0),
  new XYZ(0.000117413, 0.0000424, 0.0),
  new XYZ(0.00008307527, 0.00003, 0.0),
  new XYZ(0.00005870652, 0.0000212, 0.0),
  new XYZ(0.00004150994, 0.00001499, 0.0),
  new XYZ(0.00002935326, 0.0000106, 0.0),

  new XYZ(0.00002067383, 0.0000074657, 0.0),
  new XYZ(0.00001455977, 0.0000052578, 0.0),
  new XYZ(0.00001025398, 0.0000037029, 0.0),
  new XYZ(0.000007221456, 0.0000026078, 0.0),
  new XYZ(0.000005085868, 0.0000018366, 0.0),
  new XYZ(0.000003581652, 0.0000012934, 0.0),
  new XYZ(0.000002522525, 0.00000091093, 0.0),
  new XYZ(0.000001776509, 0.00000064153, 0.0),
  new XYZ(0.000001251141, 0.00000045181, 0.0)
];

export function temperatureToXYZ(input: number): XYZ {
  const c1: number = 2 * Math.PI * 6.626176 * 2.99792458 * 2.99792458;
  const c2: number = (6.626176 * 2.99792458) / 1.380662;
  let x: number = 0;
  let y: number = 0;
  let z: number = 0;
  let i: number = 0;
  for (let nm: number = 360; nm <= 830; nm += 5) {
    const dWavelengthM: number = nm * 1.0e-3;
    const dWavelengthM5: number = Math.pow(dWavelengthM, 5);
    const blackbody: number = c1 / (dWavelengthM5 * 1.0e-12 * (Math.exp(c2 / (input * dWavelengthM * 1.0e-3)) - 1.0));
    x += blackbody * CIE1931StandardObserver[i].x;
    y += blackbody * CIE1931StandardObserver[i].y;
    z += blackbody * CIE1931StandardObserver[i].z;
    i++;
  }
  if (Math.abs(y) <= epsilon) {
    return new XYZ(0, 0, 0);
  }
  x /= y;
  z /= y;
  y = 1;
  return new XYZ(x, y, z);
}
