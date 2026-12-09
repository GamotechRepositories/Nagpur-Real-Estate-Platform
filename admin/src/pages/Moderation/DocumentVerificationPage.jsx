import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Building2,
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  ExternalLink,
  Eye,
  ShieldCheck,
  XCircle,
  FileText,
} from 'lucide-react';
import apiClient from '../../api/client';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import {
  MANDATORY_DOCUMENT_DEFS,
  computeVerificationTiming,
  getFullFileUrl,
} from '../../config/propertyFormats';
import { formatIndianPrice, formatDate } from '../../utils/formatters';

const STATUS_BADGES = {
  VERIFIED: { label: 'Verified', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  PENDING: { label: 'Pending Review', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  MISSING: { label: 'Missing', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

const getDocStatus = (doc) => {
  if (!doc?.url) return STATUS_BADGES.MISSING;
  return STATUS_BADGES[(doc.status || 'PENDING').toUpperCase()] || STATUS_BADGES.PENDING;
};

export const DocumentVerificationPage = () => {
  const queryClient = useQueryClient();
  const [propertySource, setPropertySource] = useState('ALL');
  const [docStatus, setDocStatus] = useState('ALL');
  const [listingStatus, setListingStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('VERIFIED');
  const [reviewDocNumber, setReviewDocNumber] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewSource, setReviewSource] = useState('COMPANY_OWNED');

  const { data: response, isLoading } = useQuery({
    queryKey: ['admin-document-verifications', propertySource, docStatus, listingStatus, search, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        propertySource,
        docStatus,
        listingStatus,
        page: String(page),
        limit: '20',
      });
      if (search.trim()) params.set('search', search.trim());
      const res = await apiClient.get(`/admin/document-verifications?${params.toString()}`);
      return res.data;
    },
  });

  const items = response?.data || [];
  const meta = response?.meta || {};
  const summary = meta.summary || {};

  const reviewMutation = useMutation({
    mutationFn: async (payload) => {
      return apiClient.patch(`/admin/document-verifications/${payload.propertyId}/document`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-document-verifications']);
      queryClient.invalidateQueries(['admin-moderation-queue']);
      queryClient.invalidateQueries(['admin-dashboard-stats']);
      setReviewTarget(null);
    },
  });

  const openReviewModal = (property, docDef) => {
    const doc = property?.documents?.[docDef.key] || {};
    setReviewTarget({ property, docDef, doc });
    setReviewStatus(doc.status && doc.status !== 'MISSING' ? doc.status : 'VERIFIED');
    setReviewDocNumber(doc[docDef.numberField] || '');
    setReviewNotes(doc.notes || '');
    setReviewSource(property.propertySource || 'EXTERNAL_SOURCE');
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    reviewMutation.mutate({
      propertyId: reviewTarget.property._id,
      docKey: reviewTarget.docDef.key,
      status: reviewStatus,
      notes: reviewNotes.trim(),
      docNumber: reviewDocNumber.trim(),
      propertySource: reviewSource,
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Document Verification"
        subtitle="Audit Company-Owned & External Source property compliance within the mandatory 7-day verification period"
        icon={FileCheck2}
        breadcrumbs={[{ label: 'Document Verification' }]}
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => {
            setPropertySource('COMPANY_OWNED');
            setPage(1);
          }}
          className={`p-4 rounded-xl border text-left transition ${
            propertySource === 'COMPANY_OWNED'
              ? 'bg-teal-50 border-teal-500 ring-1 ring-teal-500'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Company-Owned Properties</span>
            <Building2 className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {summary.companyOwnedCount ?? 0}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setPropertySource('EXTERNAL_SOURCE');
            setPage(1);
          }}
          className={`p-4 rounded-xl border text-left transition ${
            propertySource === 'EXTERNAL_SOURCE'
              ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>External Source Properties</span>
            <Briefcase className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {summary.externalSourceCount ?? 0}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setPropertySource('ALL');
            setDocStatus('VERIFIED');
            setPage(1);
          }}
          className={`p-4 rounded-xl border text-left transition ${
            docStatus === 'VERIFIED'
              ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>All 3 Docs Verified</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-700 mt-1">
            {summary.fullyVerifiedCount ?? 0}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setPropertySource('ALL');
            setListingStatus('PENDING_REVIEW');
            setDocStatus('ALL');
            setPage(1);
          }}
          className={`p-4 rounded-xl border text-left transition ${
            listingStatus === 'PENDING_REVIEW'
              ? 'bg-amber-50 border-amber-500 ring-1 ring-amber-500'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>In 7-Day Review Window</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-amber-700 mt-1">
            {summary.pendingReviewCount ?? 0}
          </p>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
          {[
            { id: 'ALL', label: 'All Properties' },
            { id: 'COMPANY_OWNED', label: 'Company-Owned' },
            { id: 'EXTERNAL_SOURCE', label: 'External Source' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setPropertySource(tab.id);
                setPage(1);
              }}
              className={`py-1.5 px-3 rounded-md transition ${
                propertySource === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 lg:justify-end">
          <div className="relative flex-1 lg:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, survey no., locality..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white outline-none"
            />
          </div>

          <select
            value={docStatus}
            onChange={(e) => {
              setDocStatus(e.target.value);
              setPage(1);
            }}
            className="py-1.5 px-2.5 rounded-lg border border-slate-200 text-xs font-medium bg-slate-50 outline-none"
          >
            <option value="ALL">All Doc Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="VERIFIED">All Verified</option>
            <option value="REJECTED">Rejected Docs</option>
            <option value="MISSING">Missing Docs</option>
          </select>

          <select
            value={listingStatus}
            onChange={(e) => {
              setListingStatus(e.target.value);
              setPage(1);
            }}
            className="py-1.5 px-2.5 rounded-lg border border-slate-200 text-xs font-medium bg-slate-50 outline-none"
          >
            <option value="ALL">All Listing Status</option>
            <option value="PENDING_REVIEW">Pending Verification</option>
            <option value="LIVE">Live</option>
            <option value="REJECTED">Rejected</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
      </div>

      {/* Document Verification Cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching verification records"
          description="Try clearing filters to inspect Company-Owned and External Source properties."
        />
      ) : (
        <div className="space-y-4">
          {items.map((prop) => {
            const timing = computeVerificationTiming(prop);
            const isCompany = prop.propertySource === 'COMPANY_OWNED';
            return (
              <div
                key={prop._id}
                className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          isCompany
                            ? 'bg-teal-50 text-teal-800 border-teal-200'
                            : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                        }`}
                      >
                        {isCompany ? 'COMPANY-OWNED PROPERTY' : 'EXTERNAL SOURCE PROPERTY'}
                      </span>
                      <Badge status={prop.status} />
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {prop.status === 'LIVE'
                          ? `Verified (${timing.periodDays}-Day SLA Complete)`
                          : `${timing.daysRemaining}d left in ${timing.periodDays}-Day Window (Due ${formatDate(timing.deadline)})`}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {prop.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-bold text-slate-800">{formatIndianPrice(prop.price)}</span>
                      <span>&bull; {prop.localityName}</span>
                      <span>&bull; {prop.areaSqFt} Sq.Ft</span>
                      {prop.surveyNumber && <span>&bull; Survey: <strong className="font-mono">{prop.surveyNumber}</strong></span>}
                      {!isCompany && prop.externalSourceDetails?.sourceName && (
                        <span>
                          &bull; Source: <strong className="text-indigo-700">{prop.externalSourceDetails.sourceName}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/listings/view/${prop._id}`}
                    className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 self-start"
                  >
                    <Eye className="w-3.5 h-3.5 text-teal-600" />
                    <span>Open Listing Dossier</span>
                  </Link>
                </div>

                {/* 3 Mandatory Documents Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {MANDATORY_DOCUMENT_DEFS.map((docDef) => {
                    const doc = prop.documents?.[docDef.key] || {};
                    const st = getDocStatus(doc);
                    const fullUrl = getFullFileUrl(doc.url);

                    return (
                      <div
                        key={docDef.key}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{docDef.label}</h4>
                            <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                              {doc[docDef.numberField] || 'No ref number'}
                            </p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${st.cls}`}>
                            {st.label}
                          </span>
                        </div>

                        {doc.notes && (
                          <p className="text-[11px] text-slate-600 bg-white px-2.5 py-1.5 rounded border border-slate-100">
                            {doc.notes}
                          </p>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                          {fullUrl ? (
                            <a
                              href={fullUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline truncate"
                            >
                              <ExternalLink className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{doc.fileName || 'View File'}</span>
                            </a>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">No file uploaded</span>
                          )}

                          <button
                            type="button"
                            onClick={() => openReviewModal(prop, docDef)}
                            className="py-1 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold transition flex-shrink-0"
                          >
                            Review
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

      {/* Document Verification Review Modal */}
      {reviewTarget && (
        <Modal
          isOpen={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          title={`Verify ${reviewTarget.docDef.label}`}
          subtitle={reviewTarget.property.title}
          maxWidth="max-w-lg"
        >
          <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
            {reviewTarget.doc?.url && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="font-medium text-slate-700 truncate">
                  Uploaded File: {reviewTarget.doc.fileName || 'Document'}
                </span>
                <a
                  href={getFullFileUrl(reviewTarget.doc.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-teal-700 font-bold hover:underline"
                >
                  <span>Open Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Verification Decision</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white font-semibold outline-none"
                >
                  <option value="VERIFIED">Verified (Authentic)</option>
                  <option value="PENDING">Pending Further Check</option>
                  <option value="REJECTED">Rejected (Discrepancy)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ownership Source</label>
                <select
                  value={reviewSource}
                  onChange={(e) => setReviewSource(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white font-semibold outline-none"
                >
                  <option value="COMPANY_OWNED">Company-Owned Property</option>
                  <option value="EXTERNAL_SOURCE">External Source Property</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {reviewTarget.docDef.numberLabel}
              </label>
              <input
                type="text"
                value={reviewDocNumber}
                onChange={(e) => setReviewDocNumber(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Compliance Remarks</label>
              <textarea
                rows={3}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Note tax receipt payment year, consumer match, survey Khasra/Gat match..."
                className="w-full p-2 rounded-lg border border-slate-200 outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="py-2 px-3.5 rounded-lg border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={reviewMutation.isPending}
                className="inline-flex items-center gap-1.5 py-2 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold"
              >
                {reviewStatus === 'VERIFIED' ? <ShieldCheck className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                <span>{reviewMutation.isPending ? 'Saving...' : 'Save Verification Decision'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default DocumentVerificationPage;
