/**
 * Compress an image file to base64 with quality control
 * @param {File} file - The image file to compress
 * @param {number} maxWidth - Maximum width (default: 800px)
 * @param {number} quality - JPEG quality 0-1 (default: 0.7)
 * @param {number} maxSizeKB - Maximum size in KB (default: 500KB)
 * @returns {Promise<string>} - Compressed base64 image string
 */
export const compressImage = (file, maxWidth = 800, quality = 0.7, maxSizeKB = 500) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onerror = () => reject(new Error('Failed to read image file'));

        reader.onload = (e) => {
            const img = new Image();

            img.onerror = () => reject(new Error('Failed to load image'));

            img.onload = () => {
                // Create canvas
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                // Calculate new dimensions (maintain aspect ratio)
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;

                // Draw image on canvas
                ctx.drawImage(img, 0, 0, width, height);

                // Try to compress to target size
                let currentQuality = quality;
                let compressedBase64 = canvas.toDataURL('image/jpeg', currentQuality);

                // If still too large, reduce quality
                while (compressedBase64.length > maxSizeKB * 1024 * 1.37 && currentQuality > 0.1) {
                    currentQuality -= 0.1;
                    compressedBase64 = canvas.toDataURL('image/jpeg', currentQuality);
                }

                // Final size check
                const sizeInKB = (compressedBase64.length * 0.75) / 1024; // Approximate actual size
                if (sizeInKB > maxSizeKB * 2) {
                    reject(new Error(`Image too large (${Math.round(sizeInKB)}KB). Please use a smaller image.`));
                    return;
                }

                resolve(compressedBase64);
            };

            img.src = e.target.result;
        };

        reader.readAsDataURL(file);
    });
};

/**
 * Get the size of a base64 string in KB
 * @param {string} base64String - The base64 string
 * @returns {number} - Size in KB
 */
export const getBase64Size = (base64String) => {
    return (base64String.length * 0.75) / 1024;
};
