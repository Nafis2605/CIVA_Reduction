/**
 * Type definitions for data module
 */

/** VTK.js ImageData instance (from @kitware/vtk.js/Common/DataModel/ImageData). Typed as unknown to avoid pulling in VTK types; cast at use site. */
export type VTKImageData = unknown;

/** [x, y, z] in world units. */
export type Vec3 = readonly [number, number, number];

/** [iMin, iMax, jMin, jMax, kMin, kMax] index bounds. */
export type Extent = readonly [number, number, number, number, number, number];

/** [nx, ny, nz] number of points along each axis. */
export type Dimensions = readonly [number, number, number];

/**
 * Thin abstraction of a loaded volumetric image. Use this instead of raw VTK
 * objects so the rest of the app stays independent of VTK.
 */
export interface LoadedVolume {
  /** Grid dimensions (number of points per axis). */
  dimensions: Dimensions;
  /** Voxel spacing in world units [sx, sy, sz]. */
  spacing: Vec3;
  /** Origin in world coordinates [ox, oy, oz]. */
  origin: Vec3;
  /** Index extent [iMin, iMax, jMin, jMax, kMin, kMax]. */
  extent: Extent;
  /** Scalar values (length = dimensions[0] * dimensions[1] * dimensions[2] * numberOfComponents). */
  scalarArray: Float32Array | Float64Array | Int8Array | Uint8Array | Int16Array | Uint16Array | Int32Array | Uint32Array;
  /** Number of components per point (1 for scalar). */
  numberOfComponents: number;
  /** Name of the scalar array, if any. */
  scalarName?: string;
  /** Optional 3x3 direction matrix (row-major, 9 elements). */
  direction?: readonly number[];
}

export interface DataConfig {
  [key: string]: string; // Map of dataset names to paths/URLs
}

export interface LoadedData {
  name: string;
  data: unknown[];
  metadata: {
    loadedAt: number;
    rowCount: number;
    columnCount?: number;
  };
}

export interface DataPoint {
  [key: string]: number | string | boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}
