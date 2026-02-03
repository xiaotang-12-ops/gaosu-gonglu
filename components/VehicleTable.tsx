import React from 'react';
import { VehicleFeature } from '../types';
import { Eye, Fingerprint, AlertTriangle, Search, User } from 'lucide-react';

interface VehicleTableProps {
    vehicles: VehicleFeature[];
    onSelectVehicle: (index: number) => void;
    selectedIndex: number;
}

export const VehicleTable: React.FC<VehicleTableProps> = ({ vehicles, onSelectVehicle, selectedIndex }) => {
    return (
        <div className="glass rounded-2xl overflow-hidden border border-slate-700/50">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-slate-800/80 text-xs uppercase font-semibold text-slate-300">
                        <tr>
                            <th className="px-4 py-3">车辆预览</th>
                            <th className="px-4 py-3">品牌型号</th>
                            <th className="px-4 py-3">唯一指纹 (内饰/挂件)</th>
                            <th className="px-4 py-3">瑕疵与个性化</th>
                            <th className="px-4 py-3">驾驶员特征</th>
                            <th className="px-4 py-3 text-right">置信度</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                        {vehicles.map((v, idx) => (
                            <tr
                                key={v.id}
                                onClick={() => onSelectVehicle(idx)}
                                className={`cursor-pointer transition-colors hover:bg-slate-800/50 ${idx === selectedIndex ? 'bg-blue-900/20' : ''
                                    }`}
                            >
                                <td className="px-4 py-3">
                                    <div className="w-16 h-10 rounded overflow-hidden bg-slate-900 border border-slate-700 relative">
                                        <img src={v.imageBase64} alt="" className="w-full h-full object-cover" />
                                        {v.plateColor && (
                                            <div className={`absolute bottom-0 left-0 right-0 h-1 ${v.plateColor.includes('绿') ? 'bg-emerald-500' :
                                                    v.plateColor.includes('蓝') ? 'bg-blue-500' :
                                                        v.plateColor.includes('黄') ? 'bg-yellow-500' : 'bg-slate-200'
                                                }`} />
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="font-medium text-white">{v.brand} {v.model}</div>
                                    <div className="text-xs text-slate-500">{v.year}款 · {v.color}</div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-col gap-0.5 text-xs">
                                        <div className="flex items-center gap-2">
                                            <Search className={`w-3 h-3 ${v.fingerprints.interior.pendant !== '无' ? 'text-blue-400' : 'text-slate-600'}`} />
                                            <span className={v.fingerprints.interior.pendant !== '无' ? 'text-blue-300 font-medium' : 'text-slate-500'}>
                                                {v.fingerprints.interior.pendant !== '无' ? v.fingerprints.interior.pendant : '无挂件'}
                                            </span>
                                        </div>
                                        {v.fingerprints.interior.dashboardItems.length > 0 && (
                                            <span className="text-slate-400 pl-5 truncate max-w-[150px]">
                                                {v.fingerprints.interior.dashboardItems.join(', ')}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-col gap-0.5 text-xs">
                                        {v.fingerprints.exterior.stickers.length > 0 ? (
                                            <div className="flex items-center gap-2">
                                                <Fingerprint className="w-3 h-3 text-orange-400" />
                                                <span className="text-orange-300">{v.fingerprints.exterior.stickers[0]}</span>
                                            </div>
                                        ) : (
                                            <span className="text-slate-600 pl-5">-</span>
                                        )}
                                        {v.fingerprints.exterior.scratches.length > 0 && (
                                            <div className="flex items-center gap-2 text-slate-400">
                                                <AlertTriangle className="w-3 h-3 text-yellow-500" />
                                                <span>有划痕</span>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-col gap-0.5 text-xs">
                                        <div className="flex items-center gap-1">
                                            <User className="w-3 h-3 text-slate-500" />
                                            <span className="text-slate-400">{v.driver.clothing}</span>
                                        </div>
                                        {v.driver.faceFeature && v.driver.faceFeature !== '未知' && (
                                            <span className="text-slate-500 pl-4">{v.driver.faceFeature}</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium">
                                        {Math.round(v.confidence * 100)}%
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
