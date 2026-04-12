import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: [
    "@tensorflow/tfjs",
    "@tensorflow-models/face-detection",
    "@tensorflow-models/face-landmarks-detection"
  ],
  allowedDevOrigins: ['172.20.10.8'],

};

export default nextConfig;
