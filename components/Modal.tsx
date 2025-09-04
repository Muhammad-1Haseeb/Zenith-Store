import React, { Fragment, useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);
  
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  const MotionDiv = motion.div as any;

  return (
    <AnimatePresence>
        {isOpen && (
            <MotionDiv
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" 
                onClick={onClose}
            >
              <MotionDiv
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`relative w-full mx-4 p-6 bg-white rounded-lg shadow-xl ${sizeClasses[size]}`}
                onClick={(e:any) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between">
                  <h3 id="modal-title" className="text-lg font-semibold text-gray-900">{title}</h3>
                  <button onClick={onClose} aria-label="Close modal" className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                    <X size={24} />
                  </button>
                </div>
                <div className="mt-4">
                  {children}
                </div>
              </MotionDiv>
            </MotionDiv>
        )}
    </AnimatePresence>
  );
};

export default Modal;