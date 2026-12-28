import type { StyleSpecification } from 'maplibre-gl';

/** Gives every name on the background map a white outline, so it can be read over dark colours. */
export const outlineNames = (style: StyleSpecification): StyleSpecification => ({
  ...style,
  layers: style.layers.map((layer) =>
    layer.type === 'symbol'
      ? { ...layer, paint: { ...layer.paint, 'text-color': '#26343b', 'text-halo-color': '#fff', 'text-halo-width': 2, 'text-halo-blur': 0 } }
      : layer,
  ),
});
