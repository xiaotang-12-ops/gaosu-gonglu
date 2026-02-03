// 车辆特征识别类型定义 - 套牌稽查指纹版

export interface CroppedFeatureImage {
    id: string;
    name: string;
    category: string;
    image: string;
    description: string;
    box_2d?: number[];
}

export interface VehicleFeature {
    id: string;
    imageBase64: string;
    timestamp: string;
    gantryId: string;
    gantryLocation: string;

    // 1. 基础比对信息 (用于初筛)
    vehicleType: string;
    brand?: string;
    model?: string;
    year?: string;
    color: string;
    plateColor?: string;
    confidence: number;

    // 2. 唯一性指纹 (Anti-Cloning Fingerprints) - 核心
    // 这些特征极难复制，是判断套牌的关键
    fingerprints: {
        // 2.1 车内私有特征 (Interior Personalization)
        interior: {
            pendant: string;          // 挂件 (如: 平安符/佛珠/玩偶) - 强特征
            dashboardItems: string[]; // 仪表台物品 (如: 纸巾盒/香水/摆件) - 强特征
            seatCushion: string;      // 座椅套/坐垫 (颜色/纹理)
            sunVisor: string;         // 遮阳板状态 (主/副驾)
            inspectionStickers: string[]; // 年检/保险标位置 (旧车特有)
        };

        // 2.2 车身瑕疵与改动 (Exterior Imperfections)
        exterior: {
            scratches: string[];      // 划痕 (位置/形状)
            dents: string[];          // 凹陷
            stickers: string[];       // 个性贴纸 (如: "新手"/车友会标)
            modifications: string[];  // 改装 (轮毂/尾翼/包围)
            dirt: string;             // 污渍分布 (如: 左前杠有泥)
        };
    };

    // 3. 驾驶员特征 (Driver Biometrics)
    // 用于辅助比对 (同车不同人可能是借车，但特征差异大需警惕)
    driver: {
        visible: boolean;
        faceFeature: string;      // 面部特征 (如: 戴眼镜/口罩/胡须)
        clothing: string;         // 衣着 (颜色/类型/图案)
        action: string;           // 动作 (打电话/抽烟)
        gender?: string;
        age?: string;
    };

    // 4. 车辆硬件特征 (Hardware Specs)
    // 用于比对车型是否一致 (如: 低配车套高配牌)
    hardware: {
        roofType: string;         // 天窗类型 (全景/小天窗/无)
        grill: string;            // 格栅样式
        rims: string;             // 轮毂样式
        lights: string;           // 车灯配置 (卤素/LED)
        sensorLayout: string;     // 雷达/摄像头布局
    };

    croppedImages: CroppedFeatureImage[];
    rawResponse?: string;
}

export interface TrackingRecord {
    id: string;
    vehicleId: string;
    timestamp: string;
    gantryId: string;
    gantryKm: number;
    gantryLocation: string;
    vehicleSummary: {
        type: string;
        color: string;
        brand?: string;
    };
    speed?: number;
    direction: 'forward' | 'backward';
    laneNumber?: number;
    distanceFromLast?: number;
    timeFromLast?: number;
}

export interface GantryInfo {
    id: string;
    name: string;
    km: number;
    latitude: number;
    longitude: number;
    direction: string;
}

export enum AppState {
    IDLE = 'IDLE',
    UPLOADING = 'UPLOADING',
    ANALYZING = 'ANALYZING',
    SUCCESS = 'SUCCESS',
    ERROR = 'ERROR'
}
