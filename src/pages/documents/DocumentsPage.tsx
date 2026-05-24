import React, { useState, useRef, useCallback } from 'react';
import { FileText, Upload, Download, Trash2, Share2, PenTool, X, Eye } from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import { useDropzone } from 'react-dropzone';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

type DocStatus = 'Draft' | 'In Review' | 'Signed';

interface Document {
  id: number;
  name: string;
  type: string;
  size: string;
  lastModified: string;
  shared: boolean;
  status: DocStatus;
  url?: string;
}

const initialDocuments: Document[] = [
  {
    id: 1,
    name: 'Investment Term Sheet.pdf',
    type: 'PDF',
    size: '2.4 MB',
    lastModified: '2024-02-15',
    shared: true,
    status: 'In Review'
  },
  {
    id: 2,
    name: 'NDA - TechNova.pdf',
    type: 'PDF',
    size: '1.8 MB',
    lastModified: '2024-02-10',
    shared: false,
    status: 'Signed'
  }
];

export const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>(initialDocuments);
  const [signingDoc, setSigningDoc] = useState<Document | null>(null);
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const sigCanvas = useRef<SignatureCanvas>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newDocs: Document[] = acceptedFiles.map((file, idx) => ({
      id: Date.now() + idx,
      name: file.name,
      type: file.type.includes('pdf') ? 'PDF' : 'Document',
      size: (file.size / 1024 / 1024).toFixed(1) + ' MB',
      lastModified: new Date().toISOString().split('T')[0],
      shared: false,
      status: 'Draft',
      url: URL.createObjectURL(file)
    }));
    setDocuments(prev => [...newDocs, ...prev]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const handleSign = () => {
    if (sigCanvas.current?.isEmpty()) {
      alert('Please provide a signature first.');
      return;
    }
    
    if (signingDoc) {
      setDocuments(docs => docs.map(d => 
        d.id === signingDoc.id ? { ...d, status: 'Signed' } : d
      ));
    }
    setSigningDoc(null);
  };

  const getStatusBadge = (status: DocStatus) => {
    switch (status) {
      case 'Draft': return <Badge variant="gray">Draft</Badge>;
      case 'In Review': return <Badge variant="warning">In Review</Badge>;
      case 'Signed': return <Badge variant="success">Signed</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Document Chamber</h1>
          <p className="text-gray-600">Securely manage, preview, and sign your contracts</p>
        </div>
      </div>

      {/* Upload Zone */}
      <Card className="border-2 border-dashed border-primary-300 bg-primary-50">
        <div {...getRootProps()} className={`p-8 text-center cursor-pointer transition-colors ${isDragActive ? 'bg-primary-100' : ''}`}>
          <input {...getInputProps()} />
          <Upload size={32} className="mx-auto text-primary-600 mb-2" />
          <p className="text-primary-800 font-medium text-lg">
            {isDragActive ? "Drop the files here..." : "Drag & drop files here, or click to select"}
          </p>
          <p className="text-sm text-primary-600 mt-1">Supports PDF, DOCX, XLSX</p>
        </div>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <h2 className="text-lg font-medium text-gray-900">Storage</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Used</span>
                <span className="font-medium text-gray-900">12.5 GB</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full">
                <div className="h-2 bg-primary-600 rounded-full" style={{ width: '65%' }}></div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Available</span>
                <span className="font-medium text-gray-900">7.5 GB</span>
              </div>
            </div>
          </CardBody>
        </Card>
        
        <div className="lg:col-span-3">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">All Contracts & Deals</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-2">
                {documents.map(doc => (
                  <div key={doc.id} className="flex items-center p-4 hover:bg-gray-50 rounded-lg transition-colors duration-200 border border-transparent hover:border-gray-200">
                    <div className="p-2 bg-primary-50 rounded-lg mr-4">
                      <FileText size={24} className="text-primary-600" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {doc.name}
                        </h3>
                        {getStatusBadge(doc.status)}
                        {doc.shared && <Badge variant="secondary" size="sm">Shared</Badge>}
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{doc.type}</span>
                        <span>{doc.size}</span>
                        <span>Modified {doc.lastModified}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <Button variant="outline" size="sm" className="gap-1" onClick={() => setPreviewDoc(doc)}>
                        <Eye size={14} /> Preview
                      </Button>
                      {doc.status !== 'Signed' && (
                        <Button variant="primary" size="sm" className="gap-1" onClick={() => setSigningDoc(doc)}>
                          <PenTool size={14} /> Sign
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="p-2 text-error-600 hover:text-error-700" onClick={() => setDocuments(documents.filter(d => d.id !== doc.id))}>
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4 md:p-10">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl h-full flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FileText size={20} className="text-primary-600"/> {previewDoc.name}
              </h3>
              <button onClick={() => setPreviewDoc(null)} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 bg-gray-100 p-4 overflow-auto flex items-center justify-center">
              {previewDoc.url ? (
                previewDoc.type === 'PDF' ? (
                  <iframe src={previewDoc.url} className="w-full h-full border-0 rounded bg-white shadow-sm" title="Document Preview" />
                ) : (
                  <img src={previewDoc.url} alt="Document Preview" className="max-w-full max-h-full object-contain shadow-sm bg-white" />
                )
              ) : (
                <div className="text-center p-12 bg-white rounded-lg shadow-sm border border-gray-200 w-full max-w-2xl">
                  <FileText size={64} className="mx-auto text-gray-300 mb-4" />
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Preview Not Available</h4>
                  <p className="text-gray-500 mb-6">This is a mock system document and cannot be previewed. Please upload a real document using the drag-and-drop zone above to test the preview functionality.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Signature Modal Overlay */}
      {signingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4">
          <Card className="w-full max-w-md shadow-2xl">
            <CardHeader className="flex justify-between items-center border-b pb-4">
              <h3 className="text-lg font-bold text-gray-900">Sign Document</h3>
              <button onClick={() => setSigningDoc(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </CardHeader>
            <CardBody className="pt-4">
              <p className="text-sm text-gray-600 mb-4">
                Please provide your signature for <strong>{signingDoc.name}</strong>.
              </p>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg mb-4 bg-gray-50 relative">
                <SignatureCanvas 
                  ref={sigCanvas} 
                  penColor="blue"
                  canvasProps={{ className: 'w-full h-40 rounded-lg cursor-crosshair' }} 
                />
                <div className="absolute bottom-2 left-2 text-xs text-gray-400 pointer-events-none">
                  Draw signature here
                </div>
              </div>

              <div className="flex justify-between items-center">
                <Button variant="outline" size="sm" onClick={() => sigCanvas.current?.clear()}>
                  Clear
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSigningDoc(null)}>Cancel</Button>
                  <Button variant="primary" onClick={handleSign}>Sign & Accept</Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};