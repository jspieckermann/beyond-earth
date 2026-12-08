/** Width and height in CSS px. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Box extends Size {
  readonly x: number;
  readonly y: number;
}

/** The black space left around a fitted picture. */
export interface Margins {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface Fit {
  /** Where the whole picture sits: as large as it fits, centred, never cropped. */
  readonly box: Box;
  readonly margins: Margins;
}

/** The picture fitted into the viewport, contained and centred. */
export function fitPicture(viewport: Size, picture: Size): Fit {
  const scale = Math.min(viewport.width / picture.width, viewport.height / picture.height);
  const width = picture.width * scale;
  const height = picture.height * scale;
  const x = (viewport.width - width) / 2;
  const y = (viewport.height - height) / 2;
  return {
    box: { x, y, width, height },
    margins: { top: y, right: viewport.width - x - width, bottom: viewport.height - y - height, left: x },
  };
}

/** The picture fitted into an area of the screen, contained and centred in it. */
export function fitInto(area: Box, picture: Size): Fit {
  const fit = fitPicture(area, picture);
  return { ...fit, box: { ...fit.box, x: area.x + fit.box.x, y: area.y + fit.box.y } };
}

/**
 * Where the text of a gallery picture goes. It depends on the screen alone, never on the picture, so that it stays in one
 * place while paging: on a screen wider than tall in a column at the left, else in a band below the picture. Either way
 * the name of every picture stands at the same height: where the tallest text needs to start.
 */
export type TextPlace = 'side' | 'below';

export interface GalleryLayout {
  readonly place: TextPlace;
  /** The space every picture is fitted into. */
  readonly area: Box;
  /** The text: the column at the left, or the band below the picture area. */
  readonly text: Box;
}

/** Width of the text column, as a share of the screen, and its limits. */
export const SIDE_SHARE = 0.28;
export const SIDE_MIN = 280;
export const SIDE_MAX = 400;
/** The picture area keeps at least this share of the height of an upright screen, however long the texts are. */
export const MIN_AREA_SHARE = 0.33;

export interface GalleryRoom {
  /** Room at the top for „Zurück zum Himmel“ and the settings gear: above the picture area of an upright screen, above the column of a wide one. */
  readonly top: number;
  /** Room at the bottom for the progress bar. */
  readonly bottom: number;
  /** Height of the tallest text of all pictures, at the width of its place. */
  readonly band: number;
}

/** The layout of the gallery on a screen: the same for every picture. */
export function galleryLayout(viewport: Size, room: GalleryRoom): GalleryLayout {
  const height = Math.max(0, viewport.height - room.bottom);
  if (viewport.width > viewport.height) {
    const width = Math.round(Math.min(SIDE_MAX, Math.max(SIDE_MIN, viewport.width * SIDE_SHARE)));
    return {
      place: 'side',
      area: { x: width, y: 0, width: Math.max(0, viewport.width - width), height },
      // The tallest text ends just above the progress bar; every text starts where it starts.
      text: { x: 0, y: Math.max(room.top, height - room.band), width, height: Math.max(0, height - Math.max(room.top, height - room.band)) },
    };
  }
  const band = Math.min(room.band, Math.max(0, height - room.top - viewport.height * MIN_AREA_SHARE));
  const areaHeight = Math.max(0, height - room.top - band);
  return {
    place: 'below',
    area: { x: 0, y: room.top, width: viewport.width, height: areaHeight },
    text: { x: 0, y: room.top + areaHeight, width: viewport.width, height: band },
  };
}
