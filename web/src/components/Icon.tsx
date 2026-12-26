const files = import.meta.glob<string>('../icons/*.svg', { eager: true, query: '?raw', import: 'default' });

/** The drawing for an icon named in config/amenity-types.json, or a plain dot. */
export const iconSvg = (name: string | undefined): string =>
  files[`../icons/${name}.svg`] ?? (files['../icons/dot.svg'] as string);

/** The drawings are our own files, so they are safe to insert as they are. */
export const Icon = ({ name }: { name: string | undefined }) => (
  <span className="icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSvg(name) }} />
);
