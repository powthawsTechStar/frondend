import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, GraduationCap, Shield, Smartphone } from 'lucide-react';

const PromoCard: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center p-8 bg-gray-100 min-h-[600px]">
            <div className="mb-6 text-gray-600 font-medium">Digital Post Preview (1080x1080)</div>

            {/* Instagram/LinkedIn Square Post Container */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative w-[500px] h-[500px] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center justify-between p-12 text-white"
            >
                {/* Background Elements */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
                    <div className="absolute -top-10 -left-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute top-1/2 -right-20 w-80 h-80 bg-blue-400 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-1/3 w-56 h-56 bg-purple-500 rounded-full blur-3xl"></div>
                </div>

                {/* Header */}
                <div className="z-10 text-center space-y-2">
                    <div className="flex items-center justify-center space-x-3 mb-2">
                        <div className="bg-white/20 backdrop-blur-md p-3 rounded-2xl border border-white/30 shadow-lg">
                            <GraduationCap className="h-8 w-8 text-white" />
                        </div>
                        <span className="text-3xl font-bold tracking-tight">StuLev</span>
                    </div>
                    <div className="inline-block px-4 py-1 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 text-xs font-semibold tracking-wider uppercase">
                        Start Your Journey
                    </div>
                </div>

                {/* Central Visual */}
                <div className="z-10 relative flex-1 flex items-center justify-center w-full my-4">
                    {/* Mock Phone UI */}
                    <div className="relative w-48 h-full bg-white rounded-[2rem] shadow-2xl overflow-hidden border-4 border-gray-800 flex flex-col transform -rotate-6 hover:rotate-0 transition-transform duration-500">
                        <div className="bg-gray-800 h-6 w-full flex justify-center items-center">
                            <div className="h-3 w-16 bg-black rounded-full"></div>
                        </div>
                        <div className="flex-1 bg-gray-50 p-3 space-y-3">
                            <div className="flex justify-between items-center">
                                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                    <Smartphone size={16} />
                                </div>
                                <div className="h-2 w-8 bg-gray-200 rounded"></div>
                            </div>
                            <div className="h-20 bg-blue-600 rounded-xl shadow-lg p-2 flex flex-col justify-center text-white">
                                <div className="h-2 w-16 bg-blue-400 rounded mb-2"></div>
                                <div className="h-4 w-24 bg-white/20 rounded"></div>
                            </div>
                            <div className="space-y-2">
                                <div className="h-10 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center px-2">
                                    <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                                        <CheckCircle size={12} className="text-green-600" />
                                    </div>
                                    <div className="ml-2 h-2 w-12 bg-gray-200 rounded"></div>
                                </div>
                                <div className="h-10 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center px-2">
                                    <div className="h-6 w-6 rounded-full bg-orange-100 flex items-center justify-center">
                                        <Calendar size={12} className="text-orange-600" />
                                    </div>
                                    <div className="ml-2 h-2 w-12 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Floating Icons */}
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-10 right-2 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 shadow-xl"
                    >
                        <Shield className="h-8 w-8 text-blue-200" />
                    </motion.div>
                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                        className="absolute bottom-10 left-0 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 shadow-xl"
                    >
                        <CheckCircle className="h-8 w-8 text-green-300" />
                    </motion.div>
                </div>

                {/* Footer/CTA */}
                <div className="z-10 w-full">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold leading-tight mb-2">
                            Smart Leave Management <br />
                            <span className="text-blue-200">Simplified.</span>
                        </h2>
                        <p className="text-blue-100 text-sm opacity-90">
                            For Schools, Colleges & Universities
                        </p>
                    </div>

                    <div className="flex justify-between items-center border-t border-white/20 pt-4">
                        <div className="text-sm font-medium">@stulev_app</div>
                        <div className="bg-white text-blue-900 px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
                            Get Started
                        </div>
                    </div>
                </div>
            </motion.div>

            <div className="mt-8 flex gap-4">
                <button className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
                    Download PNG
                </button>
                <button className="px-4 py-2 bg-blue-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700">
                    Copy Link
                </button>
            </div>
        </div>
    );
};

export default PromoCard;
