
export enum CalculatorType {
  CONCRETE = 'CONCRETE',
  BRICK_WALL = 'BRICK_WALL',
  FLOOR_TILES = 'FLOOR_TILES',
  PLASTER = 'PLASTER',
  ROOF = 'ROOF',
  PAINT = 'PAINT'
}

export enum UnitSystem {
  METRIC = 'METRIC',
  IMPERIAL = 'IMPERIAL'
}

export interface ConcreteResult {
  volume: number;
  cementBags: number; // 50kg bags (Metric) or 94lb bags (Imperial)
  sand: number; // m3 or yd3
  gravel: number; // m3 or yd3
  water: number; // liters or gallons
}

export interface BrickResult {
  area: number; // m2 or sq ft
  totalBricks: number;
  mortarCement: number; // kg or lb
  mortarSand: number; // m3 or ft3
}

export interface TileResult {
  area: number; // m2 or sq ft
  totalTiles: number;
  boxesNeeded: number;
  adhesive: number; // kg or lb
  grout: number; // kg or lb
}

export interface PlasterResult {
  area: number; // m2 or sq ft
  cementBags: number; // 50kg or 94lb
  sand: number; // m3 or ft3
}

export interface RoofResult {
  realArea: number; // Actual surface area (m2 or sq ft)
  rafterCount: number;
  rafterLength: number; // m or ft
  sheathingSheets: number; // 4x8 sheets (1.22x2.44m)
  coveringMaterial: number; // m2 or "Squares" (100sqft)
}

export interface PaintResult {
  area: number; // m2 or sq ft
  coats: number;
  paintGallons: number;
  primerGallons: number;
}

export type CalculationResult = ConcreteResult | BrickResult | TileResult | PlasterResult | RoofResult | PaintResult | null;

export interface Store {
  name: string;
  uri?: string;
  address?: string;
}

export interface AIAdvice {
  text: string;
  tips: string[];
  warnings: string[];
  stores?: Store[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  type: CalculatorType;
  inputs: Record<string, any>;
  result: CalculationResult;
  unitSystem: UnitSystem;
}

export interface MaterialPrices {
  cementBag: number;      // Price per bag
  sandVol: number;        // Price per m3 or yd3
  gravelVol: number;      // Price per m3 or yd3
  brickUnit: number;      // Price per unit
  tileBox: number;        // Price per box
  tileAdhesiveKg: number; // Price per kg or lb
  tileGroutKg: number;    // Price per kg or lb
  roofingUnit: number;    // Price per m2 or per Square (100sqft)
  lumberUnit: number;     // Price per linear meter or foot
  paintGal: number;       // Price per gallon
  primerGal: number;      // Price per gallon of primer
}
