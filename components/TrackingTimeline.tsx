import React from 'react';
import { TrackingRecord } from '../types';
import { formatTimestamp, formatTimeDiff } from '../services/trackingUtils';
import { MapPin, Clock, Gauge, ArrowRight, Navigation } from 'lucide-react';

interface TrackingTimelineProps {
    records: TrackingRecord[];
}

export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({ records }) => {
    if (records.length === 0) {
        return (
            <div className="glass rounded-2xl p-6 text-center text-slate-400">
                <Navigation className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>暂无追踪记录</p>
            </div>
        );
    }

    return (
        <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold text-lg text-white mb-4 flex items-center gap-2">
                <Navigation className="w-5 h-5 text-blue-400" />
                实时追踪时间线
            </h3>

            <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-emerald-500 to-slate-700" />

                {/* Records */}
                <div className="space-y-4">
                    {records.map((record, index) => (
                        <div key={record.id} className="relative pl-10">
                            {/* Timeline dot */}
                            <div
                                className={`absolute left-2.5 w-3 h-3 rounded-full ${index === records.length - 1
                                        ? 'bg-emerald-500 pulse-glow'
                                        : 'bg-blue-500'
                                    }`}
                            />

                            {/* Card */}
                            <div className={`bg-slate-800/50 rounded-xl p-4 ${index === records.length - 1 ? 'border border-emerald-500/30' : ''
                                }`}>
                                {/* Header */}
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-blue-400" />
                                        <span className="font-medium text-white">{record.gantryLocation}</span>
                                        <span className="text-xs text-slate-500">({record.gantryId})</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-slate-400">
                                        <Clock className="w-3 h-3" />
                                        {formatTimestamp(record.timestamp)}
                                    </div>
                                </div>

                                {/* Metrics */}
                                <div className="grid grid-cols-3 gap-3 mt-3">
                                    {/* Speed */}
                                    <div className="text-center">
                                        <div className="flex items-center justify-center gap-1 text-lg font-bold text-emerald-400">
                                            <Gauge className="w-4 h-4" />
                                            {record.speed}
                                        </div>
                                        <p className="text-xs text-slate-500">km/h</p>
                                    </div>

                                    {/* Distance */}
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-blue-400">
                                            {record.gantryKm.toFixed(1)}
                                        </div>
                                        <p className="text-xs text-slate-500">公里桩</p>
                                    </div>

                                    {/* Lane */}
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-purple-400">
                                            {record.laneNumber}
                                        </div>
                                        <p className="text-xs text-slate-500">车道</p>
                                    </div>
                                </div>

                                {/* Delta info */}
                                {record.distanceFromLast && record.distanceFromLast > 0 && (
                                    <div className="mt-3 pt-3 border-t border-slate-700 flex items-center justify-between text-xs text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <ArrowRight className="w-3 h-3" />
                                            距上一门架 {record.distanceFromLast.toFixed(1)} km
                                        </span>
                                        <span>
                                            耗时 {formatTimeDiff(record.timeFromLast || 0)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
