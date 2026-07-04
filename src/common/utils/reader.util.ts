import fs from 'fs';
import path from 'path';
import { AssetName } from '@/types/asset.type';
import { FileNotFoundError, FileReadError } from '../exceptions';

type ReadFileOptions = BufferEncoding | { encoding?: BufferEncoding | null; flag?: string };

export class ReaderUtil {
  /**
   * Reads a file from a direct path or a predefined AssetName.
   * - If an AssetName is provided, it resolves relative to `./src/assets/`.
   */
  static readFileSync(target: AssetName | string, options?: ReadFileOptions): string | Buffer {
    let filePath: string;
    const identifier = target.toString();

    try {
      const assetNames = Object.values(AssetName) as string[];

      if (assetNames.includes(identifier)) {
        filePath = path.resolve('./src/assets/', identifier);
      } else {
        filePath = path.resolve(identifier);
      }

      if (!fs.existsSync(filePath)) {
        throw new FileNotFoundError(`File not found at path: ${filePath}`);
      }

      return fs.readFileSync(filePath, options);
    } catch (error) {
      if (error instanceof FileNotFoundError) throw error;
      throw new FileReadError(identifier, error as Error);
    }
  }
}
