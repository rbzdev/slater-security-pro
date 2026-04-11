import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: [
    "@tensorflow/tfjs",
    "@tensorflow-models/face-detection",
    "@tensorflow-models/face-landmarks-detection"
  ]
};

export default nextConfig;
