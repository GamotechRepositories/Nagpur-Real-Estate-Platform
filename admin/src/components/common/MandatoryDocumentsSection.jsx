import React, { useState } from 'react';
import {
  FileCheck2,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Clock,
  Building2,
} from 'lucide-react';
import apiClient from '../../api/client';
import {
  MANDATORY_DOCUMENT_DEFS,
  PROPERTY_SOURCES,
  getFullFileUrl,
} from '../../config/propertyFormats';

export const MandatoryDocumentsSection = ({
  propertySource = 'COMPANY_OWNED',
  externalSourceDetails = {},
  documents = {},
  surveyNumber = '',
  onChangeField,
  onChangeDocument,
  onChangeExternalSource,
  required = true,
}) => {
  const [uploadingKey, setUploadingKey] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const handleUploadFile = async (docKey, file) => {
    if (!file) return;
    setUploadingKey(docKey);
    setUploadError('');
    try {
      const form = new FormData();
      form.append('folder', 'documents');
      form.append('file', file);
      const res = await apiClient.post('/upload/single', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploaded = res.data?.data;
      if (uploaded?.url) {
        onChangeDocument(docKey, {
          url: uploaded.url,
          fileName: uploaded.originalName || file.name,
          status: 'PENDING',
        });
      }
    } catch (err) {
      setUploadError(err.response?.data?.message || `Failed to upload ${docKey}.`);
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 text-teal-700" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Mandatory Verification Documents & Ownership Source
            </h2>
            <p className="text-[11px] text-slate-500">
              All 3 mandatory documents are required prior to submission. Zameen Par performs a mandatory 7-day verification review before going live.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full self-start">
          <Clock className="w-3.5 h-3.5" />
          7-Day Verification SLA
        </span>
      </div>

      {/* Ownership / Acquisition Source + Survey Number */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
            Property Ownership Source *
          </label>
          <select
            value={propertySource}
            onChange={(e) => onChangeField('propertySource', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:border-teal-500 outline-none text-xs font-semibold"
          >
            {PROPERTY_SOURCES.map((src) => (
              <option key={src.value} value={src.value}>
                {src.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
            Survey / Khasra / Gat No.
          </label>
          <input
            type="text"
            value={surveyNumber}
            onChange={(e) => onChangeField('surveyNumber', e.target.value)}
            placeholder="e.g. Khasra No. 48/2B or Gat No. 119/1"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:border-teal-500 outline-none text-xs font-mono"
          />
        </div>

        {propertySource === 'EXTERNAL_SOURCE' && (
          <>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                External Source / Partner Name
              </label>
              <input
                type="text"
                value={externalSourceDetails?.sourceName || ''}
                onChange={(e) => onChangeExternalSource('sourceName', e.target.value)}
                placeholder="e.g. Vidarbha Agro Land Associates / Owner Name"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:border-teal-500 outline-none text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Purchase / Agreement Ref & Seller Entity
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={externalSourceDetails?.referenceNumber || ''}
                  onChange={(e) => onChangeExternalSource('referenceNumber', e.target.value)}
                  placeholder="Ref / Agreement No."
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                />
                <input
                  type="text"
                  value={externalSourceDetails?.sellerEntity || ''}
                  onChange={(e) => onChangeExternalSource('sellerEntity', e.target.value)}
                  placeholder="Original Seller Entity"
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
            </div>
          </>
        )}
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* 3 Mandatory Document Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MANDATORY_DOCUMENT_DEFS.map((docDef) => {
          const doc = documents?.[docDef.key] || {};
          const hasUrl = Boolean(doc.url);
          const fullUrl = getFullFileUrl(doc.url);

          return (
            <div
              key={docDef.key}
              className={`p-4 rounded-xl border space-y-3 transition-colors ${
                hasUrl
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    {docDef.label} {required && <span className="text-rose-500">*</span>}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                    {docDef.helper}
                  </p>
                </div>
                {hasUrl ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <Building2 className="w-4 h-4 text-slate-300 flex-shrink-0" />
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  {docDef.numberLabel}
                </label>
                <input
                  type="text"
                  value={doc[docDef.numberField] || ''}
                  onChange={(e) =>
                    onChangeDocument(docDef.key, { [docDef.numberField]: e.target.value })
                  }
                  placeholder={docDef.placeholder}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-dashed border-teal-400 bg-white hover:bg-teal-50 text-teal-700 text-xs font-semibold cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingKey === docDef.key
                      ? 'Uploading...'
                      : hasUrl
                      ? 'Replace Document File'
                      : 'Upload PDF / Image'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadFile(docDef.key, f);
                    }}
                  />
                </label>

                <input
                  type="text"
                  value={doc.url || ''}
                  onChange={(e) =>
                    onChangeDocument(docDef.key, {
                      url: e.target.value,
                      status: e.target.value ? doc.status || 'PENDING' : 'MISSING',
                    })
                  }
                  placeholder="Or paste document file URL..."
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-mono outline-none focus:border-teal-500"
                />

                {hasUrl && (
                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="truncate font-medium text-emerald-700 max-w-[140px]">
                      {doc.fileName || 'Document attached'}
                    </span>
                    <a
                      href={fullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-700 font-semibold hover:underline"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MandatoryDocumentsSection;
