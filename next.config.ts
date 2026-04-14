import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: [
    "@tensorflow/tfjs",
    "@tensorflow-models/face-detection",
    "@tensorflow-models/face-landmarks-detection"
  ],
  // allowedDevOrigins: ['172.20.10.8'],
  allowedDevOrigins: ['10.89.207.25'],

};

export default nextConfig;
