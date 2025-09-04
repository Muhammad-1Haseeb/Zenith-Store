import React, { useState } from 'react';
import { useGeneralState } from '../../contexts/AppContext';
import { Lead } from '../../types';
import { findLeads, isGeminiAvailable } from '../../services/geminiService';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';
import { Search, Sparkles, Clipboard, AlertTriangle, Users } from 'lucide-react';

const AdminLeadFinderPage: React.FC = () => {
    const { geminiEnabled, geminiMode } = useGeneralState();
    const [businessType, setBusinessType] = useState('small clothing brand');
    const [location, setLocation] = useState('on Instagram');
    const [leads, setLeads] = useState<Lead[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const geminiAvailable = isGeminiAvailable();
    const isAiDisabled = !geminiAvailable || !geminiEnabled || geminiMode === 'Preview Only' || isLoading;

    const handleFindLeads = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!businessType || !location) {
            toast.error("Please fill out both business type and location.");
            return;
        }

        setIsLoading(true);
        setLeads([]);
        try {
            const foundLeads = await findLeads(businessType, location);
            if (foundLeads.length === 0) {
                 toast.success("AI search complete, but no new leads were found for this query.");
            } else {
                toast.success(`Found ${foundLeads.length} potential leads!`);
            }
            setLeads(foundLeads);
        } catch (error) {
            toast.error(`AI search failed: ${(error as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleCopyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`Copied "${text}" to clipboard!`);
    };

    const getAIDisabledReason = () => {
        if (!geminiAvailable) return "Gemini API key not configured.";
        if (!geminiEnabled) return "AI features are disabled in settings.";
        if (geminiMode === 'Preview Only') return "AI features are in Preview Only mode.";
        return "";
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold tracking-tight">AI Lead Finder</h1>
            </div>

             <div className="max-w-4xl mx-auto space-y-8">
                <div className="p-6 bg-white border rounded-lg shadow-sm">
                     <div className="flex items-start gap-4">
                        <div className="bg-gray-800 text-white p-3 rounded-lg">
                           <Users className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold">Find Your Next Customer</h2>
                            <p className="text-sm text-gray-500 mt-1">Describe the type of business you want to target, and the AI will find potential leads for you.</p>
                        </div>
                    </div>

                    {isAiDisabled && !isLoading && (
                        <div className="mt-4 p-4 rounded-md flex items-center gap-3 bg-yellow-50 text-yellow-800 border border-yellow-200">
                             <AlertTriangle className="h-5 w-5"/>
                             <span className="text-sm font-medium">{getAIDisabledReason()}</span>
                        </div>
                    )}

                    <form onSubmit={handleFindLeads} className="mt-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div>
                                <label htmlFor="businessType" className="block text-sm font-medium text-gray-700">Business Type</label>
                                <input 
                                    id="businessType"
                                    type="text"
                                    value={businessType}
                                    onChange={(e) => setBusinessType(e.target.value)}
                                    placeholder="e.g., handmade jewelry"
                                    className="mt-1 w-full p-2 border rounded-md"
                                />
                            </div>
                             <div>
                                <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location / Platform</label>
                                <input 
                                    id="location"
                                    type="text"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    placeholder="e.g., Brooklyn, NY or on Instagram"
                                    className="mt-1 w-full p-2 border rounded-md"
                                />
                            </div>
                        </div>
                        <Button type="submit" disabled={isAiDisabled}>
                           <Search className="mr-2 h-4 w-4" /> Find Leads
                        </Button>
                    </form>
                </div>
                
                <div className="min-h-[250px]">
                    {isLoading && <div className="flex justify-center items-center h-full"><Spinner /></div>}
                    
                    {!isLoading && leads.length === 0 && (
                        <div className="text-center text-gray-500 py-10">
                            <p>Your generated leads will appear here.</p>
                        </div>
                    )}

                    {!isLoading && leads.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {leads.map((lead, index) => (
                                <div key={index} className="p-4 bg-white border rounded-lg shadow-sm flex flex-col">
                                    <h3 className="font-bold text-gray-900">{lead.businessName}</h3>
                                    <p className="text-sm text-gray-600 my-2 flex-grow">{lead.description}</p>
                                    <div className="mt-auto pt-2 border-t flex justify-between items-center">
                                        <a 
                                            href={`https://instagram.com/${lead.instagramHandle.substring(1)}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-sm font-medium text-blue-600 hover:underline"
                                        >
                                            {lead.instagramHandle}
                                        </a>
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="p-2 h-auto"
                                            onClick={() => handleCopyToClipboard(lead.instagramHandle)}
                                            aria-label="Copy Instagram Handle"
                                        >
                                            <Clipboard size={16}/>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

             </div>
        </div>
    );
};

export default AdminLeadFinderPage;
