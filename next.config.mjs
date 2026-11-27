/** @type {import('next').NextConfig} */
const nextConfig = {
    // Local WebP previews are already encoded and sized for display.
    images: { unoptimized: true },
};

export default nextConfig;
