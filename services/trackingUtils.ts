import { TrackingRecord, GantryInfo } from "../types";

// 模拟的门架数据 (福建省高速公路)
export const GANTRY_DATA: GantryInfo[] = [
    { id: "G1001", name: "福州南站", km: 0, latitude: 26.0745, longitude: 119.2965, direction: "福州→厦门" },
    { id: "G1002", name: "福清出口", km: 18.5, latitude: 25.7211, longitude: 119.3840, direction: "福州→厦门" },
    { id: "G1003", name: "渔溪服务区", km: 32.0, latitude: 25.5932, longitude: 119.3654, direction: "福州→厦门" },
    { id: "G1004", name: "莆田北站", km: 48.0, latitude: 25.4541, longitude: 119.0075, direction: "福州→厦门" },
    { id: "G1005", name: "莆田服务区", km: 58.5, latitude: 25.4189, longitude: 118.9332, direction: "福州→厦门" },
    { id: "G1006", name: "仙游出口", km: 72.0, latitude: 25.3621, longitude: 118.6917, direction: "福州→厦门" },
    { id: "G1007", name: "惠安出口", km: 88.0, latitude: 25.0306, longitude: 118.7969, direction: "福州→厦门" },
    { id: "G1008", name: "泉州北站", km: 100.0, latitude: 24.8742, longitude: 118.6758, direction: "福州→厦门" },
];

// 获取门架信息
export const getGantryInfo = (gantryId: string): GantryInfo | undefined => {
    return GANTRY_DATA.find(g => g.id === gantryId);
};

// 获取随机门架
export const getRandomGantry = (): GantryInfo => {
    const index = Math.floor(Math.random() * GANTRY_DATA.length);
    return GANTRY_DATA[index];
};

// 计算两点之间的距离和时速
export const calculateTrackingMetrics = (
    prevRecord: TrackingRecord | null,
    currentGantry: GantryInfo,
    currentTime: Date
): { speed: number; distanceFromLast: number; timeFromLast: number } => {
    if (!prevRecord) {
        return { speed: 0, distanceFromLast: 0, timeFromLast: 0 };
    }

    const prevGantry = GANTRY_DATA.find(g => g.id === prevRecord.gantryId);
    if (!prevGantry) {
        return { speed: 0, distanceFromLast: 0, timeFromLast: 0 };
    }

    const distanceKm = Math.abs(currentGantry.km - prevGantry.km);
    const prevTime = new Date(prevRecord.timestamp);
    const timeSeconds = (currentTime.getTime() - prevTime.getTime()) / 1000;
    const timeHours = timeSeconds / 3600;

    // 计算平均时速
    const speed = timeHours > 0 ? Math.round(distanceKm / timeHours) : 0;

    return {
        speed: Math.min(speed, 180), // 限制最大显示速度
        distanceFromLast: distanceKm,
        timeFromLast: timeSeconds
    };
};

// 生成模拟的追踪记录序列
export const generateSimulatedTrackingHistory = (
    vehicleId: string,
    numRecords: number = 5
): TrackingRecord[] => {
    const records: TrackingRecord[] = [];
    const baseTime = new Date();

    // 从第一个门架开始
    let currentGantryIndex = 0;

    for (let i = 0; i < numRecords && currentGantryIndex < GANTRY_DATA.length; i++) {
        const gantry = GANTRY_DATA[currentGantryIndex];

        // 计算时间 (模拟正常行驶)
        const minutesAgo = (numRecords - i - 1) * (8 + Math.random() * 4); // 每个门架间隔 8-12 分钟
        const recordTime = new Date(baseTime.getTime() - minutesAgo * 60 * 1000);

        const prevRecord = records.length > 0 ? records[records.length - 1] : null;
        const metrics = calculateTrackingMetrics(prevRecord, gantry, recordTime);

        const record: TrackingRecord = {
            id: `tracking-${vehicleId}-${i}`,
            vehicleId: vehicleId,
            timestamp: recordTime.toISOString(),
            gantryId: gantry.id,
            gantryKm: gantry.km,
            gantryLocation: gantry.name,
            speed: i === 0 ? 95 + Math.floor(Math.random() * 30) : metrics.speed,
            direction: 'forward',
            laneNumber: Math.floor(Math.random() * 3) + 1,
            distanceFromLast: metrics.distanceFromLast,
            timeFromLast: metrics.timeFromLast
        };

        records.push(record);
        currentGantryIndex++;
    }

    return records;
};

// 格式化时间差
export const formatTimeDiff = (seconds: number): string => {
    if (seconds < 60) {
        return `${Math.round(seconds)}秒`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    if (minutes < 60) {
        return remainingSeconds > 0 ? `${minutes}分${remainingSeconds}秒` : `${minutes}分钟`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}小时${remainingMinutes}分钟`;
};

// 格式化时间戳
export const formatTimestamp = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
};
