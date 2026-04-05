import React, { useState, useRef, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  FileText, Upload, Eye, PenTool, Trash2, Download, 
  CheckCircle, Clock, Edit3, Plus, X, File
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

type DocStatus = 'Draft' | 'In Review' | 'Signed';

interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  status: DocStatus;
  uploadedAt: string;
  parties: string[];
  signed: boolean;
  dataUrl?: string;
}

const STATUS_COLORS: Record<DocStatus, string> = {
  'Draft': 'bg-gray-100 text-gray-700',
  'In Review': 'bg-amber-100 text-amber-700',
  'Signed': 'bg-green-100 text-green-700',
};

const STATUS_ICONS: Record<DocStatus, React.ReactNode> = {
  'Draft': <Edit3 size={14} />,
  'In Review': <Clock size={14} />,
  'Signed': <CheckCircle size={14} />,
};

const INITIAL_DOCS: Document[] = [
  { id: 'd1', name: 'Term Sheet – Series A.pdf', type: 'PDF', size: '245 KB', status: 'In Review', uploadedAt: '2026-03-28', parties: ['Michael Chen', 'Alex Rivera'], signed: false },
  { id: 'd2', name: 'NDA Agreement.pdf', type: 'PDF', size: '128 KB', status: 'Signed', uploadedAt: '2026-03-20', parties: ['Sarah Williams', 'Jessica Park'], signed: true },
  { id: 'd3', name: 'Investment Contract Draft.docx', type: 'DOCX', size: '312 KB', status: 'Draft', uploadedAt: '2026-04-01', parties: ['Michael Chen'], signed: false },
];

// Simple canvas-based signature pad
const SignaturePad: React.FC<{ onSave: (sig: string) => void; onCancel: () => void }> = ({ onSave, onCancel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawing.current = true;
    const ctx = canvas.getContext('2d')!;
    const pos = getPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    const pos = getPos(e, canvas);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDraw = () => { drawing.current = false; };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
  };

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave(canvas.toDataURL());
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <PenTool size={20} className="text-primary-600" /> E-Signature
          </h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <p className="text-sm text-gray-500 mb-3">Draw your signature below</p>
        <div className="border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-gray-50">
          <canvas ref={canvasRef} width={460} height={160}
            className="cursor-crosshair w-full touch-none"
            onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw}
            onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw}
          />
        </div>
        <p className="text-xs text-center text-gray-400 mt-1">Sign above the line</p>
        <div className="flex gap-3 mt-4">
          <Button onClick={save} leftIcon={<CheckCircle size={16} />} className="flex-1">Sign Document</Button>
          <Button variant="outline" onClick={clear} className="flex-1">Clear</Button>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  );
};

export const DocumentChamberPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>(INITIAL_DOCS);
  const [signingDocId, setSigningDocId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [filterStatus, setFilterStatus] = useState<DocStatus | 'All'>('All');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const newDoc: Document = {
          id: `d${Date.now()}`,
          name: file.name,
          type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
          size: `${Math.round(file.size / 1024)} KB`,
          status: 'Draft',
          uploadedAt: new Date().toISOString().split('T')[0],
          parties: [],
          signed: false,
          dataUrl: reader.result as string,
        };
        setDocuments(prev => [newDoc, ...prev]);
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'], 'application/msword': ['.doc', '.docx'] }
  });

  const handleSign = (docId: string, sig: string) => {
    setDocuments(prev => prev.map(d => d.id === docId ? { ...d, signed: true, status: 'Signed' } : d));
    setSigningDocId(null);
  };

  const handleStatusChange = (docId: string, status: DocStatus) => {
    setDocuments(prev => prev.map(d => d.id === docId ? { ...d, status } : d));
  };

  const handleDelete = (docId: string) => {
    setDocuments(prev => prev.filter(d => d.id !== docId));
  };

  const filtered = filterStatus === 'All' ? documents : documents.filter(d => d.status === filterStatus);

  const counts = { Draft: 0, 'In Review': 0, Signed: 0 };
  documents.forEach(d => counts[d.status]++);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Document Chamber</h1>
        <p className="text-gray-600">Manage deals, contracts, and agreements securely</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {(['Draft', 'In Review', 'Signed'] as DocStatus[]).map(status => (
          <Card key={status} className={`cursor-pointer transition-all ${filterStatus === status ? 'ring-2 ring-primary-500' : ''}`}
            onClick={() => setFilterStatus(filterStatus === status ? 'All' : status)}>
            <CardBody className="flex items-center gap-3 py-4">
              <div className={`p-2 rounded-lg ${STATUS_COLORS[status].replace('text-', 'text-').replace('bg-', 'bg-')}`}>
                {STATUS_ICONS[status]}
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{counts[status]}</p>
                <p className="text-sm text-gray-500">{status}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Upload zone */}
      <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
        isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
      }`}>
        <input {...getInputProps()} />
        <Upload size={32} className={`mx-auto mb-3 ${isDragActive ? 'text-primary-600' : 'text-gray-400'}`} />
        <p className="font-medium text-gray-700">{isDragActive ? 'Drop files here...' : 'Drag & drop files here'}</p>
        <p className="text-sm text-gray-500 mt-1">or click to browse • PDF, DOC, DOCX supported</p>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        {(['All', 'Draft', 'In Review', 'Signed'] as const).map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              filterStatus === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>{s}</button>
        ))}
        <span className="ml-auto text-sm text-gray-500">{filtered.length} document{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Documents list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <FileText size={40} className="mx-auto mb-3" />
            <p>No documents found</p>
          </div>
        )}
        {filtered.map(doc => (
          <Card key={doc.id} className="hover:shadow-md transition-shadow">
            <CardBody>
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText size={22} className="text-red-500" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 truncate">{doc.name}</p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[doc.status]}`}>
                      {STATUS_ICONS[doc.status]} {doc.status}
                    </span>
                    {doc.signed && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        <PenTool size={10} /> e-Signed
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                    <span>{doc.type}</span>
                    <span>·</span>
                    <span>{doc.size}</span>
                    <span>·</span>
                    <span>Uploaded {doc.uploadedAt}</span>
                    {doc.parties.length > 0 && <><span>·</span><span>Parties: {doc.parties.join(', ')}</span></>}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <select value={doc.status}
                    onChange={e => handleStatusChange(doc.id, e.target.value as DocStatus)}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white">
                    <option>Draft</option>
                    <option>In Review</option>
                    <option>Signed</option>
                  </select>
                  <button onClick={() => setPreviewDoc(doc)}
                    className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition" title="Preview">
                    <Eye size={18} />
                  </button>
                  {!doc.signed && (
                    <button onClick={() => setSigningDocId(doc.id)}
                      className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition" title="Sign">
                      <PenTool size={18} />
                    </button>
                  )}
                  <button onClick={() => handleDelete(doc.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition" title="Delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Signature pad */}
      {signingDocId && (
        <SignaturePad
          onSave={(sig) => handleSign(signingDocId, sig)}
          onCancel={() => setSigningDocId(null)}
        />
      )}

      {/* Preview modal */}
      {previewDoc && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-5 border-b">
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-red-500" />
                <div>
                  <h3 className="font-bold text-gray-900">{previewDoc.name}</h3>
                  <p className="text-xs text-gray-500">{previewDoc.type} · {previewDoc.size}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[previewDoc.status]}`}>
                  {STATUS_ICONS[previewDoc.status]} {previewDoc.status}
                </span>
                <button onClick={() => setPreviewDoc(null)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {previewDoc.dataUrl && previewDoc.type === 'PDF' ? (
                <iframe src={previewDoc.dataUrl} className="w-full h-96 rounded-lg border" title="Document preview" />
              ) : (
                <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 h-64 flex flex-col items-center justify-center text-gray-400">
                  <File size={40} className="mb-3" />
                  <p className="font-medium">Document Preview</p>
                  <p className="text-sm mt-1">{previewDoc.name}</p>
                  <div className="mt-4 text-left w-full max-w-sm bg-white rounded-lg p-4 border text-xs text-gray-600 space-y-1">
                    <p><strong>File:</strong> {previewDoc.name}</p>
                    <p><strong>Type:</strong> {previewDoc.type}</p>
                    <p><strong>Size:</strong> {previewDoc.size}</p>
                    <p><strong>Status:</strong> {previewDoc.status}</p>
                    <p><strong>Uploaded:</strong> {previewDoc.uploadedAt}</p>
                    <p><strong>Parties:</strong> {previewDoc.parties.length ? previewDoc.parties.join(', ') : 'None assigned'}</p>
                    <p><strong>Signed:</strong> {previewDoc.signed ? 'Yes (e-Signature)' : 'No'}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t flex gap-3">
              {!previewDoc.signed && (
                <Button leftIcon={<PenTool size={16} />} onClick={() => { setSigningDocId(previewDoc.id); setPreviewDoc(null); }}>
                  Sign Document
                </Button>
              )}
              <Button variant="outline" leftIcon={<Download size={16} />}>Download</Button>
              <Button variant="outline" onClick={() => setPreviewDoc(null)} className="ml-auto">Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
