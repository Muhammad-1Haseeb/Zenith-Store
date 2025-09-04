import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip as LeafletTooltip } from 'react-leaflet';
import { useGeneralState } from '../../contexts/AppContext';
import { OutOfReachAttempt } from '../../types';
import * as api from '../../services/api';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner';

const AdminLogisticsPage: React.FC = () => {
    const { loading: appLoading } = useGeneralState();
    const [attempts, setAttempts] = useState<OutOfReachAttempt[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAttempts = async () => {
            try {
                const data = await api.fetchOutOfReachAttempts();
                setAttempts(data);
            } catch (error) {
                toast.error("Could not load logistics data.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAttempts();
    }, []);

    const center: [number, number] = [37.7749, -122.4194]; // San Francisco

    return (
        <div className="h-full flex flex-col">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Logistics</h1>
                <p className="text-gray-500 mt-1">Visualizing demand beyond your current reach.</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 flex-grow">
                <div className="lg:col-span-2 bg-white p-4 rounded-lg border shadow-sm flex flex-col">
                     <h2 className="text-lg font-semibold mb-2">Demand Heatmap</h2>
                    <p className="text-sm text-gray-500 mb-4">Each point represents a failed delivery check from a potential customer. Overlapping points create "hotspots" of demand.</p>
                    <div className="flex-grow rounded-md overflow-hidden z-0">
                         {(appLoading || isLoading) ? (
                            <div className="flex items-center justify-center h-full"><Spinner /></div>
                         ) : (
                            <MapContainer center={center} zoom={12} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                {attempts.map(attempt => {
                                    const { locationDetails } = attempt;
                                    // Robust type guard to ensure locationDetails is an object with lat/lng numbers
                                    if (
                                        typeof locationDetails === 'object' &&
                                        locationDetails !== null &&
                                        'lat' in locationDetails &&
                                        'lng' in locationDetails &&
                                        typeof (locationDetails as any).lat === 'number' &&
                                        typeof (locationDetails as any).lng === 'number'
                                    ) {
                                        const location = locationDetails as { lat: number; lng: number };
                                        return (
                                            <CircleMarker
                                                key={attempt.id}
                                                center={[location.lat, location.lng]}
                                                radius={10}
                                                pathOptions={{
                                                    color: 'transparent',
                                                    fillColor: '#ef4444', // red-500
                                                    fillOpacity: 0.2,
                                                }}
                                            >
                                                <LeafletTooltip>
                                                    <p><strong>Address:</strong> {attempt.address}</p>
                                                    <p><strong>Attempted:</strong> {new Date(attempt.createdAt).toLocaleString()}</p>
                                                </LeafletTooltip>
                                            </CircleMarker>
                                        );
                                    }
                                    return null; // Don't render marker for invalid or missing data
                                })}
                            </MapContainer>
                         )}
                    </div>
                </div>
                <div className="lg:col-span-1 bg-white p-6 rounded-lg border shadow-sm">
                    <h2 className="text-lg font-semibold mb-2">Expansion Insights</h2>
                    <div className="space-y-4">
                        <div>
                            <p className="text-3xl font-bold">{attempts.length}</p>
                            <p className="text-sm text-gray-500">Total Out-of-Reach Attempts</p>
                        </div>
                         <div className="text-sm p-4 bg-gray-50 rounded-md">
                           <p>Use this data to identify high-demand areas where you should consider expanding your delivery zones or opening a physical location.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogisticsPage;