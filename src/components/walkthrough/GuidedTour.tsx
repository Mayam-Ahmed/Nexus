import React, { useState } from 'react';
import { Map } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const GuidedTour: React.FC<{ run?: boolean; onFinish?: () => void }> = () => null;

export const RestartTourButton: React.FC = () => {
  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg">
      <Map size={16} />
      <span>Platform tour available in sidebar Help section</span>
    </div>
  );
};
