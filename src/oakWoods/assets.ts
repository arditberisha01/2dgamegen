export type AssetsIndex = {
  pack: string;
  images: Array<{ key: string; path: string; width: number; height: number; kind: string }>;
  spritesheets: Array<{
    key: string;
    path: string;
    width: number;
    height: number;
    frameWidth: number;
    frameHeight: number;
    columns: number;
    rows: number;
    frames: number;
    kind: string;
  }>;
  tilesets: Array<{
    key: string;
    path: string;
    width: number;
    height: number;
    tileWidth: number;
    tileHeight: number;
    columns: number;
    rows: number;
  }>;
};

export async function fetchAssetsIndex(pack: string): Promise<AssetsIndex> {
  const res = await fetch(`/assets/${pack}/assets.json`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load assets.json for ${pack}: ${res.status}`);
  return (await res.json()) as AssetsIndex;
}

