export type Language = 'id' | 'en';

export type GarmentType = 'T-Shirt' | 'Hoodie' | 'Sweatshirt' | 'Jersey' | 'Long Sleeve' | 'Tank Top';
export type FitType = 'Oversized' | 'Regular' | 'Boxy' | 'Slim';
export type PrintMethod = 'DTF' | 'DTG' | 'Screen Printing' | 'Embroidery';
export type ProductionStatus = 'Draft' | 'Technically Prepared' | 'Needs Review' | 'Production Validated';

export interface ApparelProject {
  id: string;
  code: string;
  title: string;
  collection: string;
  garment: GarmentType;
  fit: FitType;
  placement: string;
  printMethod: PrintMethod;
  status: ProductionStatus;
  updatedAt: string;
  colorway: string;
  specs: string;
}

export interface NavItem {
  id: string;
  labelId: string;
  labelEn: string;
  badge?: string;
  section: 'primary' | 'system';
}
