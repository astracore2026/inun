import ukraineOblasts from "@/data/geo/ukraine-oblasts.json";

type Position = [number, number] | number[];
type Ring = Position[];
type Polygon = Ring[];

type OblastGeometry =
  | { type: "Polygon"; coordinates: Polygon }
  | { type: "MultiPolygon"; coordinates: Polygon[] };

type OblastFeature = {
  properties: { name: string; iso: string };
  geometry: OblastGeometry;
};

type OblastCollection = {
  features: OblastFeature[];
};

export type UkraineMapModel = {
  width: number;
  height: number;
  oblasts: Array<{
    iso: string;
    nameEn: string;
    d: string;
    labelX: number;
    labelY: number;
    compact: boolean;
  }>;
};

function walk(
  coordinates: unknown,
  visit: (lon: number, lat: number) => void,
) {
  if (!Array.isArray(coordinates) || coordinates.length === 0) return;
  if (typeof coordinates[0] === "number") {
    visit(coordinates[0], coordinates[1] as number);
    return;
  }
  coordinates.forEach((item) => walk(item, visit));
}

function polygonsOf(geometry: OblastGeometry) {
  return geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
}

function ringCentroid(points: Array<readonly [number, number]>) {
  let area = 0;
  let cx = 0;
  let cy = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (let index = 0; index < points.length; index += 1) {
    const [x1, y1] = points[index];
    const [x2, y2] = points[(index + 1) % points.length];
    const cross = x1 * y2 - x2 * y1;
    area += cross;
    cx += (x1 + x2) * cross;
    cy += (y1 + y2) * cross;
    minX = Math.min(minX, x1);
    minY = Math.min(minY, y1);
    maxX = Math.max(maxX, x1);
    maxY = Math.max(maxY, y1);
  }

  area *= 0.5;
  const fallbackX = (minX + maxX) / 2;
  const fallbackY = (minY + maxY) / 2;

  return {
    area: Math.abs(area),
    x: Math.abs(area) < 0.01 ? fallbackX : cx / (6 * area),
    y: Math.abs(area) < 0.01 ? fallbackY : cy / (6 * area),
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function buildUkraineMap(): UkraineMapModel {
  const geo = ukraineOblasts as OblastCollection;
  let minX = 180;
  let minY = 90;
  let maxX = -180;
  let maxY = -90;

  geo.features.forEach((feature) => {
    walk(feature.geometry.coordinates, (lon, lat) => {
      minX = Math.min(minX, lon);
      maxX = Math.max(maxX, lon);
      minY = Math.min(minY, lat);
      maxY = Math.max(maxY, lat);
    });
  });

  const pad = 18;
  const width = 820;
  const height = 540;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cos = Math.cos((cy * Math.PI) / 180);
  const spanX = (maxX - minX) * cos;
  const spanY = maxY - minY;
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);

  function project(lon: number, lat: number) {
    const x = width / 2 + (lon - cx) * cos * scale;
    const y = height / 2 - (lat - cy) * scale;
    return [x, y] as const;
  }

  function ringPath(ring: Ring) {
    return (
      ring
        .map((point, index) => {
          const [x, y] = project(point[0], point[1]);
          return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
        })
        .join(" ") + " Z"
    );
  }

  return {
    width,
    height,
    oblasts: geo.features.map((feature) => {
      const polygons = polygonsOf(feature.geometry);
      let best = {
        area: -1,
        x: width / 2,
        y: height / 2,
        width: 0,
        height: 0,
      };

      for (const polygon of polygons) {
        const outer = polygon[0] ?? [];
        const projected = outer.map((point) => project(point[0], point[1]));
        const shape = ringCentroid(projected);
        if (shape.area > best.area) best = shape;
      }

      return {
        iso: feature.properties.iso,
        nameEn: feature.properties.name,
        d: polygons.map((polygon) => polygon.map(ringPath).join(" ")).join(" "),
        labelX: best.x,
        labelY: best.y,
        compact: best.width < 42 || best.height < 28,
      };
    }),
  };
}
