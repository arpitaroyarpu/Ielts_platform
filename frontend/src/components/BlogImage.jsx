import React, { useState } from 'react';

export const BLOG_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1499750310159-52f0f83ad497?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';

const resolveImageUrl = (image) => {
  if (!image) return null;
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  return `${apiBase}${image}`;
};

const BlogImage = ({ image, title, category }) => {
  const [hasError, setHasError] = useState(false);

  const resolved = resolveImageUrl(image);
  const src = !hasError && resolved ? resolved : BLOG_FALLBACK_IMAGE;

  return (
    <div className="h-48 overflow-hidden relative group bg-gray-100 dark:bg-gray-900">
      <img
        src={src}
        alt={title}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
      />
      {category && (
        <div className="absolute top-4 left-4">
          <span className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-indigo-600 dark:text-indigo-400 shadow-sm">
            {category}
          </span>
        </div>
      )}
    </div>
  );
};

export default BlogImage;
