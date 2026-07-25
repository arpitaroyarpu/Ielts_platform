import { render, screen, fireEvent } from '@testing-library/react';
import BlogImage, { BLOG_FALLBACK_IMAGE } from './BlogImage';

describe('BlogImage', () => {
  it('renders provided image with alt text', () => {
    const src = 'https://example.com/image.jpg';
    const title = 'Sample blog';

    render(<BlogImage image={src} title={title} category="Grammar" />);

    const img = screen.getByAltText(title);
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', src);
  });

  it('falls back to default image when load fails', () => {
    const src = 'https://example.com/broken.jpg';
    const title = 'Fallback test';

    render(<BlogImage image={src} title={title} category="Reading" />);

    const img = screen.getByAltText(title);
    expect(img).toHaveAttribute('src', src);

    fireEvent.error(img);

    expect(img).toHaveAttribute('src', BLOG_FALLBACK_IMAGE);
  });
});

