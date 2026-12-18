/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AttiyaHeader } from './components/AttiyaHeader';
import { ChatInterface } from './components/ChatInterface';
import { SelfRepairModal } from './components/SelfRepairModal';
import { TestsModal } from './components/TestsModal';

export default function App() {
  const [isRepairModalOpen, setIsRepairModalOpen] = useState(false);
  const [isTestsModalOpen, setIsTestsModalOpen] = useState(false);
  const [qwenStatus, setQwenStatus] = useState<'connected' | 'fallback' | 'checking'>('checking');
  
  const endpointUrl = 'http://127.0.0.1:18082';

  // Check local Qwen3 connectivity on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        const res = await fetch(`${endpointUrl}/v1/models`, {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          setQwenStatus('connected');
        } else {
          setQwenStatus('fallback');
        }
      } catch {
        setQwenStatus('fallback');
      }
    };
    checkConnection();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none sm:select-text">
      
      {/* Header with Identity "المستشار عطيه — العقل المدني المصري" */}
      <AttiyaHeader
        onOpenRepairModal={() => setIsRepairModalOpen(true)}
        onOpenTestsModal={() => setIsTestsModalOpen(true)}
        qwenStatus={qwenStatus}
      />

      {/* Main Chat & Civil Intelligence Workspace */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <ChatInterface />
      </main>

      {/* Modals */}
      <SelfRepairModal
        isOpen={isRepairModalOpen}
        onClose={() => setIsRepairModalOpen(false)}
      />

      <TestsModal
        isOpen={isTestsModalOpen}
        onClose={() => setIsTestsModalOpen(false)}
      />

    </div>
  );
}
