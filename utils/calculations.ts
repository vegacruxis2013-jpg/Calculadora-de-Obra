
import { ConcreteResult, BrickResult, TileResult, PlasterResult, RoofResult, PaintResult, UnitSystem } from "../types";

// Constants for Conversion
const M3_TO_YD3 = 1.30795;
const M3_TO_FT3 = 35.3147;
const M2_TO_SQFT = 10.7639;
const KG_TO_LB = 2.20462;
const L_TO_GAL = 0.264172;

// --- CONCRETE CALCS ---
// Inputs always in Meters
export const calculateConcrete = (
  length: number,
  width: number,
  thickness: number,
  ratio: string = "1:2:3",
  system: UnitSystem = UnitSystem.METRIC
): ConcreteResult => {
  const wetVolume = length * width * thickness;
  const dryVolume = wetVolume * 1.54; 
  const wasteFactor = 1.05; // 5% waste

  const totalMix = dryVolume * wasteFactor;

  // Parse ratio e.g., "1:2:3"
  const parts = ratio.split(':').map(p => parseFloat(p));
  const [cPart, sPart, gPart] = parts.length === 3 ? parts : [1, 2, 3];
  const totalParts = cPart + sPart + gPart;
  
  // Cement density approx 1440 kg/m3.
  const cementVolume = totalMix * (cPart / totalParts);
  const sandVolume = totalMix * (sPart / totalParts);
  const gravelVolume = totalMix * (gPart / totalParts);
  const cementKg = cementVolume * 1440;

  let cementBags: number;
  let sand: number;
  let gravel: number;
  let volume: number;
  let water: number;

  if (system === UnitSystem.IMPERIAL) {
    // Volume in Cubic Yards
    volume = parseFloat((wetVolume * M3_TO_YD3).toFixed(2));
    
    // Cement Bags (94lb standard US bag)
    // 1 kg = 2.20462 lb
    const cementLbs = cementKg * KG_TO_LB;
    cementBags = Math.ceil(cementLbs / 94);

    // Sand/Gravel in Cubic Yards
    sand = parseFloat((sandVolume * M3_TO_YD3).toFixed(2));
    gravel = parseFloat((gravelVolume * M3_TO_YD3).toFixed(2));

    // Water: 0.55 ratio by weight. 
    // weight of cement (lbs) * 0.55 = water lbs.
    // 1 gal water approx 8.34 lbs
    const waterLbs = (cementBags * 94) * 0.55;
    water = parseFloat((waterLbs / 8.34).toFixed(1));

  } else {
    // Metric defaults
    volume = parseFloat(wetVolume.toFixed(2));
    cementBags = Math.ceil(cementKg / 50);
    sand = parseFloat(sandVolume.toFixed(2));
    gravel = parseFloat(gravelVolume.toFixed(2));
    water = parseFloat(((cementBags * 50) * 0.55).toFixed(0));
  }

  return {
    volume,
    cementBags,
    sand,
    gravel,
    water,
  };
};

// --- BRICK CALCS ---
// Inputs: Wall (m), Bricks/Joint (cm)
export const calculateBrickWall = (
  length: number,
  height: number,
  brickL: number, // cm
  brickH: number, // cm
  brickW: number, // cm (thickness of wall)
  joint: number, // cm
  system: UnitSystem = UnitSystem.METRIC
): BrickResult => {
  const wallArea = length * height; // m2
  
  // Convert cm to m
  const bL = brickL / 100;
  const bH = brickH / 100;
  const bW = brickW / 100;
  const j = joint / 100;

  // Bricks per m2 formula
  const brickAreaWithMortar = (bL + j) * (bH + j);
  const bricksPerM2 = 1 / brickAreaWithMortar;
  const totalBricksRaw = wallArea * bricksPerM2;
  const totalBricks = Math.ceil(totalBricksRaw * 1.05); // 5% waste

  // Mortar Calculation
  const wallVol = wallArea * bW;
  const bricksVol = totalBricksRaw * (bL * bH * bW);
  const mortarVol = (wallVol - bricksVol) * 1.15; // 15% waste/shrinkage

  // Standard Mortar 1:5 (Cement:Sand)
  const cementVol = mortarVol * (1/6);
  const sandVol = mortarVol * (5/6);
  const cementKg = Math.ceil(cementVol * 1440);

  let area: number;
  let mortarCement: number;
  let mortarSand: number;

  if (system === UnitSystem.IMPERIAL) {
    area = parseFloat((wallArea * M2_TO_SQFT).toFixed(2));
    mortarCement = Math.ceil(cementKg * KG_TO_LB); // lbs
    // For mortar, cubic feet is often more useful than yards for small amounts
    mortarSand = parseFloat((sandVol * M3_TO_FT3).toFixed(2)); // ft3
  } else {
    area = parseFloat(wallArea.toFixed(2));
    mortarCement = cementKg;
    mortarSand = parseFloat(sandVol.toFixed(2)); // m3
  }

  return {
    area,
    totalBricks,
    mortarCement,
    mortarSand
  };
};

// --- TILE CALCS ---
// Inputs: Room (m), Tile (cm)
export const calculateTiles = (
  length: number,
  width: number,
  tileL: number, // cm
  tileW: number, // cm
  system: UnitSystem = UnitSystem.METRIC
): TileResult => {
  const area = length * width;
  const tL = tileL / 100;
  const tW = tileW / 100;
  const tileArea = tL * tW;

  const rawTiles = area / tileArea;
  const totalTiles = Math.ceil(rawTiles * 1.10); // 10% waste

  const tilesPerBox = Math.floor(1.44 / tileArea);
  const boxesNeeded = Math.ceil(totalTiles / tilesPerBox);

  const adhesiveKg = area * 5;
  const groutKg = area * 0.5;

  let finalArea: number;
  let adhesive: number;
  let grout: number;

  if (system === UnitSystem.IMPERIAL) {
    finalArea = parseFloat((area * M2_TO_SQFT).toFixed(2));
    adhesive = Math.ceil(adhesiveKg * KG_TO_LB);
    grout = Math.ceil(groutKg * KG_TO_LB);
  } else {
    finalArea = parseFloat(area.toFixed(2));
    adhesive = Math.ceil(adhesiveKg);
    grout = Math.ceil(groutKg);
  }

  return {
    area: finalArea,
    totalTiles,
    boxesNeeded,
    adhesive,
    grout
  };
};

// --- PLASTER CALCS ---
// Inputs: Wall (m), Thickness (cm)
export const calculatePlaster = (
  length: number,
  height: number,
  thickness: number, // cm
  system: UnitSystem = UnitSystem.METRIC
): PlasterResult => {
  const area = length * height;
  const thickM = thickness / 100;
  const volume = area * thickM;
  
  const dryVol = volume * 1.25; 
  
  // Mix 1:4 (Cement:Sand)
  const cementVol = dryVol * (1/5);
  const sandVol = dryVol * (4/5);
  const cementKg = cementVol * 1440;

  let finalArea: number;
  let cementBags: number;
  let sand: number;

  if (system === UnitSystem.IMPERIAL) {
    finalArea = parseFloat((area * M2_TO_SQFT).toFixed(2));
    // 94lb bags
    const cementLbs = cementKg * KG_TO_LB;
    cementBags = Math.ceil(cementLbs / 94);
    sand = parseFloat((sandVol * M3_TO_FT3).toFixed(2)); // ft3
  } else {
    finalArea = parseFloat(area.toFixed(2));
    cementBags = Math.ceil(cementKg / 50);
    sand = parseFloat(sandVol.toFixed(2));
  }

  return {
    area: finalArea,
    cementBags,
    sand
  };
};

// --- ROOF CALCS ---
// Gable Roof Assumption
// Inputs: Building dims (m), Slope (%), Overhang (cm), Spacing (cm)
export const calculateRoof = (
  length: number, // Ridge length / building length
  width: number,  // Span / building width
  overhang: number, // cm
  slopePercentage: number, // %
  spacing: number, // cm (rafter spacing)
  system: UnitSystem = UnitSystem.METRIC
): RoofResult => {
  // Logic in metric first
  const run = width / 2; // Half span
  const ohM = overhang / 100;
  
  // Calculate Slope Factor (Hypotenuse)
  // Slope % = Rise / Run * 100
  // Angle = atan(slope/100)
  const angleRad = Math.atan(slopePercentage / 100);
  const slopeFactor = 1 / Math.cos(angleRad); // Secant

  // Rafter Length = (Run + Overhang) * SlopeFactor
  const rafterLen = (run + ohM) * slopeFactor;
  
  // Total Roof Area (2 sides) = LengthWithOverhang * RafterLen * 2
  const lengthWithOH = length + (ohM * 2); // Overhang on gable ends too? assume yes for simplicity
  const roofArea = lengthWithOH * rafterLen * 2;

  // Rafter Count
  // (Length / Spacing) + 1 per side * 2 sides
  const spacingM = spacing / 100;
  const raftersPerSide = Math.ceil(lengthWithOH / spacingM) + 1;
  const rafterCount = raftersPerSide * 2;

  // Sheathing (4x8 sheets approx 2.97 m2)
  const sheetArea = 1.22 * 2.44; 
  const sheathingSheets = Math.ceil((roofArea * 1.10) / sheetArea); // 10% waste

  let finalRealArea: number;
  let finalRafterLen: number;
  let finalCovering: number; // Squares or M2

  if (system === UnitSystem.IMPERIAL) {
    finalRealArea = parseFloat((roofArea * M2_TO_SQFT).toFixed(2));
    finalRafterLen = parseFloat((rafterLen * 3.28084).toFixed(2)); // m to ft
    // "Square" = 100 sq ft
    finalCovering = parseFloat((finalRealArea / 100).toFixed(1));
  } else {
    finalRealArea = parseFloat(roofArea.toFixed(2));
    finalRafterLen = parseFloat(rafterLen.toFixed(2));
    finalCovering = parseFloat(roofArea.toFixed(2)); // Just Area in M2
  }

  return {
    realArea: finalRealArea,
    rafterCount,
    rafterLength: finalRafterLen,
    sheathingSheets,
    coveringMaterial: finalCovering
  };
};

// --- PAINT CALCS ---
// Inputs: Wall (m), Coverage (user defined, depends on system)
export const calculatePaint = (
  length: number,
  height: number,
  coats: number = 2,
  coverage: number, // m2/gal if Metric, sqft/gal if Imperial
  system: UnitSystem = UnitSystem.METRIC
): PaintResult => {
  const areaM2 = length * height;
  
  let displayArea = 0;
  let paintNeeded = 0;
  let primerNeeded = 0;

  if (system === UnitSystem.IMPERIAL) {
    const areaSqFt = areaM2 * M2_TO_SQFT;
    displayArea = parseFloat(areaSqFt.toFixed(2));
    
    // Coverage provided in sqft/gal
    // Total Paint = (Area * Coats) / Coverage
    paintNeeded = (areaSqFt * coats) / coverage;
    
    // Primer approx 350 sqft/gal (1 coat)
    primerNeeded = areaSqFt / 350;
  } else {
    displayArea = parseFloat(areaM2.toFixed(2));
    
    // Coverage provided in m2/gal
    paintNeeded = (areaM2 * coats) / coverage;
    
    // Primer approx 35 m2/gal (1 coat)
    primerNeeded = areaM2 / 35;
  }

  return {
    area: displayArea,
    coats,
    paintGallons: parseFloat((paintNeeded * 1.10).toFixed(2)), // 10% waste
    primerGallons: parseFloat((primerNeeded * 1.05).toFixed(2)) // 5% waste
  };
};
