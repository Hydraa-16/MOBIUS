/** Local CC-licensed vehicle photos for offline-safe rendering with explicit attribution. */
export interface VehiclePhoto {
  src: string;
  /** 16:9 crop with the shared colour grade, so the pair reads as one set on the public site. */
  tile: string;
  reference: string;
  credit: string;
  licence: string;
  source: string;
}

export const VEHICLE_PHOTOS: Record<string, VehiclePhoto> = {
  ICE_PETROL: {
    src: "/vehicles/tata-nexon-2023-petrol.jpg",
    tile: "/vehicles/nexon-petrol-tile.webp",
    reference: "2023 Tata Nexon XZA+ · Dairokkan9",
    credit: "Wikimedia Commons",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:2023_Tata_Nexon_XZA%2B_front_view.jpg",
  },
  BEV: {
    src: "/vehicles/tata-nexon-ev-2020.png",
    tile: "/vehicles/nexon-ev-tile.webp",
    reference: "Tata Nexon EV · Hindi DriveSpark",
    credit: "Wikimedia Commons",
    licence: "CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:2020_Tata_Nexon_EV_(India)_front_view.png",
  },
};
