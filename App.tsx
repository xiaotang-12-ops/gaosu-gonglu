import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { VehicleCard } from './components/VehicleCard';
import { VehicleTable } from './components/VehicleTable';
import { TrackingTimeline } from './components/TrackingTimeline';
import { analyzeVehicleImage } from './services/geminiService';
import { generateSimulatedTrackingHistory, getRandomGantry } from './services/trackingUtils';
import { AppState, VehicleFeature, TrackingRecord } from './types';
import { Upload, Loader2, AlertCircle, Camera, Sparkles, Zap, LayoutList, LayoutGrid } from 'lucide-react';

const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>(AppState.IDLE);
    const [vehicles, setVehicles] = useState<VehicleFeature[]>([]);
    const [trackingRecords, setTrackingRecords] = useState<TrackingRecord[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentVehicleIndex, setCurrentVehicleIndex] = useState(0);
    const [processedCount, setProcessedCount] = useState(0);
    const [totalFiles, setTotalFiles] = useState(0);
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

    // Handle batch image upload
    const handleImageUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setError(null);
        setAppState(AppState.UPLOADING);
        setTotalFiles(files.length);
        setProcessedCount(0);
        setVehicles([]);
        setTrackingRecords([]);

        const newVehicles: VehicleFeature[] = [];
        const newRecords: TrackingRecord[] = [];

        try {
            setAppState(AppState.ANALYZING);

            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                // Convert to base64
                const base64Image = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target?.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });

                try {
                    // Get a random gantry for demo
                    const gantry = getRandomGantry();

                    // Analyze vehicle with Gemini
                    const vehicleData = await analyzeVehicleImage(
                        base64Image,
                        gantry.id,
                        gantry.name
                    );

                    newVehicles.push(vehicleData);

                    // Generate simulated tracking history
                    const history = generateSimulatedTrackingHistory(vehicleData.id, 5);
                    newRecords.push(...history);

                    setProcessedCount(prev => prev + 1);
                } catch (err: any) {
                    console.error(`Analysis error for file ${file.name}:`, err);
                    // Continue processing other files
                }
            }

            if (newVehicles.length > 0) {
                setVehicles(newVehicles);
                setTrackingRecords(newRecords);
                setAppState(AppState.SUCCESS);
            } else {
                setError('所有图片分析失败，请检查 API Key 或图片质量');
                setAppState(AppState.ERROR);
            }

        } catch (err: any) {
            setError(err.message || '处理失败');
            setAppState(AppState.ERROR);
        }
    }, []);

    // Reset state
    const handleReset = useCallback(() => {
        setAppState(AppState.IDLE);
        setVehicles([]);
        setTrackingRecords([]);
        setError(null);
        setProcessedCount(0);
        setTotalFiles(0);
        setCurrentVehicleIndex(0);
    }, []);

    const currentVehicle = vehicles[currentVehicleIndex];
    const currentVehicleRecords = trackingRecords.filter(r => r.vehicleId === currentVehicle?.id);

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col">
            <Header />

            <main className="flex-1 max-w-7xl mx-auto w-full p-6">

                {/* Upload Section - Always visible when IDLE */}
                {appState === AppState.IDLE && (
                    <div className="flex flex-col items-center justify-center min-h-[60vh]">
                        <div className="gradient-border p-8 rounded-2xl max-w-lg w-full text-center">
                            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
                                <Camera className="w-10 h-10 text-white" />
                            </div>

                            <h2 className="text-2xl font-bold text-white mb-2">
                                上传门架摄像头图像
                            </h2>
                            <p className="text-slate-400 mb-6">
                                AI 将自动识别车辆特征、分割关键部位并生成追踪时间线
                            </p>

                            <label className="block">
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                                <div className="cursor-pointer px-6 py-4 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2">
                                    <Upload className="w-5 h-5" />
                                    选择图片上传 (支持批量)
                                </div>
                            </label>

                            <p className="text-xs text-slate-500 mt-4">
                                支持 JPG、PNG 格式 · 推荐使用高清车辆正面照片
                            </p>
                        </div>

                        {/* Demo hint */}
                        <div className="mt-8 flex items-center gap-2 text-slate-500 text-sm">
                            <Sparkles className="w-4 h-4" />
                            <span>使用 火山Hi-Agent 进行智能分析与图像分割</span>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {(appState === AppState.UPLOADING || appState === AppState.ANALYZING) && (
                    <div className="flex flex-col items-center justify-center min-h-[60vh]">
                        <div className="glass rounded-2xl p-8 max-w-md w-full text-center">
                            <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />

                            <h3 className="text-lg font-semibold text-white mb-2">
                                {appState === AppState.UPLOADING ? '正在读取文件...' : `正在分析车辆特征 (${processedCount}/${totalFiles})...`}
                            </h3>
                            <p className="text-slate-400 text-sm">
                                AI 正在识别车型、颜色、轮毂，并进行图像分割
                            </p>

                            {/* Progress bar */}
                            {totalFiles > 0 && (
                                <div className="mt-4 w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-blue-500 h-full transition-all duration-300"
                                        style={{ width: `${(processedCount / totalFiles) * 100}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Error State */}
                {appState === AppState.ERROR && (
                    <div className="flex flex-col items-center justify-center min-h-[60vh]">
                        <div className="glass rounded-2xl p-8 max-w-md w-full text-center border border-red-500/30">
                            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />

                            <h3 className="text-lg font-semibold text-white mb-2">分析失败</h3>
                            <p className="text-red-400 text-sm mb-6">{error}</p>

                            <button
                                onClick={handleReset}
                                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-white font-medium transition-all"
                            >
                                重新上传
                            </button>
                        </div>
                    </div>
                )}

                {/* Success State - Show Results */}
                {appState === AppState.SUCCESS && vehicles.length > 0 && (
                    <div className="space-y-6">

                        {/* Top Controls */}
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <LayoutList className="w-5 h-5 text-blue-400" />
                                识别结果 ({vehicles.length})
                            </h2>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={handleReset}
                                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 text-sm font-medium transition-all flex items-center gap-2"
                                >
                                    <Upload className="w-4 h-4" />
                                    新上传
                                </button>
                            </div>
                        </div>

                        {/* Vehicle Table (Always visible for batch overview) */}
                        <VehicleTable
                            vehicles={vehicles}
                            selectedIndex={currentVehicleIndex}
                            onSelectVehicle={setCurrentVehicleIndex}
                        />

                        {/* Detailed View (Split Layout) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                            {/* Left: Vehicle Details */}
                            <div className="lg:col-span-8">
                                {currentVehicle && <VehicleCard vehicle={currentVehicle} />}
                            </div>

                            {/* Right: Tracking Timeline */}
                            <div className="lg:col-span-4">
                                <TrackingTimeline records={currentVehicleRecords} />
                            </div>
                        </div>
                    </div>
                )}

            </main>

            {/* Footer */}
            <footer className="text-center py-6 text-xs text-slate-600 border-t border-slate-800/50 mt-auto">
                <div className="flex flex-col items-center gap-2">
                    <p>福建省高速集团 · 车辆追踪系统 Demo · {new Date().getFullYear()}</p>
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-800/50 rounded-full border border-slate-700/50">
                        <Zap className="w-3 h-3 text-orange-500" />
                        <span className="text-slate-500">底层智能体能力由 <span className="text-slate-300 font-medium">火山hiagent</span> 提供</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default App;
