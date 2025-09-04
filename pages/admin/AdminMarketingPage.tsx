import React, { useState } from 'react';
import { useProducts, useGeneralState } from '../../contexts/AppContext';
import { Product } from '../../types';
import { generateTweetForProduct, isGeminiAvailable } from '../../services/geminiService';
import Button from '../../components/Button';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';
import { Sparkles, Twitter, Clipboard, Megaphone, AlertTriangle } from 'lucide-react';

const AdminMarketingPage: React.FC = () => {
    const { products } = useProducts();
    const { geminiEnabled, geminiMode } = useGeneralState();
    const [selectedProductId, setSelectedProductId] = useState<string>('');
    const [generatedTweet, setGeneratedTweet] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);

    const geminiAvailable = isGeminiAvailable();
    const isAiDisabled = !geminiAvailable || !geminiEnabled || geminiMode === 'Preview Only' || isLoading;

    const handleGenerateTweet = async () => {
        if (!selectedProductId) {
            toast.error("Please select a product first.");
            return;
        }
        const product = products.find(p => p.id === selectedProductId);
        if (!product) {
            toast.error("Selected product not found.");
            return;
        }

        setIsLoading(true);
        setGeneratedTweet('');
        try {
            const tweet = await generateTweetForProduct(product);
            setGeneratedTweet(tweet);
            toast.success("Tweet generated successfully!");
        } catch (error) {
            toast.error(`AI generation failed: ${(error as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopyToClipboard = () => {
        if (!generatedTweet) return;
        navigator.clipboard.writeText(generatedTweet);
        toast.success("Tweet copied to clipboard!");
    };
    
    const handlePostToTwitter = () => {
        if (!generatedTweet) return;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(generatedTweet)}`;
        window.open(twitterUrl, '_blank');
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
                <h1 className="text-3xl font-bold tracking-tight">AI Marketing Assistant</h1>
            </div>

            <div className="max-w-4xl mx-auto space-y-8">
                <div className="p-6 bg-white border rounded-lg shadow-sm">
                    <div className="flex items-start gap-4">
                        <div className="bg-gray-800 text-white p-3 rounded-lg">
                           <Megaphone className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold">Generate Promotional Content</h2>
                            <p className="text-sm text-gray-500 mt-1">Select a product and let the AI craft a compelling promotional tweet for your social media channels.</p>
                        </div>
                    </div>

                    {isAiDisabled && !isLoading && (
                        <div className="mt-4 p-4 rounded-md flex items-center gap-3 bg-yellow-50 text-yellow-800 border border-yellow-200">
                             <AlertTriangle className="h-5 w-5"/>
                             <span className="text-sm font-medium">{getAIDisabledReason()}</span>
                        </div>
                    )}

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select
                            value={selectedProductId}
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            className="md:col-span-2 w-full p-2 border rounded-md bg-white"
                            disabled={products.length === 0}
                        >
                            <option value="" disabled>
                                {products.length > 0 ? 'Select a product...' : 'No products available'}
                            </option>
                            {products.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                        <Button onClick={handleGenerateTweet} disabled={isAiDisabled || !selectedProductId}>
                           <Sparkles className="mr-2 h-4 w-4" /> Generate Tweet
                        </Button>
                    </div>
                </div>

                <div className="p-6 bg-white border rounded-lg shadow-sm min-h-[250px] flex flex-col justify-center items-center">
                    {isLoading && <Spinner />}
                    {!isLoading && !generatedTweet && (
                        <div className="text-center text-gray-500">
                            <p>Your generated tweet will appear here.</p>
                        </div>
                    )}
                    {!isLoading && generatedTweet && (
                        <div className="w-full">
                            <h3 className="text-lg font-semibold mb-4">Generated Tweet:</h3>
                            <blockquote className="p-4 border-l-4 border-gray-200 bg-gray-50 rounded-r-lg whitespace-pre-wrap font-serif">
                                {generatedTweet}
                            </blockquote>
                            <div className="mt-6 flex justify-end gap-2">
                                <Button variant="secondary" onClick={handleCopyToClipboard}>
                                    <Clipboard className="mr-2 h-4 w-4" /> Copy
                                </Button>
                                <Button onClick={handlePostToTwitter}>
                                    <Twitter className="mr-2 h-4 w-4" /> Post to X
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminMarketingPage;