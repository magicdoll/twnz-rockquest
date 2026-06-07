export default function RockPlaceholder({ rockColor, cardLevel = 0, width = 180, height = 180, imageSrc, slug }) {
  const fileSlug = slug === 'mystery' ? 'labradorite' : slug;
  const resolvedSrc = imageSrc || (slug ? `/assets/rocks/${fileSlug}.png` : null);

  const style = {
    width,
    height,
    backgroundColor: rockColor || '#cccccc',
    ...(resolvedSrc ? { backgroundImage: `url(${resolvedSrc})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}),
  };

  return (
    <div
      className={`rock-placeholder level-${cardLevel}`}
      style={style}
    />
  );
}
