import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
    return <div className={`bg-gray-200 rounded animate-pulse ${className}`} />;
};

export const ProductCardSkeleton: React.FC = () => {
    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <Skeleton className="h-64 w-full" />
            <div className="p-4">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-6 w-3/4 mt-2" />
                <Skeleton className="h-8 w-1/2 mt-4" />
            </div>
        </div>
    );
};

export const ProductDetailSkeleton: React.FC = () => {
    return (
        <div className="container mx-auto px-4 md:px-6 py-12">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
                {/* Image Gallery Skeleton */}
                <div>
                    <Skeleton className="aspect-square w-full rounded-lg mb-4" />
                    <div className="grid grid-cols-4 gap-4">
                        <Skeleton className="aspect-square w-full rounded-md" />
                        <Skeleton className="aspect-square w-full rounded-md" />
                        <Skeleton className="aspect-square w-full rounded-md" />
                        <Skeleton className="aspect-square w-full rounded-md" />
                    </div>
                </div>
                {/* Product Info Skeleton */}
                <div>
                    <Skeleton className="h-4 w-1/4 mb-2" />
                    <Skeleton className="h-10 w-full mb-4" />
                    <Skeleton className="h-10 w-1/3 mb-6" />
                    <Skeleton className="h-24 w-full mb-6" />
                    <Skeleton className="h-12 w-3/4 mb-8" />
                    <div className="flex gap-4">
                        <Skeleton className="h-12 flex-1 rounded-md" />
                        <Skeleton className="h-12 w-36 rounded-md" />
                    </div>
                </div>
            </div>
        </div>
    );
};