import React from 'react';
import { VehicleFeature, CroppedFeatureImage } from '../types';
import { Car, Fingerprint, Search, AlertTriangle, User, Box, ShieldAlert, ScanLine } from 'lucide-react';

interface VehicleCardProps {
    vehicle: VehicleFeature;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle }) => {
    const confidencePercent = Math.round(vehicle.confidence * 100);

    // Safe accessors for arrays to prevent crashes if data is malformed
    const stickers = Array.isArray(vehicle.fingerprints.exterior.stickers) ? vehicle.fingerprints.exterior.stickers : [];
    const inspectionStickers = Array.isArray(vehicle.fingerprints.interior.inspectionStickers) ? vehicle.fingerprints.interior.inspectionStickers : [];
    const allStickers = [...stickers, ...inspectionStickers];

    const scratches = Array.isArray(vehicle.fingerprints.exterior.scratches) ? vehicle.fingerprints.exterior.scratches : [];
    const dents = Array.isArray(vehicle.fingerprints.exterior.dents) ? vehicle.fingerprints.exterior.dents : [];
    const dirt = vehicle.fingerprints.exterior.dirt;
    const allImperfections = [...scratches, ...dents, dirt].filter(x => x && x !== '无明显污渍');

    const modifications = Array.isArray(vehicle.fingerprints.exterior.modifications) ? vehicle.fingerprints.exterior.modifications : [];
    
    const dashboardItems = Array.isArray(vehicle.fingerprints.interior.dashboardItems) ? vehicle.fingerprints.interior.dashboardItems : [];

    return (
        <div className="glass rounded-2xl p-6 hover-lift space-y-6 border border-slate-700/50">
            {/* Header - Forensic Style */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-lg bg-slate-900 border border-slate-700">
                        <Fingerprint className="w-8 h-8 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="font-bold text-xl text-white flex items-center gap-2">
                            {vehicle.brand} {vehicle.model}
                            <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-xs rounded border border-slate-700">
                                {vehicle.year}款
                            </span>
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-slate-400 mt-1">
                            <span className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                {vehicle.color}
                            </span>
                            <span className="text-slate-600">|</span>
                            <span>{vehicle.plateColor}牌</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="flex flex-col items-end">
                        <span className="text-xs text-slate-500 uppercase tracking-wider">特征置信度</span>
                        <span className="text-2xl font-bold text-emerald-400">{confidencePercent}%</span>
                    </div>
                </div>
            </div>

            {/* Main Image with Analysis Overlay */}
            {vehicle.imageBase64 && (
                <div className="rounded-xl overflow-hidden border border-slate-700 shadow-2xl relative group">
                    <img
                        src={vehicle.imageBase64}
                        alt="Vehicle"
                        className="w-full h-64 object-cover filter contrast-110"
                    />
                    <div className="absolute inset-0 bg-scanline pointer-events-none opacity-20"></div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
                        <div className="flex items-center gap-2 text-blue-300 text-sm font-mono">
                            <ScanLine className="w-4 h-4 animate-pulse" />
                            <span>正在扫描唯一特征指纹...</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Fingerprint Evidence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* 1. Interior Fingerprints (Strongest Evidence) */}
                <div className="bg-slate-800/40 rounded-xl p-4 border border-blue-500/30 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                        <Box className="w-16 h-16" />
                    </div>
                    <h4 className="text-sm font-bold text-blue-300 mb-3 flex items-center gap-2">
                        <Search className="w-4 h-4" />
                        车内私有特征 (强指纹)
                    </h4>
                    <ul className="space-y-3 text-xs">
                        <li className="flex flex-col gap-1">
                            <span className="text-slate-500">后视镜挂件</span>
                            <span className={`font-medium ${vehicle.fingerprints.interior.pendant !== '无' ? 'text-white bg-blue-500/20 px-2 py-1 rounded border border-blue-500/30' : 'text-slate-400'}`}>
                                {vehicle.fingerprints.interior.pendant}
                            </span>
                        </li>
                        <li className="flex flex-col gap-1">
                            <span className="text-slate-500">仪表台物品</span>
                            <div className="flex flex-wrap gap-1">
                                {dashboardItems.length > 0 ? (
                                    dashboardItems.map((item, i) => (
                                        <span key={i} className="text-slate-300 bg-slate-700/50 px-2 py-0.5 rounded border border-slate-600">
                                            {item}
                                        </span>
                                    ))
                                ) : <span className="text-slate-500">空置</span>}
                            </div>
                        </li>
                        <li className="grid grid-cols-2 gap-2">
                            <div>
                                <span className="text-slate-500 block mb-0.5">座椅/坐垫</span>
                                <span className="text-slate-300">{vehicle.fingerprints.interior.seatCushion}</span>
                            </div>
                            <div>
                                <span className="text-slate-500 block mb-0.5">遮阳板</span>
                                <span className="text-slate-300">{vehicle.fingerprints.interior.sunVisor}</span>
                            </div>
                        </li>
                    </ul>
                </div>

                {/* 2. Exterior Imperfections (Unique ID) */}
                <div className="bg-slate-800/40 rounded-xl p-4 border border-orange-500/30 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                        <AlertTriangle className="w-16 h-16" />
                    </div>
                    <h4 className="text-sm font-bold text-orange-300 mb-3 flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        车身瑕疵与个性化
                    </h4>
                    <ul className="space-y-3 text-xs">
                        <li className="flex flex-col gap-1">
                            <span className="text-slate-500">个性贴纸/年检标</span>
                            <div className="flex flex-wrap gap-1">
                                {allStickers.length > 0 ? (
                                    allStickers.map((s, i) => (
                                        <span key={i} className="text-orange-200 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                                            {s}
                                        </span>
                                    ))
                                ) : <span className="text-slate-500">无明显贴纸</span>}
                            </div>
                        </li>
                        <li className="flex flex-col gap-1">
                            <span className="text-slate-500">划痕/凹陷/污渍</span>
                            <div className="flex flex-wrap gap-1">
                                {allImperfections.length > 0 ? (
                                    allImperfections.map((d, i) => (
                                        <span key={i} className="text-slate-300 bg-slate-700/50 px-2 py-0.5 rounded border border-slate-600">
                                            {d}
                                        </span>
                                    ))
                                ) : <span className="text-slate-500">车况良好，无明显瑕疵</span>}
                            </div>
                        </li>
                        <li className="flex flex-col gap-1">
                            <span className="text-slate-500">改装项目</span>
                            <span className="text-slate-300">
                                {modifications.length > 0 ? modifications.join(', ') : '原厂状态'}
                            </span>
                        </li>
                    </ul>
                </div>

                {/* 3. Driver Biometrics */}
                <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
                    <h4 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        驾驶员特征 (辅助比对)
                    </h4>
                    <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                        <div>
                            <span className="text-slate-500 block">状态</span>
                            <span className={vehicle.driver.visible ? 'text-green-400' : 'text-slate-500'}>
                                {vehicle.driver.visible ? '可见' : '不可见'}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-500 block">性别/年龄</span>
                            <span className="text-slate-300">{vehicle.driver.gender || '-'} / {vehicle.driver.age || '-'}</span>
                        </div>
                        <div className="col-span-2">
                            <span className="text-slate-500 block">面部特征</span>
                            <span className="text-slate-300">{vehicle.driver.faceFeature}</span>
                        </div>
                        <div className="col-span-2">
                            <span className="text-slate-500 block">衣着</span>
                            <span className="text-slate-300">{vehicle.driver.clothing}</span>
                        </div>
                        <div className="col-span-2">
                            <span className="text-slate-500 block">动作</span>
                            <span className="text-slate-300">{vehicle.driver.action}</span>
                        </div>
                    </div>
                </div>

                {/* 4. Hardware Verification */}
                <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
                    <h4 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                        <Car className="w-4 h-4" />
                        硬件配置 (防低配高挂)
                    </h4>
                    <ul className="space-y-2 text-xs">
                        <li className="flex justify-between border-b border-slate-700/50 pb-1">
                            <span className="text-slate-500">天窗类型</span>
                            <span className="text-slate-300">{vehicle.hardware.roofType}</span>
                        </li>
                        <li className="flex justify-between border-b border-slate-700/50 pb-1">
                            <span className="text-slate-500">轮毂样式</span>
                            <span className="text-slate-300">{vehicle.hardware.rims}</span>
                        </li>
                        <li className="flex justify-between border-b border-slate-700/50 pb-1">
                            <span className="text-slate-500">车灯配置</span>
                            <span className="text-slate-300">{vehicle.hardware.lights}</span>
                        </li>
                        <li className="flex justify-between">
                            <span className="text-slate-500">雷达布局</span>
                            <span className="text-slate-300">{vehicle.hardware.sensorLayout}</span>
                        </li>
                    </ul>
                </div>

            </div>

            {/* Cropped Evidence Images */}
            {vehicle.croppedImages && vehicle.croppedImages.length > 0 && (
                <div className="pt-4 border-t border-slate-700/50">
                    <h4 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                        <ScanLine className="w-4 h-4" />
                        指纹特征特写 ({vehicle.croppedImages.length})
                    </h4>
                    <div className="grid grid-cols-4 gap-3">
                        {vehicle.croppedImages.map((img: CroppedFeatureImage) => (
                            <div key={img.id} className="group relative rounded-lg overflow-hidden border border-slate-700 bg-slate-800/50 aspect-square">
                                <img src={img.image} alt={img.name} className="w-full h-full object-cover" />
                                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-[10px] text-white p-1 text-center truncate">
                                    {img.name}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
