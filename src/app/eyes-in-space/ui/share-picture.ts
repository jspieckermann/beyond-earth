import { CardPicture } from '../../core/share-card';
import { filesOf, pictureUrl } from '../data/pictures';
import { fileFor } from './picture-loader';

/** The width of the file drawn on a telescope picture card. */
const CARD_FILE_WIDTH = 1280;

/**
 * The whole picture for the card „Teleskopbild“, from the app's own `-1280` file; null where pictures cannot be decoded
 * (then the card shows its text alone).
 */
export async function loadSharePicture(stem: string, name: string, credit: string): Promise<CardPicture | null> {
  if (typeof Image === 'undefined') {
    return null;
  }
  try {
    const img = new Image();
    img.src = pictureUrl(stem, fileFor(filesOf(stem), CARD_FILE_WIDTH));
    await img.decode();
    return { image: img, width: img.naturalWidth, height: img.naturalHeight, round: false, name, credit };
  } catch {
    return null;
  }
}
