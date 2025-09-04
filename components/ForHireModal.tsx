
import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { Code, Mail, ArrowRight, Check } from 'lucide-react';

const ForHireModal: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    
    const features = [
        "React & TypeScript Frontend",
        "Supabase Backend (Postgres)",
        "Real-time Data Sync",
        "Offline-First Capability",
        "Full Admin Dashboard",
        "Gemini AI Integration"
    ];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Project Zenith: For Hire & Purchase" size="lg">
            <div className="space-y-6 text-gray-700">
                <p>
                    This world-class e-commerce application was built by <strong>Muhammad Haseeb</strong> to demonstrate modern, resilient, and performant web architecture.
                </p>

                <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-2">Key Features:</h3>
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {features.map(feature => (
                             <li key={feature} className="flex items-center gap-2 text-sm">
                                <Check size={16} className="text-green-600 flex-shrink-0" />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t">
                    {/* Hire Me Section */}
                    <div className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-2">
                             <div className="bg-gray-900 text-white p-2 rounded-full">
                                <Mail size={18} />
                             </div>
                             <h3 className="text-lg font-bold text-gray-900">Hire Me</h3>
                        </div>
                        <p className="text-sm mb-4">
                            Need a custom, high-performance web application like this for your business? Let's talk.
                        </p>
                        <a href="mailto:muhammadhaseeb6126@gmail.com?subject=Project%20Inquiry%3A%20Zenith%20Store%20Portfolio">
                            <Button size="sm" className="w-full">
                                Contact Haseeb <ArrowRight size={16} className="ml-2"/>
                            </Button>
                        </a>
                    </div>

                    {/* Purchase Source Code Section */}
                    <div className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-gray-900 text-white p-2 rounded-full">
                                <Code size={18} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Buy Source Code</h3>
                        </div>
                        <p className="text-sm mb-4">
                            Get the complete source code for this project to kickstart your own e-commerce platform.
                        </p>
                         <a href="mailto:muhammadhaseeb6126@gmail.com?subject=Purchase%20Inquiry%3A%20Zenith%20Store%20Source%20Code">
                            <Button size="sm" variant="secondary" className="w-full">
                                Make an Offer <ArrowRight size={16} className="ml-2"/>
                            </Button>
                        </a>
                    </div>
                </div>

                 <p className="text-center text-xs text-gray-500 pt-4">
                    Take the next step in your digital journey.
                </p>
            </div>
        </Modal>
    );
};

export default ForHireModal;
