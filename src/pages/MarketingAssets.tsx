import React from 'react';
import PromoCard from '../components/marketing/PromoCard';

const MarketingAssets: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold text-gray-900">Marketing Assets</h1>
                    <p className="mt-4 text-gray-600">
                        Official promotional materials and social media graphics for StuLev.
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <PromoCard />
                </div>

                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Placeholders for other assets */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 opacity-60">
                        <div className="h-48 bg-gray-100 rounded-lg mb-4 flex items-center justify-center text-gray-400">
                            Coming Soon
                        </div>
                        <h3 className="font-semibold text-gray-900">Story Template</h3>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 opacity-60">
                        <div className="h-48 bg-gray-100 rounded-lg mb-4 flex items-center justify-center text-gray-400">
                            Coming Soon
                        </div>
                        <h3 className="font-semibold text-gray-900">Banner Ad</h3>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MarketingAssets;
