/**
 * Data Loader
 * Loads data from various sources. Supports VTK structured volumetric formats (VTI).
 */

import vtkXMLImageDataReader from '@kitware/vtk.js/IO/XML/XMLImageDataReader';
import type { LoadedVolume, VTKImageData } from './types';

/** Minimal VTK ImageData-like interface used only for extraction (avoids importing VTK types). */
interface VTKImageDataLike {
  getDimensions(): number[];
  getOrigin(): number[];
  getSpacing(): number[];
  getExtent(): number[];
  getPointData(): { getScalars(): { getData(): Float32Array | Float64Array | Int8Array | Uint8Array | Int16Array | Uint16Array | Int32Array | Uint32Array; getNumberOfComponents(): number; getName?(): string } | null };
  getDirection?: () => number[];
}

/**
 * Builds a LoadedVolume from a VTK ImageData instance so the rest of the app
 * can use a thin abstraction instead of raw VTK objects.
 */
export function volumeFromVtkImageData(vtkImageData: VTKImageData): LoadedVolume {
  const vtk = vtkImageData as VTKImageDataLike;
  const dimensions = vtk.getDimensions() as [number, number, number];
  const origin = vtk.getOrigin() as [number, number, number];
  const spacing = vtk.getSpacing() as [number, number, number];
  const extent = vtk.getExtent() as [number, number, number, number, number, number];
  const scalars = vtk.getPointData().getScalars();
  if (scalars == null) {
    throw new Error('VTK ImageData has no point scalars; volume extraction requires scalar point data.');
  }
  const scalarArray = scalars.getData();
  const numberOfComponents = scalars.getNumberOfComponents();
  const scalarName = typeof scalars.getName === 'function' ? scalars.getName() : undefined;
  const direction = typeof vtk.getDirection === 'function' ? vtk.getDirection() : undefined;
  return {
    dimensions,
    spacing,
    origin,
    extent,
    scalarArray,
    numberOfComponents,
    ...(scalarName != null && { scalarName }),
    ...(direction != null && direction.length === 9 && { direction: direction as readonly number[] }),
  };
}

/**
 * Loads a single .vti (VTK Image Data) file from the given URL and returns
 * the parsed VTK ImageData dataset. The URL must be reachable by the runtime
 * (e.g. same-origin for dev, or a full URL).
 *
 * @param url - Full URL or path to the .vti file (e.g. from config: `${basePath}/${datasetId}.vti`)
 * @returns Promise resolving to the VTK ImageData instance
 * @throws On fetch or parse failure
 */
export async function loadVti(url: string): Promise<VTKImageData> {
  const reader = vtkXMLImageDataReader.newInstance();
  await reader.setUrl(url);
  const output = reader.getOutputData();
  if (output == null) {
    throw new Error(`VTI load failed: no output from reader for ${url}`);
  }
  return output as VTKImageData;
}

/**
 * Loads a .vti file and returns a LoadedVolume (thin abstraction). Prefer this
 * when the rest of the app should not depend on VTK types.
 */
export async function loadVtiAsVolume(url: string): Promise<LoadedVolume> {
  const vtkData = await loadVti(url);
  return volumeFromVtkImageData(vtkData);
}

/**
 * DataLoader: facade for loading datasets. Use loadVti() or loadVtiAsVolume() for VTI files.
 */
export class DataLoader {
  /** Load VTI and return raw VTK ImageData. */
  async loadVti(url: string): Promise<VTKImageData> {
    return loadVti(url);
  }

  /** Load VTI and return LoadedVolume (thin abstraction, no VTK dependency for callers). */
  async loadVtiAsVolume(url: string): Promise<LoadedVolume> {
    return loadVtiAsVolume(url);
  }
}

/**
 * Data Validator
 * Validates data against schemas
 */
export class DataValidator {
  // Placeholder implementation
}
