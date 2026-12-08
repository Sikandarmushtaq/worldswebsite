const previews = {
  dark: ['1.png', '2.png', '3.jpeg'],
  light: ['1.png', '2.png', '3.png'],
};

export default function ThemePreview({ theme, position, alt, priority = false }) {
  const folder = theme === 'light' ? 'whitemode' : 'darkmode';
  const filename = previews[theme][position - 1];

  return (
    <div className={`home-preview-image home-preview-image-${position}`}>
      <img
        src={`${process.env.PUBLIC_URL}/homepage/${folder}/${filename}`}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
      />
    </div>
  );
}
