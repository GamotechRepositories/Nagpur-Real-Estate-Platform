import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Building2,
  Briefcase,
  Clock,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
} from 'lucide-react';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/useAuthStore';
import AuthModal from '../../components/common/AuthModal';
import { MANDATORY_DOCUMENT_DEFS, PROPERTY_SOURCES } from '../../config/zameenFormats';
import { formatIndianPrice } from '../../utils/formatters';

const DocumentVerificationPage = () => {
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [activeUpload, setActiveUpload] = useState(null); // { property, docDef }
  const [docUrl, setDocUrl] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [propertySource, setPropertySource] = useState('COMPANY_OWNED');
  const [uploadingFile, setUploadingFile] = useState(false);

  const { data: myProps = [], isLoading } = useQuery({
    queryKey: ['my-verification-properties'],
    enabled: isAuthenticated,
    queryFn: async () => {
      const res = await apiClient.get('/properties/my?limit=50');
      return res.data?.data || [];
    },
  });

  const filtered = myProps.filter((p) => {
    if (sourceFilter === 'ALL') return true;
    return p.propertySource === sourceFilter;
  });

  const saveMutation = useMutation({
    mutationFn: async ({ propertyId, payload }) => {
      return apiClient.patch(`/properties/${propertyId}/documents`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-verification-properties']);
      queryClient.invalidateQueries(['my-properties']);
      setActiveUpload(null);
    },
  });

  const handleOpenUpload = (property, docDef) => {
    const existing = property.documents?.[docDef.key] || {};
    setActiveUpload({ property, docDef });
    setDocUrl(existing.url || '');
    setDocNumber(existing[docDef.numberField] || '');
    setDocFileName(existing.fileName || '');
    setPropertySource(property.propertySource || 'EXTERNAL_SOURCE');
  };

  const handleFileChange = async (file) => {
    if (!file) return;
    setUploadingFile(true);
    try {
      const form = new FormData();
      form.append('folder', 'documents');
      form.append('file', file);
      const res = await apiClient.post('/upload/single', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.data?.url) {
        setDocUrl(res.data.data.url);
        setDocFileName(res.data.data.originalName || file.name);
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Document upload failed.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveDoc = (e) => {
    e.preventDefault();
    if (!activeUpload || !docUrl.trim()) return;
    saveMutation.mutate({
      propertyId: activeUpload.property._id,
      payload: {
        propertySource,
        documents: {
          [activeUpload.docDef.key]: {
            url: docUrl.trim(),
            fileName: docFileName || activeUpload.docDef.label,
            [activeUpload.docDef.numberField]: docNumber.trim(),
          },
        },
      },
    });
  };

  return (
    <>
      <Helmet>
        <title>Document Verification | Zameen Par</title>
      </Helmet>

      <div className="bg-[#F7F4ED] min-h-screen py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E4DA] pb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B89A65]">
                Zameen Par Compliance Center
              </span>
              <h1 className="font-serif text-3xl font-bold text-[#172C3B] mt-1 flex items-center gap-2.5">
                <FileCheck2 className="w-7 h-7 text-[#B89A65]" />
                <span>Document Verification</span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Mandatory 7-day document verification covering both Company-Owned Properties and External Source Properties.
              </p>
            </div>

            <Link
              to="/post-property"
              className="inline-flex items-center space-x-2 bg-[#172C3B] hover:bg-[#1f3b4f] text-white text-xs font-semibold py-2.5 px-4 rounded-lg transition-colors self-start"
            >
              <Plus className="w-4 h-4 text-[#B89A65]" />
              <span>Post Property with Mandatory Docs</span>
            </Link>
          </div>

          {/* 3 Mandatory Docs + 7-Day SLA Card */}
          <div className="bg-white rounded-2xl border border-[#E9E4DA] p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-bold text-[#172C3B]">
                Mandatory Verification Requirements &amp; 7-Day Review Period
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                Mandatory 7-Day Verification SLA
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {MANDATORY_DOCUMENT_DEFS.map((doc) => (
                <div key={doc.key} className="p-4 rounded-xl bg-[#F7F4ED] border border-[#E9E4DA] space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#172C3B]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{doc.label} *</span>
                  </div>
                  <p className="text-[11px] text-gray-600 leading-relaxed">{doc.helper}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Source Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-xl border border-[#E9E4DA] w-fit">
            {[
              { id: 'ALL', label: 'All Properties', icon: FileCheck2 },
              { id: 'COMPANY_OWNED', label: 'Company-Owned Properties', icon: Building2 },
              { id: 'EXTERNAL_SOURCE', label: 'External Source Properties', icon: Briefcase },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    sourceFilter === tab.id
                      ? 'bg-[#172C3B] text-white'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {!isAuthenticated ? (
            <div className="bg-white rounded-2xl border border-[#E9E4DA] p-10 text-center space-y-3">
              <p className="font-serif text-lg font-bold text-[#172C3B]">
                Sign In to Manage Your Verification Documents
              </p>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Track 7-day verification progress and upload Tax Receipts, Electricity Bills, and Survey Cards for your properties.
              </p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-6 py-2.5 bg-[#B89A65] text-white text-xs font-semibold rounded-lg"
              >
                Login / Register
              </button>
            </div>
          ) : isLoading ? (
            <div className="py-16 text-center text-xs text-gray-500">Loading verification ledger...</div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E9E4DA] p-10 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-[#B89A65] mx-auto" />
              <p className="text-sm font-bold text-[#172C3B]">No submitted properties under this filter</p>
              <p className="text-xs text-gray-500">
                Submit a property with the 3 mandatory documents to start your 7-day verification review.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((prop) => {
                const isCompany = prop.propertySource === 'COMPANY_OWNED';
                const daysLeft = prop.verificationMeta?.daysRemaining ?? prop.verificationPeriodDays ?? 7;
                return (
                  <div
                    key={prop._id}
                    className="bg-white rounded-2xl border border-[#E9E4DA] p-5 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              isCompany ? 'bg-teal-50 text-teal-800 border border-teal-200' : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                            }`}
                          >
                            {isCompany ? 'COMPANY-OWNED' : 'EXTERNAL SOURCE'}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            {prop.status === 'LIVE' ? 'VERIFIED LIVE' : `${daysLeft}d left in 7-day verification`}
                          </span>
                        </div>
                        <h3 className="font-serif text-base font-bold text-[#172C3B]">{prop.title}</h3>
                        <p className="text-xs text-gray-500">
                          {formatIndianPrice(prop.price)} &bull; {prop.areaSqFt} Sq.Ft &bull; {prop.localityName}
                        </p>
                      </div>
                      <Link
                        to={`/properties/${prop.slug}`}
                        className="text-xs font-semibold text-[#B89A65] hover:underline self-start"
                      >
                        Inspect Listing &rarr;
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {MANDATORY_DOCUMENT_DEFS.map((docDef) => {
                        const doc = prop.documents?.[docDef.key] || {};
                        const st = !doc.url ? 'MISSING' : doc.status || 'PENDING';
                        return (
                          <div key={docDef.key} className="p-3.5 rounded-xl bg-[#F7F4ED] border border-[#E9E4DA] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#172C3B]">{docDef.label}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                st === 'VERIFIED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : st === 'REJECTED'
                                  ? 'bg-red-100 text-red-700'
                                  : st === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-gray-200 text-gray-600'
                              }`}>
                                {st}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-500 font-mono">
                              {doc[docDef.numberField] || 'No ref number'}
                            </p>
                            <div className="flex items-center justify-between pt-1">
                              {doc.url ? (
                                <a href={doc.url} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-[#172C3B] inline-flex items-center gap-1 hover:underline">
                                  <ExternalLink className="w-3 h-3" />
                                  <span>View</span>
                                </a>
                              ) : (
                                <span className="text-[11px] text-red-600 font-medium">Required</span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenUpload(prop, docDef)}
                                className="px-2.5 py-1 rounded bg-[#172C3B] text-white text-[11px] font-semibold"
                              >
                                {doc.url ? 'Update' : 'Upload'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Document Upload Modal */}
      {activeUpload && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#172C3B]">
              Upload {activeUpload.docDef.label}
            </h3>
            <form onSubmit={handleSaveDoc} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Ownership Source</label>
                <select
                  value={propertySource}
                  onChange={(e) => setPropertySource(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 bg-gray-50"
                >
                  {PROPERTY_SOURCES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">{activeUpload.docDef.numberLabel}</label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  placeholder={activeUpload.docDef.placeholder}
                  className="w-full p-2.5 rounded-lg border border-gray-200 font-mono"
                />
              </div>
              <div>
                <label className="flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-[#B89A65] bg-[#F7F4ED] text-[#172C3B] font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingFile ? 'Uploading...' : docFileName || 'Choose PDF / Image File'}</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileChange(f);
                    }}
                  />
                </label>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Or Document URL</label>
                <input
                  type="text"
                  value={docUrl}
                  onChange={(e) => setDocUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full p-2 rounded-lg border border-gray-200 font-mono"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveUpload(null)}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending || !docUrl.trim()}
                  className="px-4 py-2 rounded-lg bg-[#172C3B] text-white font-semibold"
                >
                  {saveMutation.isPending ? 'Saving...' : 'Submit for Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
};

export default DocumentVerificationPage;
