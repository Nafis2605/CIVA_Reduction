/**
 * Data Loader
 * Loads data from various sources. Supports VTK structured volumetric formats (VTI).
 */

import vtkXMLImageDataReader from '@kitware/vtk.js/IO/XML/XMLImageDataReader';
import type { VTKImageData } from './types';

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
 * DataLoader: facade for loading datasets. Use loadVti() for volumetric VTI files.
 */
export class DataLoader {
  /**
   * Load a VTI file from the given URL. Build the URL from config, e.g.:
   * `${appConfig.dataset.basePath}/${datasetId}.vti`
   */
  async loadVti(url: string): Promise<VTKImageData> {
    return loadVti(url);
  }
}

/**
 * Data Validator
 * Validates data against schemas
 */
export class DataValidator {
  // Placeholder implementation
}
