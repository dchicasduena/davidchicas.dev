const imagePromises = new Map();

export const loadImage = (src) => {
  const cachedImage = imagePromises.get(src);
  if (cachedImage) {
    return cachedImage;
  }

  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.decoding = 'async';

  const pendingImage = new Promise((resolve, reject) => {
    const cleanup = () => {
      image.onload = null;
      image.onerror = null;
    };

    image.onload = () => {
      try {
        Promise.resolve(image.decode?.()).then(
          () => {
            cleanup();
            resolve(image);
          },
          (error) => {
            cleanup();
            reject(error);
          },
        );
      } catch (error) {
        cleanup();
        reject(error);
      }
    };

    image.onerror = () => {
      cleanup();
      reject(new Error(`Unable to load image "${src}".`));
    };
  });

  const imagePromise = pendingImage.catch((error) => {
    if (imagePromises.get(src) === imagePromise) {
      imagePromises.delete(src);
    }
    throw error;
  });

  imagePromises.set(src, imagePromise);
  image.src = src;
  return imagePromise;
};
