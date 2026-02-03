import React from 'react';
import { MapPin, Radio } from 'lucide-react';

export const Header: React.FC = () => {
    return (
        <header className="glass sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold gradient-text">福建高速车辆追踪系统</h1>
                        <p className="text-xs text-slate-400">Vehicle Tracking Demo · Powered by Volcano Hi-Agent</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-emerald-400">
                        <Radio className="w-4 h-4 animate-pulse" />
                        <span>系统在线</span>
                    </div>
                    <div className="text-xs text-slate-500">
                        100公里路网 · 8个门架
                    </div>
                </div>
            </div>
        </header>
    );
};
