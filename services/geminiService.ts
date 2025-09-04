import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Product, Lead } from "../types";
import { uploadImage } from "./api";

// This function checks for the API key.
// The key itself MUST come from process.env.API_KEY, which is assumed to be set in the environment.
export const isGeminiAvailable = (): boolean => {
    // Safely check for process and env variables to prevent runtime errors in browser.
    return typeof process !== 'undefined' && process.env && !!process.env.API_KEY;
};

const getAiClient = (): GoogleGenAI | null => {
    if (!isGeminiAvailable()) {
        return null;
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY as string });
};

/**
 * Converts a base64 string into a File object.
 * @param base64 The base64 string (e.g., "data:image/jpeg;base64,...").
 * @param filename The desired filename for the new File.
 * @returns A File object.
 */
const base64ToFile = (base64: string, filename: string): File => {
    const arr = base64.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) throw new Error("Invalid base64 string: MIME type not found.");
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
}


export const generateDescription = async (productName: string, category: string): Promise<string> => {
    const ai = getAiClient();
    if (!ai) {
        throw new Error("Gemini API not available.");
    }
    
    const prompt = `Generate an engaging, punchy e-commerce product description for "${productName}" in the category "${category}". Keep it very short, under 25 words. It must be a single paragraph. Do not use markdown or hashtags.`;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating description:", error);
        throw new Error("Failed to generate description from Gemini.");
    }
};

export const generateTweetForProduct = async (product: Product): Promise<string> => {
    const ai = getAiClient();
    if (!ai) {
        throw new Error("Gemini API not available.");
    }

    const prompt = `Generate a short, engaging promotional tweet for the following product:
    - Name: ${product.name}
    - Category: ${product.category}
    - Description: ${product.description}
    The tweet should be under 280 characters, include 2-3 relevant hashtags (like #fashion, #${product.category.toLowerCase()}), and have a clear call to action. Do not include a URL.`;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
             config: {
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating tweet:", error);
        throw new Error("Failed to generate tweet from Gemini.");
    }
};


export const findLeads = async (businessType: string, location: string): Promise<Lead[]> => {
    const ai = getAiClient();
    if (!ai) {
        throw new Error("Gemini API not available.");
    }

    const prompt = `Find 5 potential business leads for a B2B fashion e-commerce supplier. The target is a "${businessType}" located "${location}". For each lead, provide their business name, a short description of why they are a good fit, and their public Instagram handle.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        leads: {
                            type: Type.ARRAY,
                            description: "An array of 5 potential business leads.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    businessName: {
                                        type: Type.STRING,
                                        description: "The name of the business.",
                                    },
                                    description: {
                                        type: Type.STRING,
                                        description: "A short reason why this is a good lead.",
                                    },
                                    instagramHandle: {
                                        type: Type.STRING,
                                        description: "The business's Instagram handle, starting with '@'.",
                                    },
                                },
                                required: ["businessName", "description", "instagramHandle"],
                            },
                        },
                    },
                    required: ["leads"],
                },
            },
        });

        const jsonStr = response.text.trim();
        const parsed = JSON.parse(jsonStr) as { leads: Lead[] };
        
        if (!parsed.leads) {
            throw new Error("AI returned an invalid or empty leads format.");
        }
        
        return parsed.leads;

    } catch (error) {
        console.error("Error finding leads:", error);
        throw new Error("Failed to find leads from Gemini.");
    }
};

export const generateImages = async (productName: string, category: string): Promise<string[]> => {
    const ai = getAiClient();
    if (!ai) {
        throw new Error("Gemini API not available.");
    }
    
    const prompt = `A photorealistic, high-resolution studio product shot of "${productName}". The product is in the "${category}" category. It should be on a clean, minimalist, neutral background (like light gray or off-white). The lighting should be bright and professional, highlighting the product's details and texture. No people or distracting props.`;

    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 4,
                outputMimeType: 'image/jpeg',
                aspectRatio: '1:1',
            },
        });
        
        const base64Images = response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
        
        // Convert base64 to files and upload them to Supabase Storage
        const uploadPromises = base64Images.map((base64String, index) => {
            const filename = `${productName.replace(/\s+/g, '_')}_${Date.now()}_${index}.jpeg`;
            const file = base64ToFile(base64String, filename);
            return uploadImage(file);
        });

        return Promise.all(uploadPromises);

    } catch (error) {
        console.error("Error generating images:", error);
        throw new Error("Failed to generate and upload images from Gemini.");
    }
};

export const generateSalesForecast = async (historicalData: {date: string, sales: number}[]): Promise<{date: string, forecast: number}[]> => {
    const ai = getAiClient();
    if (!ai) {
        throw new Error("Gemini API not available.");
    }

    const prompt = `Given the following e-commerce sales data for a fashion apparel store, provide a sales forecast for the next 7 days. Assume standard weekly shopping patterns.
    Historical Data: ${JSON.stringify(historicalData)}
    Provide only the forecast for the next 7 days. Dates must be in 'YYYY-MM-DD' format.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        forecast: {
                            type: Type.ARRAY,
                            description: "An array of 7 forecast objects for the next 7 days.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    date: {
                                        type: Type.STRING,
                                        description: "Forecast date in YYYY-MM-DD format.",
                                    },
                                    forecast: {
                                        type: Type.NUMBER,
                                        description: "Forecasted sales amount, rounded to two decimal places.",
                                    },
                                },
                                required: ["date", "forecast"],
                            },
                        },
                    },
                    required: ["forecast"],
                },
            },
        });

        const jsonStr = response.text.trim();
        const parsed = JSON.parse(jsonStr) as { forecast: {date: string, forecast: number}[] };
        
        if (!parsed.forecast || parsed.forecast.length === 0) {
            throw new Error("AI returned an invalid or empty forecast format.");
        }
        
        return parsed.forecast;

    } catch (error) {
        console.error("Error generating sales forecast:", error);
        throw new Error("Failed to generate sales forecast from Gemini.");
    }
};