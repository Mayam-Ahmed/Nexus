import React, { useState } from 'react';
import { HelpCircle, Map, ChevronDown, ChevronUp, Mail, MessageCircle, Book, Video, Calendar, CreditCard, Shield, Phone } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { RestartTourButton } from '../../components/walkthrough/GuidedTour';

const FAQS = [
  { q: 'How do I schedule a meeting?', a: 'Go to Calendar in the sidebar. Add your availability slots and investors/entrepreneurs can send you meeting requests which you can accept or decline.' },
  { q: 'How does the video call feature work?', a: 'Click Video Calls in the sidebar to see your contacts. Click "Video Call" next to any online user to start a call. You can toggle audio/video and share your screen during the call.' },
  { q: 'How do I upload a document for signing?', a: 'Go to Doc Chamber and drag-and-drop your PDF or Word file. Once uploaded, click the pen icon to open the signature pad and draw your e-signature.' },
  { q: 'How do I fund a deal?', a: 'Go to Payments, click Transfer, and enter the entrepreneur\'s name and the amount. The transfer simulates an investor-to-entrepreneur deal funding flow.' },
  { q: 'What is the 2FA login?', a: 'After entering your credentials, you\'ll be prompted for a 6-digit one-time code. In this demo, any 6-digit number is accepted to simulate 2FA verification.' },
  { q: 'Can I restart the guided walkthrough?', a: 'Yes! Click the "Restart Guided Tour" button at the top of this help page to replay the onboarding tour at any time.' },
];

const FEATURES = [
  { icon: <Calendar size={20} className="text-primary-600" />, title: 'Calendar & Scheduling', desc: 'Set availability, send and accept meeting requests, view confirmed meetings.' },
  { icon: <Video size={20} className="text-green-600" />, title: 'Video Calls', desc: 'Start HD video calls with audio/video toggles, screen sharing, and in-call chat.' },
  { icon: <Shield size={20} className="text-purple-600" />, title: 'Document Chamber', desc: 'Upload, preview and e-sign PDF/DOCX contracts with status tracking.' },
  { icon: <CreditCard size={20} className="text-amber-600" />, title: 'Payments', desc: 'Deposit, withdraw, and transfer funds. View full transaction history.' },
  { icon: <MessageCircle size={20} className="text-blue-600" />, title: 'Messaging', desc: 'Direct messaging with investors and entrepreneurs in real-time.' },
  { icon: <Book size={20} className="text-red-600" />, title: 'Deals', desc: 'Track your collaboration requests, deal statuses, and partnership agreements.' },
];

export const HelpPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Help & Support</h1>
        <p className="text-gray-600">Everything you need to get the most out of Business Nexus</p>
      </div>

      {/* Guided Tour Card */}
      <Card className="border-primary-200 bg-gradient-to-r from-primary-50 to-secondary-50">
        <CardBody>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <Map size={24} className="text-primary-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Guided Platform Tour</h3>
                <p className="text-sm text-gray-600">New to Nexus? Take the interactive walkthrough to discover all features.</p>
              </div>
            </div>
            <div className="w-48">
              <RestartTourButton />
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Feature overview */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900">Platform Features</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="mt-0.5 flex-shrink-0">{f.icon}</div>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{f.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <HelpCircle size={18} className="text-primary-600" />
            Frequently Asked Questions
          </h2>
        </CardHeader>
        <CardBody className="space-y-2">
          {FAQS.map((faq, i) => (
            <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition">
                <span className="font-medium text-gray-800 text-sm">{faq.q}</span>
                {openFaq === i ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
              </button>
              {openFaq === i && (
                <div className="px-4 pb-4 text-sm text-gray-600 bg-gray-50 border-t border-gray-100">
                  <p className="pt-3">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </CardBody>
      </Card>

      {/* Contact */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900">Still need help?</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: <Mail size={20} className="text-primary-600" />, title: 'Email Support', desc: 'support@businessnexus.com', sub: 'Typically responds within 24h' },
              { icon: <MessageCircle size={20} className="text-green-600" />, title: 'Live Chat', desc: 'Chat with our team', sub: 'Available 9am–6pm EST' },
              { icon: <Phone size={20} className="text-purple-600" />, title: 'Phone Support', desc: '+1 (800) NEXUS-01', sub: 'Enterprise plans only' },
            ].map((c, i) => (
              <div key={i} className="flex gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="mt-0.5">{c.icon}</div>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{c.title}</p>
                  <p className="text-sm text-gray-700 mt-0.5">{c.desc}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
