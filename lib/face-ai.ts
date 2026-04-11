"use client";

// Face recognition utility that uses CDN globals to bypass Next.js Build Errors (Turbopack ESM)

export interface FaceDetectionResult {
    faces: any[];
    landmarks: any[];
}

export class FaceAI {
    private detector: any = null;
    private landmarksDetector: any = null;
    private initialized = false;

    async init() {
        if (this.initialized || typeof window === "undefined") return;

        try {
            let tf = (window as any).tf;
            let faceDetection = (window as any).faceDetection;
            let faceLandmarksDetection = (window as any).faceLandmarksDetection;

            console.log("FaceAI Checking Globals:", {
                tf: !!tf,
                converter: !!(tf && tf.loadGraphModel),
                faceDetection: !!faceDetection,
                faceLandmarksDetection: !!faceLandmarksDetection
            });

            if (!tf || !tf.loadGraphModel || !faceDetection || !faceLandmarksDetection) {
                // Wait up to 5 seconds for all parts (including converter) to be ready
                for (let i = 0; i < 5; i++) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    tf = (window as any).tf;
                    faceDetection = (window as any).faceDetection;
                    faceLandmarksDetection = (window as any).faceLandmarksDetection;
                    if (tf && tf.loadGraphModel && faceDetection && faceLandmarksDetection) break;
                }
            }

            if (!tf || !tf.loadGraphModel || !faceDetection || !faceLandmarksDetection) {
                console.warn("FaceAI: TensorFlow components (tf.loadGraphModel) or models not loaded yet.");
                return;
            }

            await tf.ready();
            if (tf.getBackend() !== "webgl") {
                await tf.setBackend("webgl");
            }

            // Module 1: Face Detection
            const detectorModel = faceDetection.SupportedModels.MediaPipeFaceDetector;
            const detectorConfig = {
                runtime: "tfjs",
                maxFaces: 5,
            };
            this.detector = await faceDetection.createDetector(detectorModel, detectorConfig);

            // Module 2: Face Landmarks Detection
            const landmarksModel = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
            const landmarksConfig = {
                runtime: "tfjs",
                refineLandmarks: true,
                maxFaces: 5,
            };
            this.landmarksDetector = await faceLandmarksDetection.createDetector(landmarksModel, landmarksConfig);

            this.initialized = true;
            console.log("FaceAI: Client-side Models initialized (via CDN)");
        } catch (err) {
            console.error("FaceAI: Error during init:", err);
        }
    }

    async processFrame(video: HTMLVideoElement): Promise<FaceDetectionResult> {
        if (!this.initialized || !this.detector || !this.landmarksDetector) {
            // Try initializing if scripts might have loaded later
            if (!this.initialized) await this.init();
            return { faces: [], landmarks: [] };
        }

        try {
            const [faces, landmarks] = await Promise.all([
                this.detector.estimateFaces(video),
                this.landmarksDetector.estimateFaces(video),
            ]);

            return { faces: faces || [], landmarks: landmarks || [] };
        } catch (err) {
            console.error("FaceAI: Processing failed:", err);
            return { faces: [], landmarks: [] };
        }
    }

    draw(
        ctx: CanvasRenderingContext2D,
        results: FaceDetectionResult,
        width: number,
        height: number
    ) {
        if (typeof window === "undefined") return;
        ctx.clearRect(0, 0, width, height);
        const { faces = [], landmarks = [] } = results;

        if (faces.length === 0 && landmarks.length === 0) return;

        // Draw Face Bounding Boxes
        ctx.strokeStyle = "#10b981"; // Emerald-500
        ctx.lineWidth = 2;
        ctx.fillStyle = "#10b981";
        ctx.font = "10px Inter";

        faces.forEach((face) => {
            if (!face.box) return;
            const { xMin, yMin, width: boxWidth, height: boxHeight } = face.box;
            ctx.strokeRect(xMin, yMin, boxWidth, boxHeight);
            ctx.fillText(
                `Visage (${Math.round((face as any).score * 100)}%)`,
                xMin,
                yMin > 10 ? yMin - 5 : 10
            );
        });

        // Draw Landmarks
        ctx.fillStyle = "#3b82f6"; // Blue-500
        landmarks.forEach((face) => {
            if (!face.keypoints) return;
            face.keypoints.forEach((keypoint: any) => {
                ctx.beginPath();
                ctx.arc(keypoint.x, keypoint.y, 1, 0, 2 * Math.PI);
                ctx.fill();
            });
        });
    }
}

export const faceAI = new FaceAI();
