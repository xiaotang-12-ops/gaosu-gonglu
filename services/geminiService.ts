import { VehicleFeature, CroppedFeatureImage } from "../types";

// Helper to correctly parse base64 mime type and data
const getInlineData = (base64String: string) => {
    if (base64String.includes(',')) {
        const [header, data] = base64String.split(',');
        const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
        return { mimeType, data };
    }
    return { mimeType: 'image/png', data: base64String };
};

// Ensure base64 has data URI prefix
const ensureDataUrl = (base64Image: string): string => {
    if (!base64Image || typeof base64Image !== 'string') return '';
    if (base64Image.startsWith('data:')) return base64Image;
    if (base64Image.startsWith('/9j/')) return `data:image/jpeg;base64,${base64Image}`;
    if (base64Image.startsWith('iVBOR')) return `data:image/png;base64,${base64Image}`;
    return `data:image/png;base64,${base64Image}`;
};

// Compress images
const compressImage = (base64Str: string, maxWidth = 1024, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
        if (!base64Str || typeof base64Str !== 'string') {
            resolve(base64Str);
            return;
        }
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
            } else {
                if (height > maxWidth) {
                    width = Math.round((width * maxWidth) / height);
                    height = maxWidth;
                }
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            } else {
                resolve(base64Str);
            }
        };
        img.onerror = () => resolve(base64Str);
        img.src = base64Str;
    });
};

// Crop image based on box_2d [ymin, xmin, ymax, xmax] (0-1000 scale)
export const cropImagePart = async (
    base64Image: string,
    box_2d: number[]
): Promise<string> => {
    return new Promise((resolve, reject) => {
        if (!box_2d || box_2d.length !== 4) {
            resolve("");
            return;
        }

        const dataUrl = ensureDataUrl(base64Image);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const [ymin, xmin, ymax, xmax] = box_2d;

                // Add 5% padding
                const boxWidth = xmax - xmin;
                const boxHeight = ymax - ymin;
                const padX = boxWidth * 0.05;
                const padY = boxHeight * 0.05;

                const cropYmin = Math.max(0, ymin - padY);
                const cropXmin = Math.max(0, xmin - padX);
                const cropYmax = Math.min(1000, ymax + padY);
                const cropXmax = Math.min(1000, xmax + padX);

                const x = (cropXmin / 1000) * img.width;
                const y = (cropYmin / 1000) * img.height;
                const w = ((cropXmax - cropXmin) / 1000) * img.width;
                const h = ((cropYmax - cropYmin) / 1000) * img.height;

                if (w <= 0 || h <= 0) {
                    resolve("");
                    return;
                }

                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error("Could not get canvas context"));
                    return;
                }

                ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
                resolve(canvas.toDataURL('image/png'));
            } catch (e) {
                reject(e);
            }
        };
        img.onerror = () => reject(new Error("Failed to load image for cropping"));
        img.src = dataUrl;
    });
};

// Retry wrapper
async function withRetry<T>(operation: () => Promise<T>, retries = 2, delay = 2000): Promise<T> {
    let lastError: any;
    for (let i = 0; i <= retries; i++) {
        try {
            return await operation();
        } catch (error: any) {
            lastError = error;
            console.warn(`Attempt ${i + 1} failed:`, error);
            if (i < retries) {
                await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
            }
        }
    }
    throw lastError;
}

const cleanJson = (text: string) => {
    let clean = text.replace(/```json/g, '').replace(/```/g, '');
    const firstOpen = clean.indexOf('{');
    const lastClose = clean.lastIndexOf('}');

    if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
        clean = clean.substring(firstOpen, lastClose + 1);
    }

    return clean.trim();
};

const repairJson = (jsonString: string): string => {
    try {
        let repaired = jsonString.replace(/}(\s*){/g, '},$1{');
        repaired = repaired.replace(/"\s*\n\s*"/g, '",\n"');
        repaired = repaired.replace(/,(\s*[}\]])/g, '$1');
        return repaired;
    } catch (e) {
        return jsonString;
    }
};

const ensureArray = (item: any): string[] => {
    if (!item) return [];
    if (Array.isArray(item)) {
        return item.map(String).filter(s => s && s.toLowerCase() !== 'none' && s.toLowerCase() !== '无');
    }
    if (typeof item === 'string') {
        if (item.toLowerCase() === 'none' || item.toLowerCase() === 'null' || item === '无') return [];
        return [item];
    }
    return [];
};

// OpenRouter API call
const callOpenRouter = async (messages: any[], model: string = "google/gemini-3-flash-preview") => {
    const apiKey = (process.env as any).GEMINI_API_KEY || (process.env as any).API_KEY;
    if (!apiKey) throw new Error("API Key not found. Please set GEMINI_API_KEY in .env.local");

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Vehicle Tracking Demo",
        },
        body: JSON.stringify({
            model: model,
            messages: messages,
        })
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`OpenRouter API Error: ${response.status} - ${err}`);
    }

    const json = await response.json();
    return json.choices[0].message.content;
};

// 套牌稽查指纹分析 Prompt
const FORENSIC_ANALYSIS_PROMPT = `你是一位高速公路车辆稽查专家，专门负责**识别套牌车**。

**任务**: 像法医一样分析车辆图像，提取**不可复制的唯一特征指纹**。
**核心逻辑**: 即使两辆车是同款同色同牌照，它们的**内饰摆件、车身瑕疵、贴纸和驾驶员特征**绝对不同。这些就是"车辆指纹"。

**请提取以下 4 类关键指纹**:

1. **车内私有特征 (Interior Fingerprints) - 最强证据**:
   - **挂件**: 后视镜挂件 (如: 佛珠/平安符/玩偶) - 描述颜色和形状
   - **仪表台**: 纸巾盒、香水座、摆件、手机支架
   - **座椅**: 座椅套/坐垫的颜色和纹理
   - **遮阳板**: 主副驾遮阳板是否放下
   - **年检标**: 前挡风玻璃贴纸的数量和位置

2. **车身瑕疵与个性化 (Exterior Fingerprints)**:
   - **瑕疵**: 明显的划痕、凹陷、掉漆 (描述位置)
   - **贴纸**: 车尾/车窗的个性贴纸 (如: "新手"、车友会标)
   - **改装**: 轮毂样式(是否改过)、尾翼、包围
   - **污渍**: 车身明显的泥点或污渍分布

3. **驾驶员特征 (Driver Biometrics)**:
   - **面部**: 是否戴眼镜/墨镜/口罩
   - **衣着**: 衣服颜色、类型、图案
   - **动作**: 打电话、抽烟、手势

4. **硬件配置比对 (Hardware Verification)**:
   - **天窗**: 全景/小天窗/无 (防止低配套高配)
   - **轮毂**: 样式和尺寸
   - **雷达**: 是否有雷达探头

**关键任务 - 图像分割坐标 (box_2d)**:
请尽可能多地提供以下**指纹点**的 [ymin, xmin, ymax, xmax] 坐标 (0-1000):
- fingerprint_pendant (挂件特写 - 重点)
- fingerprint_dashboard (仪表台物品 - 重点)
- fingerprint_sticker (贴纸/年检标)
- fingerprint_scratch (划痕/瑕疵)
- fingerprint_driver (驾驶员特写)
- fingerprint_grill (格栅特征)
- fingerprint_rim (轮毂特征)

**输出格式** (JSON):
{
  "vehicleType": "string",
  "brand": "string",
  "model": "string",
  "year": "string",
  "color": "string",
  "plateColor": "string",
  "confidence": 0.0-1.0,
  "fingerprints": {
    "interior": {
      "pendant": "string",
      "dashboardItems": ["string"],
      "seatCushion": "string",
      "sunVisor": "string",
      "inspectionStickers": ["string"]
    },
    "exterior": {
      "scratches": ["string"],
      "dents": ["string"],
      "stickers": ["string"],
      "modifications": ["string"],
      "dirt": "string"
    }
  },
  "driver": {
    "visible": boolean,
    "faceFeature": "string",
    "clothing": "string",
    "action": "string",
    "gender": "string",
    "age": "string"
  },
  "hardware": {
    "roofType": "string",
    "grill": "string",
    "rims": "string",
    "lights": "string",
    "sensorLayout": "string"
  },
  "parts_coordinates": [
    { "name": "挂件特写", "key": "fingerprint_pendant", "box_2d": [...] },
    ...
  ]
}
`;

export const analyzeVehicleImage = async (
    base64Image: string,
    gantryId: string,
    gantryLocation: string
): Promise<VehicleFeature> => {
    // Compress image
    const compressedImage = await compressImage(base64Image);
    const dataUri = ensureDataUrl(compressedImage);

    try {
        const text = await withRetry<string>(() => callOpenRouter([
            {
                role: "user",
                content: [
                    { type: "text", text: FORENSIC_ANALYSIS_PROMPT },
                    { type: "image_url", image_url: { url: dataUri } }
                ]
            }
        ], "google/gemini-3-flash-preview"));

        let cleanedText = cleanJson(text || "{}");
        let parsed;

        try {
            parsed = JSON.parse(cleanedText);
        } catch (e) {
            console.warn("JSON Parse Error. Attempting repair...", e);
            cleanedText = repairJson(cleanedText);
            try {
                parsed = JSON.parse(cleanedText);
            } catch (e2) {
                console.error("JSON Repair failed.", e2);
                throw new Error("Failed to parse vehicle analysis response");
            }
        }

        // Process cropped images
        const croppedImages: CroppedFeatureImage[] = [];
        if (parsed.parts_coordinates && Array.isArray(parsed.parts_coordinates)) {
            for (const part of parsed.parts_coordinates) {
                if (part.box_2d && part.box_2d.length === 4) {
                    try {
                        const croppedBase64 = await cropImagePart(base64Image, part.box_2d);
                        if (croppedBase64) {
                            croppedImages.push({
                                id: `crop-${Date.now()}-${part.key}`,
                                name: part.name,
                                category: part.key,
                                image: croppedBase64,
                                description: part.name,
                                box_2d: part.box_2d
                            });
                        }
                    } catch (e) {
                        console.warn(`Failed to crop ${part.name}:`, e);
                    }
                }
            }
        }

        const now = new Date();
        const vehicleFeature: VehicleFeature = {
            id: `vehicle-${Date.now()}`,
            imageBase64: base64Image,
            timestamp: now.toISOString(),
            gantryId: gantryId,
            gantryLocation: gantryLocation,

            vehicleType: parsed.vehicleType || "未知",
            brand: parsed.brand,
            model: parsed.model,
            year: parsed.year,
            color: parsed.color || "未知",
            plateColor: parsed.plateColor,
            confidence: parsed.confidence || 0.8,

            fingerprints: {
                interior: {
                    pendant: parsed.fingerprints?.interior?.pendant || "无",
                    dashboardItems: ensureArray(parsed.fingerprints?.interior?.dashboardItems),
                    seatCushion: parsed.fingerprints?.interior?.seatCushion || "原厂",
                    sunVisor: parsed.fingerprints?.interior?.sunVisor || "收起",
                    inspectionStickers: ensureArray(parsed.fingerprints?.interior?.inspectionStickers),
                },
                exterior: {
                    scratches: ensureArray(parsed.fingerprints?.exterior?.scratches),
                    dents: ensureArray(parsed.fingerprints?.exterior?.dents),
                    stickers: ensureArray(parsed.fingerprints?.exterior?.stickers),
                    modifications: ensureArray(parsed.fingerprints?.exterior?.modifications),
                    dirt: parsed.fingerprints?.exterior?.dirt || "无明显污渍",
                }
            },

            driver: {
                visible: parsed.driver?.visible || false,
                faceFeature: parsed.driver?.faceFeature || "未知",
                clothing: parsed.driver?.clothing || "未知",
                action: parsed.driver?.action || "正常驾驶",
                gender: parsed.driver?.gender,
                age: parsed.driver?.age,
            },

            hardware: {
                roofType: parsed.hardware?.roofType || "未知",
                grill: parsed.hardware?.grill || "未知",
                rims: parsed.hardware?.rims || "未知",
                lights: parsed.hardware?.lights || "未知",
                sensorLayout: parsed.hardware?.sensorLayout || "未知",
            },

            croppedImages: croppedImages,
            rawResponse: text,
        };

        return vehicleFeature;

    } catch (error) {
        console.error("Vehicle Analysis Failed:", error);
        throw error;
    }
};
