import React, { useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Edit2,
  Building2,
  CheckCircle2,
  Lock,
  AlertCircle,
  FileSpreadsheet,
  Video,
  Compass,
  FileCheck,
  ExternalLink,
  Flame,
  ShieldCheck,
  Check,
  X,
  UserCheck,
  User,
  Phone,
  Shield,
  Trash2,
} from 'lucide-react';
import apiClient from '../../api/client';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { toast } from '../../store/useToastStore';
import {
  MANDATORY_DOCUMENT_DEFS,
  computeVerificationTiming,
  getFullFileUrl,
  downloadPropertyDataTemplate,
} from '../../config/propertyFormats';

const REJECTION_PRESETS = [
  'Missing or invalid MahaRERA registration number',
  'Property 7/12 (Satbara) extract or title deed unverified',
  'Watermarked or low quality photographs uploaded',
  'Price or area deviates drastically from market rate',
  'Duplicate listing already active on platform',
  'Owner contact phone number unverified',
];

export const getFullImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  const backendOrigin = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
  return `${backendOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
};

const formatIndianPrice = (price) => {
  if (!price && price !== 0) return 'Price on Request';
  const num = Number(price);
  if (num >= 10000000) {
    const cr = (num / 10000000).toFixed(2).replace(/\.00$/, '');
    return `₹ ${cr} Cr`;
  }
  if (num >= 100000) {
    const lac = (num / 100000).toFixed(2).replace(/\.00$/, '');
    return `₹ ${lac} Lac`;
  }
  return `₹ ${num.toLocaleString('en-IN')}`;
};

export const PropertyViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const fromModeration = location.state?.from === 'moderation';
  const ticketId = location.state?.ticketId;

  // Moderation Action State
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedAgentIds, setSelectedAgentIds] = useState([]);
  const [approveReviewNotes, setApproveReviewNotes] = useState('Property documents and details verified.');
  const [rejectionReason, setRejectionReason] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');

  const {
    data: property,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['admin-property-view', id],
    queryFn: async () => {
      const res = await apiClient.get(`/properties/${id}`);
      return res.data?.data || res.data;
    },
    enabled: !!id,
  });

  // Fetch Available Certified Representatives (Agents & Builders)
  const { data: repData } = useQuery({
    queryKey: ['admin-representatives-available'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/admin/representatives');
        if (res.data?.data?.all) return res.data.data;
      } catch (e) {}
      const [agentsRes, buildersRes] = await Promise.all([
        apiClient.get('/agents').catch(() => ({ data: { data: [] } })),
        apiClient.get('/builders').catch(() => ({ data: { data: [] } })),
      ]);
      const agents = (agentsRes.data?.data || []).map((ag) => ({
        _id: (ag.user?._id || ag.user || ag._id)?.toString(),
        userId: (ag.user?._id || ag.user || ag._id)?.toString(),
        profileId: ag._id?.toString(),
        type: 'AGENT',
        name: ag.user?.name || ag.name || ag.agencyName || 'Certified Agent',
        organization: ag.agencyName || '',
        phone: ag.user?.phone || ag.phone || '',
        label: `[Agent] ${ag.user?.name || ag.name || 'Agent'}${ag.agencyName ? ` (${ag.agencyName})` : ''} • ${ag.user?.phone || ag.phone || ''}`,
      }));
      const builders = (buildersRes.data?.data || []).map((b) => ({
        _id: (b.user?._id || b.user || b._id)?.toString(),
        userId: (b.user?._id || b.user || b._id)?.toString(),
        builderId: b._id?.toString(),
        type: 'BUILDER',
        name: b.contactPerson || b.name || 'Builder',
        organization: b.name || '',
        phone: b.contactPhone || b.phone || '',
        label: `[Builder] ${b.name}${b.contactPerson && b.contactPerson !== b.name ? ` (${b.contactPerson})` : ''} • ${b.contactPhone || b.phone || ''}`,
      }));
      return { agents, builders, all: [...agents, ...builders] };
    },
  });

  const representatives = repData?.all || [];
  const agents = repData?.agents || [];
  const builders = repData?.builders || [];

  const getRepDetails = (repId) => {
    const repStr = repId?.toString();
    const repMatch = representatives.find((r) => r._id === repStr || r.userId === repStr || r.profileId === repStr || r.builderId === repStr);
    if (repMatch) {
      return {
        id: repStr,
        name: repMatch.name,
        phone: repMatch.phone,
        label: repMatch.type === 'BUILDER' ? `Builder • ${repMatch.organization || 'Registered Developer'}` : `Agent • ${repMatch.organization || 'Certified Broker'}`,
      };
    }
    return {
      id: repStr,
      name: `Representative ${repStr ? repStr.slice(-6) : ''}`,
      phone: '',
      label: 'Partner',
    };
  };

  const handleBackToModeration = () => {
    const targetTab =
      location.state?.tab ||
      (property?.status === 'LIVE' || property?.status === 'APPROVED'
        ? 'APPROVED'
        : property?.status === 'REJECTED'
        ? 'REJECTED'
        : 'PENDING');

    navigate('/moderation', {
      state: {
        scrollToTicketId: ticketId,
        scrollToPropId: property?._id,
        tab: targetTab,
      },
    });
  };

  const handleBackToListings = () => {
    navigate('/listings', {
      state: {
        scrollToPropertyId: property?._id,
        scrollToPropId: property?._id,
        page: location.state?.page || 1,
        search: location.state?.search || '',
        statusFilter: location.state?.statusFilter || '',
        purposeFilter: location.state?.purposeFilter || '',
      },
    });
  };

  // Approve Mutation with Agent Allocation
  const approveMutation = useMutation({
    mutationFn: async ({ notes, assignedAgents, assignedAgent }) => {
      return apiClient.post(`/admin/moderation/${id}/approve`, {
        reviewNotes: notes,
        assignedAgents: assignedAgents || undefined,
        assignedAgent: assignedAgent || (assignedAgents && assignedAgents[0]) || undefined,
      });
    },
    onSuccess: () => {
      toast.success('Listing approved and published live on the platform!');
      queryClient.invalidateQueries(['admin-property-view', id]);
      queryClient.invalidateQueries(['admin-moderation-queue']);
      queryClient.invalidateQueries(['admin-dashboard-stats']);
      setApproveModalOpen(false);
      if (fromModeration) {
        navigate('/moderation', {
          state: {
            scrollToTicketId: ticketId,
            scrollToPropId: property?._id,
            tab: 'APPROVED',
          },
        });
      }
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to approve listing.');
    },
  });

  // Reject Mutation
  const rejectMutation = useMutation({
    mutationFn: async ({ reason, notes }) => {
      return apiClient.post(`/admin/moderation/${id}/reject`, {
        rejectionReason: reason,
        reviewNotes: notes,
      });
    },
    onSuccess: () => {
      toast.info('Listing rejected and notification sent to owner.');
      queryClient.invalidateQueries(['admin-property-view', id]);
      queryClient.invalidateQueries(['admin-moderation-queue']);
      queryClient.invalidateQueries(['admin-dashboard-stats']);
      setRejectModalOpen(false);
      if (fromModeration) {
        navigate('/moderation', {
          state: {
            scrollToTicketId: ticketId,
            scrollToPropId: property?._id,
            tab: 'REJECTED',
          },
        });
      }
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to reject listing.');
    },
  });

  const handleOpenApproveModal = () => {
    const existingAgents = property?.assignedAgents?.map((a) => (a._id || a)?.toString()) || [];
    const existingAgent = (property?.assignedAgent?._id || property?.assignedAgent)?.toString() || '';
    let initial = existingAgents.length > 0 ? existingAgents : existingAgent ? [existingAgent] : [];
    if (!initial.length && agents.length > 0) {
      initial = [(agents[0].user?._id || agents[0].user || agents[0]._id)?.toString()];
    }
    setSelectedAgentIds(initial);
    setApproveReviewNotes('Property documents and details verified.');
    setApproveModalOpen(true);
  };

  const handleApproveSubmit = (e) => {
    e.preventDefault();
    approveMutation.mutate({
      notes: approveReviewNotes.trim() || 'Verified by administrator.',
      assignedAgents: selectedAgentIds,
      assignedAgent: selectedAgentIds[0],
    });
  };

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      toast.error('Please select or specify a rejection reason.');
      return;
    }
    rejectMutation.mutate({
      reason: rejectionReason.trim(),
      notes: reviewNotes.trim(),
    });
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-500 font-medium">Generating Property Dossier...</span>
      </div>
    );
  }

  if (isError || !property) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h2 className="text-base font-bold text-slate-800">Property Document Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          {error?.response?.data?.message || 'Unable to retrieve property record.'}
        </p>
        <button
          type="button"
          onClick={handleBackToListings}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold"
        >
          <ArrowLeft size={14} /> Back to Listings
        </button>
      </div>
    );
  }

  const rawPhotos = Array.isArray(property.photos) && property.photos.length > 0
    ? property.photos
    : (property.images || []);
  const photos = rawPhotos.map((p) => {
    if (typeof p === 'string') return { url: getFullImageUrl(p), isCover: false };
    return { ...p, url: getFullImageUrl(p.url) };
  });

  const coverPhoto = photos.find((p) => p.isCover) || photos[0];
  const coverUrl = coverPhoto ? coverPhoto.url : getFullImageUrl(property.coverImage);

  const activeReps = Array.isArray(property.assignedAgents) && property.assignedAgents.length > 0
    ? property.assignedAgents
    : (property.assignedAgent ? [property.assignedAgent] : []);

  const isPlot = property.category === 'PLOT' || property.subtype === 'PLOT';

  return (
    <div className="w-full space-y-5 pb-20">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 px-4 py-3 rounded-xl shadow-xs">
        <div className="flex items-center gap-2">
          {fromModeration ? (
            <button
              type="button"
              onClick={handleBackToModeration}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 bg-teal-50/60 hover:bg-teal-100 text-teal-800 text-xs font-semibold transition"
            >
              <ArrowLeft size={14} />
              <span>Back to Moderation Queue</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBackToListings}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              <ArrowLeft size={14} />
              <span>Back to Listings</span>
            </button>
          )}

          {fromModeration && (
            <Link
              to="/listings"
              className="text-xs text-slate-500 hover:text-slate-800 transition pl-2 border-l border-slate-200"
            >
              Listings Directory
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          {property.status === 'PENDING_REVIEW' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectionReason('');
                  setReviewNotes('');
                  setRejectModalOpen(true);
                }}
                disabled={rejectMutation.isPending}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold transition shadow-2xs"
              >
                <X size={14} />
                <span>Reject</span>
              </button>
              <button
                type="button"
                onClick={handleOpenApproveModal}
                disabled={approveMutation.isPending}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
              >
                <Check size={14} />
                <span>Approve & Allocate Agent</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => downloadPropertyDataTemplate([property])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition shadow-2xs"
          >
            <FileSpreadsheet size={13} />
            <span>Export Format (CSV)</span>
          </button>

          <Link
            to={`/listings/edit/${property._id}`}
            state={location.state}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition shadow-2xs"
          >
            <Edit2 size={13} />
            <span>Edit Property</span>
          </Link>
        </div>
      </div>

      {/* Moderation Review Status Banner */}
      {property.status === 'PENDING_REVIEW' ? (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50/60 to-amber-50 border-2 border-amber-300 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                  Moderation Review Pending
                </span>
                {ticketId && (
                  <span className="text-xs font-mono text-amber-800">
                    Ticket Ref: #{ticketId.slice(-8)}
                  </span>
                )}
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Awaiting Administrator Inspection & Verification
              </h3>
              <p className="text-xs text-slate-600">
                Please thoroughly inspect property photos, pricing, MahaRERA status, 7/12 Satbara extract, and confidential seller mandate below before approving.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-amber-200">
            <button
              type="button"
              onClick={() => {
                setRejectionReason('');
                setReviewNotes('');
                setRejectModalOpen(true);
              }}
              disabled={rejectMutation.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-300 text-xs font-bold transition shadow-2xs disabled:opacity-50"
            >
              <X size={15} />
              <span>Reject Listing</span>
            </button>
            <button
              type="button"
              onClick={handleOpenApproveModal}
              disabled={approveMutation.isPending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs disabled:opacity-50"
            >
              <Check size={16} />
              <span>Approve & Allocate Agent</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* FORMAL PDF-STYLE DOCUMENT SHEET */}
      <div className="bg-white border border-slate-300 rounded-xl shadow-sm p-6 sm:p-10 space-y-8 font-sans text-slate-800">
        {/* Document Header */}
        <div className="border-b-2 border-slate-800 pb-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-widest text-teal-800 uppercase font-mono">
              Nagpur Real Estate Platform • Property Dossier
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {property.title}
            </h1>
            <p className="text-xs text-slate-600">
              📍 {property.address ? `${property.address}, ` : ''}{property.localityName || 'Nagpur'} - {property.pincode || '440010'}
            </p>
            {property.propertyUsp && (
              <p className="text-xs font-semibold text-teal-800 pt-1">
                ⭐ USP: {property.propertyUsp}
              </p>
            )}
          </div>

          <div className="flex md:flex-col items-end justify-between md:justify-center gap-2">
            <div className="text-right">
              <span className="text-2xl font-black text-slate-900 font-mono">
                {formatIndianPrice(property.price)}
              </span>
              <span className="text-[10px] text-slate-500 uppercase block font-semibold">
                {property.priceNegotiable ? 'Negotiable' : 'Fixed Price'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Badge variant={property.status === 'LIVE' ? 'success' : 'neutral'} size="sm">
                {property.status}
              </Badge>
              {property.isVerified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                  <CheckCircle2 size={11} /> Verified
                </span>
              )}
              {property.isDealOfTheDay && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  <Flame size={11} className="text-rose-600" /> Deal of the Day
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Sub-Header Metadata Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 border border-slate-200 rounded p-2.5 text-[11px] font-mono text-slate-600">
          <div><strong className="text-slate-900 font-semibold uppercase text-[10px]">Doc Ref ID:</strong> <span className="truncate block">{property._id}</span></div>
          <div><strong className="text-slate-900 font-semibold uppercase text-[10px]">Listing Date:</strong> <span className="block">{new Date(property.createdAt || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
          <div><strong className="text-slate-900 font-semibold uppercase text-[10px]">Condition:</strong> <span className="block text-slate-800 font-bold">{property.condition || 'Ready to Move'}</span></div>
          <div><strong className="text-slate-900 font-semibold uppercase text-[10px]">RERA Reg:</strong> <span className="block font-bold text-teal-800">{property.reraNumber || 'Not Applicable'}</span></div>
        </div>

        {/* Section 1: Visual Overview & Fast Facts */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Photo Showcase */}
          <div className="md:col-span-5 space-y-2">
            <div className="aspect-[4/3] w-full rounded border border-slate-300 overflow-hidden bg-slate-100 relative">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                  <Building2 size={32} className="mb-1 text-slate-300" />
                  <span>No Photo Attached</span>
                </div>
              )}
              <span className="absolute bottom-1.5 left-1.5 bg-slate-900/80 text-[10px] text-white font-mono px-1.5 py-0.5 rounded">
                {property.purpose || 'FOR SALE'}
              </span>
            </div>

            {/* Thumbnail Gallery */}
            {photos.length > 1 && (
              <div className="grid grid-cols-4 gap-1.5">
                {photos.slice(0, 4).map((p, idx) => (
                  <div key={idx} className="aspect-[4/3] rounded border border-slate-200 overflow-hidden bg-slate-100">
                    <img src={p.url} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
            {photos.length > 4 && (
              <p className="text-[10px] text-slate-500 text-center font-mono">
                + {photos.length - 4} more photos on record
              </p>
            )}
          </div>

          {/* Quick Fact Table (Formal PDF Grid) */}
          <div className="md:col-span-7">
            <table className="w-full text-xs border border-slate-300 divide-y divide-slate-200">
              <tbody>
                <tr className="divide-x divide-slate-200 bg-slate-50/70">
                  <td className="p-2 font-semibold text-slate-500 w-1/3 text-[11px] uppercase">Property Type</td>
                  <td className="p-2 font-bold text-slate-900">
                    {property.transactionType === 'LAND' || property.category === 'LAND'
                      ? `LAND • ${property.landCategory || 'RESIDENTIAL'} Classification`
                      : `${property.category} • ${property.subtype || 'Flat'}`}
                    {property.category !== 'LAND' && property.transactionType !== 'LAND' && property.bedrooms
                      ? ` (${property.bedrooms} BHK)`
                      : ''}
                  </td>
                </tr>
                <tr className="divide-x divide-slate-200">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Ownership Source & 7-Day SLA</td>
                  <td className="p-2 font-bold text-slate-900">
                    {property.propertySource === 'COMPANY_OWNED' ? 'Company-Owned Property' : 'External Source Property'}
                    {property.status === 'PENDING_REVIEW' && (
                      <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        {computeVerificationTiming(property).daysRemaining}d left in {property.verificationPeriodDays || 7}-day review
                      </span>
                    )}
                  </td>
                </tr>
                <tr className="divide-x divide-slate-200">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Super Built-up Area</td>
                  <td className="p-2 font-bold text-slate-900 font-mono">
                    {property.areaSqFt ? `${property.areaSqFt.toLocaleString('en-IN')} ${property.areaUnit || 'Sq.Ft'}` : 'N/A'}
                  </td>
                </tr>
                <tr className="divide-x divide-slate-200 bg-slate-50/70">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Carpet Area</td>
                  <td className="p-2 font-bold text-slate-900 font-mono">
                    {property.carpetAreaSqFt ? `${property.carpetAreaSqFt.toLocaleString('en-IN')} Sq.Ft` : 'N/A'}
                  </td>
                </tr>
                {property.builtUpAreaSqFt ? (
                  <tr className="divide-x divide-slate-200">
                    <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Built-up Area</td>
                    <td className="p-2 font-bold text-slate-900 font-mono">
                      {property.builtUpAreaSqFt.toLocaleString('en-IN')} Sq.Ft
                    </td>
                  </tr>
                ) : null}
                {isPlot && property.plotAreaSqFt ? (
                  <tr className="divide-x divide-slate-200">
                    <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Plot Area / Road</td>
                    <td className="p-2 font-bold text-slate-900 font-mono">
                      {property.plotAreaSqFt} Sq.Ft • Road Width: {property.roadWidthFt || 30} Ft
                    </td>
                  </tr>
                ) : null}
                <tr className="divide-x divide-slate-200 bg-slate-50/70">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Possession Status</td>
                  <td className="p-2 font-bold text-slate-900">
                    {property.possessionStatus?.replace(/_/g, ' ') || 'Ready to Move'}
                  </td>
                </tr>
                <tr className="divide-x divide-slate-200">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Furnishing</td>
                  <td className="p-2 font-bold text-slate-900">
                    {property.furnishing?.replace(/_/g, ' ') || 'Unfurnished'}
                  </td>
                </tr>
                <tr className="divide-x divide-slate-200 bg-slate-50/70">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Floor Level</td>
                  <td className="p-2 font-bold text-slate-900">
                    {property.floor || '0'} of {property.totalFloors || '0'} Floors
                  </td>
                </tr>
                <tr className="divide-x divide-slate-200">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Facing Direction</td>
                  <td className="p-2 font-bold text-slate-900">{property.facing || 'East'}</td>
                </tr>
                <tr className="divide-x divide-slate-200 bg-slate-50/70">
                  <td className="p-2 font-semibold text-slate-500 text-[11px] uppercase">Project / Township</td>
                  <td className="p-2 font-bold text-teal-800">
                    {property.project?.name || property.project || 'Standalone / Individual Property'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Financials & Commercial Terms */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 border-b border-slate-300 pb-1">
            <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono">
              1. FINANCIALS, CHARGES & COMMERCIAL TERMS
            </span>
          </div>

          <table className="w-full text-xs border border-slate-300 divide-y divide-slate-200">
            <tbody>
              <tr className="divide-x divide-slate-200 bg-slate-50/50">
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Valuation</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{formatIndianPrice(property.price)}</span>
                </td>
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Price Per Sq.Ft</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {property.pricePerSqFt ? `₹ ${property.pricePerSqFt.toLocaleString('en-IN')}` : 'N/A'}
                  </span>
                </td>
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Booking Amount</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {property.bookingAmount ? `₹ ${property.bookingAmount.toLocaleString('en-IN')}` : 'As Agreed'}
                  </span>
                </td>
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Maintenance</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {property.maintenanceCharges ? `₹ ${property.maintenanceCharges.toLocaleString('en-IN')} (${property.maintenanceFrequency || 'Mo'})` : 'Included'}
                  </span>
                </td>
              </tr>
              <tr className="divide-x divide-slate-200">
                <td className="p-2.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Brokerage Terms</span>
                  <span className="font-bold text-slate-900">{property.brokerage || 'Zero Brokerage'}</span>
                </td>
                <td className="p-2.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Bank Loan Available</span>
                  <span className="font-bold text-teal-800">{property.loanAvailable !== false ? 'Yes (Bank Approved)' : 'No'}</span>
                </td>
                <td className="p-2.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Govt Taxes / Stamp Duty</span>
                  <span className="font-bold text-slate-900">{property.taxAndGovtCharges || 'Excluded'}</span>
                </td>
                <td className="p-2.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Ownership Type</span>
                  <span className="font-bold text-slate-900">{property.ownershipType || 'Freehold'}</span>
                </td>
              </tr>
              {property.additionalCharges && (
                <tr className="divide-x divide-slate-200 bg-slate-50/50">
                  <td colSpan={4} className="p-2.5">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Additional Charges / Notes</span>
                    <span className="font-medium text-slate-800">{property.additionalCharges}</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Section 3: Legal Approvals & MahaRERA Compliance */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 border-b border-slate-300 pb-1">
            <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono">
              2. STATUTORY CLEARANCES, SANCTION & BANK APPROVALS
            </span>
          </div>

          <table className="w-full text-xs border border-slate-300 divide-y divide-slate-200">
            <tbody>
              <tr className="divide-x divide-slate-200 bg-slate-50/50">
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Sanction Authority</span>
                  <span className="font-bold text-slate-900">{property.approvedBy || 'NMC (Nagpur)'}</span>
                </td>
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">MahaRERA Number</span>
                  <span className="font-bold font-mono text-teal-800">{property.reraNumber || 'Not Applicable'}</span>
                </td>
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Occupancy Cert (OC)</span>
                  <span className="font-bold text-slate-900">{property.occupancyCertificate || 'Available'}</span>
                </td>
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Completion Cert (CC)</span>
                  <span className="font-bold text-slate-900">{property.completionCertificate || 'Available'}</span>
                </td>
              </tr>
              <tr className="divide-x divide-slate-200">
                <td className="p-2.5 w-1/4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Property Tax Status</span>
                  <span className="font-bold text-slate-900">{property.propertyTaxStatus || 'Paid up to date'}</span>
                </td>
                <td colSpan={3} className="p-2.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Bank Loan Tie-ups</span>
                  <span className="font-medium text-slate-800">{property.bankLoanApprovedBy || 'SBI, HDFC, ICICI, Axis Bank'}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 4: Description & Target Audience */}
        <div className="space-y-2">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1">
            <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono">
              3. MANDATORY VERIFICATION DOCUMENTS ({property.propertySource === 'COMPANY_OWNED' ? 'COMPANY-OWNED' : 'EXTERNAL SOURCE'})
            </span>
            <Link
              to="/document-verification"
              className="text-[11px] font-semibold text-teal-700 hover:underline"
            >
              Manage in Document Verification &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {MANDATORY_DOCUMENT_DEFS.map((docDef) => {
              const doc = property.documents?.[docDef.key] || {};
              const url = getFullFileUrl(doc.url);
              const status = !doc.url ? 'MISSING' : doc.status || 'PENDING';
              return (
                <div key={docDef.key} className="p-3 rounded-lg border border-slate-200 bg-slate-50/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{docDef.label}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                      status === 'VERIFIED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : status === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : status === 'PENDING'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {status}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-600">{doc[docDef.numberField] || 'No ref no.'}</p>
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-teal-700 font-semibold hover:underline">
                      <ExternalLink className="w-3 h-3" />
                      <span>{doc.fileName || 'Open Document'}</span>
                    </a>
                  ) : (
                    <span className="text-[11px] text-rose-600 font-medium">Document not uploaded</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {property.description && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 border-b border-slate-300 pb-1">
              <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono">
                3. PROPERTY DESCRIPTION & PARTICULARS
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line text-justify pt-1">
              {property.description}
            </p>
            {Array.isArray(property.suitableFor) && property.suitableFor.length > 0 && (
              <div className="pt-2 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Suitable For:</span>
                {property.suitableFor.map((tag, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section 5: Verified Amenities */}
        {Array.isArray(property.amenities) && property.amenities.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 border-b border-slate-300 pb-1">
              <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono">
                4. VERIFIED AMENITIES & FACILITIES
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1 text-xs">
              {property.amenities.map((amenity, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 p-1.5 rounded bg-slate-50 border border-slate-200 font-medium text-slate-800"
                >
                  <CheckCircle2 size={13} className="text-teal-700 flex-shrink-0" />
                  <span className="truncate">{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section: Custom Specifications & Attributes */}
        {Array.isArray(property.customFields) && property.customFields.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 border-b border-slate-300 pb-1">
              <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono">
                CUSTOM SPECIFICATIONS & ATTRIBUTES
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1 text-xs">
              {property.customFields.map((cf, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200"
                >
                  <span className="text-slate-500 font-medium truncate mr-2">{cf.label}:</span>
                  <span className="font-bold text-slate-900 truncate">{cf.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 6: Digital Assets & Virtual Links */}
        {(property.floorPlanUrl || property.videoUrl || property.virtualTourUrl || property.brochureUrl) && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 border-b border-slate-300 pb-1">
              <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono">
                5. DIGITAL ASSETS & MEDIA LINKS
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1 text-xs">
              {property.floorPlanUrl && (
                <a
                  href={property.floorPlanUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-teal-800 hover:bg-slate-100 font-semibold"
                >
                  <span>Floor Plan View</span>
                  <ExternalLink size={12} />
                </a>
              )}
              {property.videoUrl && (
                <a
                  href={property.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-teal-800 hover:bg-slate-100 font-semibold"
                >
                  <span>Video Tour</span>
                  <Video size={12} />
                </a>
              )}
              {property.virtualTourUrl && (
                <a
                  href={property.virtualTourUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-teal-800 hover:bg-slate-100 font-semibold"
                >
                  <span>360° Virtual Tour</span>
                  <Compass size={12} />
                </a>
              )}
              {property.brochureUrl && (
                <a
                  href={property.brochureUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-teal-800 hover:bg-slate-100 font-semibold"
                >
                  <span>Project Brochure PDF</span>
                  <FileSpreadsheet size={12} />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Section 7: Confidential Internal Registry (Owner & Representatives) */}
        {(property.clientSellerDetails?.name || property.owner || activeReps.length > 0) && (
          <div className="space-y-2 pt-2 border-t-2 border-dashed border-slate-300">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1">
              <span className="text-[11px] font-black tracking-wider text-slate-800 uppercase font-mono flex items-center gap-1.5">
                <Lock size={12} className="text-amber-700" />
                <span>6. CONFIDENTIAL MANDATE & LEAD ROUTING</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500 uppercase">
                Admin & Assigned Partner Access Only
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* Homeowner / Client Record */}
              <div className="border border-slate-300 rounded p-3 bg-amber-50/40 text-xs space-y-1.5">
                <div className="flex items-center justify-between border-b border-amber-200/80 pb-1">
                  <span className="font-bold text-slate-900 uppercase text-[10px]">Client / Seller Record</span>
                  <span className="text-[10px] font-mono text-amber-800 bg-amber-100 px-1 rounded">Hidden from Public</span>
                </div>
                <div className="space-y-1 pt-0.5">
                  <p><span className="text-slate-500 text-[11px]">Name:</span> <strong className="text-slate-900">{property.clientSellerDetails?.name || property.owner?.name || 'Homeowner'}</strong> ({property.clientSellerDetails?.listedBy || property.owner?.role || 'CLIENT'})</p>
                  <p><span className="text-slate-500 text-[11px]">Contact:</span> <strong className="font-mono text-slate-900">{property.clientSellerDetails?.phone || property.owner?.phone || 'N/A'}</strong></p>
                  {property.clientSellerDetails?.whatsapp && (
                    <p><span className="text-slate-500 text-[11px]">WhatsApp:</span> <strong className="font-mono text-teal-800">{property.clientSellerDetails.whatsapp}</strong></p>
                  )}
                  {property.clientSellerDetails?.email && (
                    <p><span className="text-slate-500 text-[11px]">Email:</span> <span className="font-mono text-slate-800">{property.clientSellerDetails.email}</span></p>
                  )}
                  {property.clientSellerDetails?.notes && (
                    <p className="italic text-slate-600 bg-white/70 p-1.5 rounded border border-amber-200 text-[11px]">
                      Mandate Notes: {property.clientSellerDetails.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Allocated Representatives */}
              <div className="border border-slate-300 rounded p-3 bg-teal-50/40 text-xs space-y-1.5">
                <div className="flex items-center justify-between border-b border-teal-200 pb-1">
                  <span className="font-bold text-slate-900 uppercase text-[10px]">Allocated Representative(s)</span>
                  <span className="text-[10px] font-mono text-teal-800 bg-teal-100 px-1 rounded">Lead Routing</span>
                </div>
                <div className="space-y-1.5 pt-0.5">
                  {activeReps.length > 0 ? (
                    activeReps.map((rep, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white/80 p-1.5 rounded border border-teal-100 text-[11px]">
                        <div>
                          <strong className="text-slate-900">{rep.name || rep.agencyName}</strong>
                          <span className="text-slate-500 block font-mono">{rep.phone || rep.contactPhone}</span>
                        </div>
                        <span className="text-[9px] font-bold text-teal-800 bg-teal-100 px-1.5 py-0.5 rounded">
                          {rep.role || 'AGENT'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 italic text-[11px]">
                      Desk Team (Default) — Leads route to Central Admin Desk.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Document Footer (PDF Stamp / Signature line) */}
        <div className="border-t-2 border-slate-800 pt-4 mt-8 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 font-mono gap-2">
          <span>NAGPUR REAL ESTATE PLATFORM • OFFICIAL PROPERTY DOSSIER</span>
          <span>SYSTEM GENERATED • VERIFIED AUDIT TRAIL</span>
        </div>
      </div>

      {/* Bottom Moderation Action Card */}
      {property.status === 'PENDING_REVIEW' ? (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 border-2 border-amber-300 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-bold text-slate-900 block">
                Inspection Complete? Take Moderation Action
              </span>
              <span className="text-[11px] text-slate-600">
                Approve this listing to publish live on the platform with allocated representative, or reject with feedback to the owner.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                setRejectionReason('');
                setReviewNotes('');
                setRejectModalOpen(true);
              }}
              disabled={rejectMutation.isPending}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-300 text-xs font-bold transition shadow-2xs disabled:opacity-50"
            >
              <X size={15} />
              <span>Reject Listing</span>
            </button>
            <button
              type="button"
              onClick={handleOpenApproveModal}
              disabled={approveMutation.isPending}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs disabled:opacity-50"
            >
              <Check size={16} />
              <span>Approve & Allocate Agent</span>
            </button>
          </div>
        </div>
      ) : fromModeration ? (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-2xs">
          <button
            type="button"
            onClick={handleBackToModeration}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-teal-800 text-xs font-bold transition shadow-2xs"
          >
            <ArrowLeft size={14} />
            <span>Back to Moderation Queue</span>
          </button>

          <button
            type="button"
            onClick={handleBackToListings}
            className="text-xs text-slate-500 hover:text-slate-800 font-semibold transition"
          >
            Go to Listings Management &rarr;
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-2xs">
          <button
            type="button"
            onClick={handleBackToListings}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-2xs"
          >
            <ArrowLeft size={14} />
            <span>Back to Listings</span>
          </button>

          <Link
            to={`/listings/edit/${property._id}`}
            state={location.state}
            className="text-xs text-teal-700 hover:text-teal-900 font-semibold transition flex items-center gap-1"
          >
            <Edit2 size={13} />
            <span>Edit Property &rarr;</span>
          </Link>
        </div>
      )}

      {/* Approve & Allocate Agent Modal */}
      {approveModalOpen && (
        <Modal
          isOpen={approveModalOpen}
          onClose={() => setApproveModalOpen(false)}
          title="Approve & Allocate Agent to Listing"
          subtitle="Assign a verified broker or staff member to handle buyer calls & inquiries"
          maxWidth="max-w-lg"
        >
          <form onSubmit={handleApproveSubmit} className="space-y-4 text-xs">
            {/* Target Property Summary */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider">
                  Target Property
                </span>
                <span className="font-bold text-slate-900 font-mono text-xs">
                  {formatIndianPrice(property.price)}
                </span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm truncate">
                {property.title}
              </h4>
              <div className="text-[11px] text-slate-500 flex items-center gap-2">
                <span>{property.localityName || 'Nagpur'}</span>
                <span>&bull;</span>
                <span>{property.areaSqFt} Sq.Ft</span>
                {property.bedrooms > 0 && (
                  <>
                    <span>&bull;</span>
                    <span>{property.bedrooms} BHK</span>
                  </>
                )}
              </div>
            </div>

            {/* Owner Privacy Shield Notice */}
            <div className="p-3 bg-amber-50/90 border border-amber-200/90 rounded-xl text-amber-900">
              <div className="flex items-center gap-2 font-bold text-xs mb-1 text-amber-950">
                <UserCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <span>Submitted by End-User (Owner Details Kept Private)</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Owner: <strong>{property.clientSellerDetails?.name || property.owner?.name || 'User'}</strong> (+91 {property.clientSellerDetails?.phone || property.owner?.phone || 'N/A'}).
                The public website will <strong>NOT</strong> expose this user's phone number. All incoming buyer calls and WhatsApp inquiries will route directly to the allocated agent below.
              </p>
            </div>

            {/* Agent / Staff Allocation Field (Multi-Rep Supported) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Allocate Representatives (Agents / Staff) *</span>
                <span className="text-[10px] text-teal-700 font-semibold font-mono">
                  Primary shows on Public Marketplace
                </span>
              </label>

              {/* Selected List */}
              <div className="space-y-1.5">
                {selectedAgentIds.map((repId, idx) => {
                  const details = getRepDetails(repId);
                  const isPrimary = idx === 0;
                  return (
                    <div
                      key={repId}
                      className={`p-2 rounded-lg flex items-center justify-between border ${
                        isPrimary ? 'bg-teal-50/80 border-teal-300' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900 truncate block">{details.name}</span>
                          <span className="text-[10px] text-slate-500">
                            {details.label} {details.phone ? `• +91 ${details.phone}` : ''}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 flex-shrink-0">
                        {isPrimary ? (
                          <span className="text-[9px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                            PRIMARY
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAgentIds((prev) => [repId, ...prev.filter((id) => id !== repId)]);
                            }}
                            className="text-[10px] font-semibold text-teal-700 hover:text-teal-900 hover:underline"
                          >
                            Set Primary
                          </button>
                        )}
                        {selectedAgentIds.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAgentIds((prev) => prev.filter((id) => id !== repId));
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Co-assigned Rep Dropdown */}
              <div className="pt-1">
                <select
                  value=""
                  onChange={(e) => {
                    const newId = e.target.value;
                    if (newId && !selectedAgentIds.includes(newId)) {
                      setSelectedAgentIds((prev) => [...prev, newId]);
                    }
                  }}
                  className="w-full p-2 rounded-lg border border-slate-300 text-xs bg-slate-50 focus:bg-white focus:border-teal-600 outline-none"
                >
                  <option value="">-- Add another representative (Agent or Builder) --</option>
                  {agents.length > 0 && (
                    <optgroup label="🏢 Certified Real Estate Agents">
                      {agents
                        .filter((agent) => !selectedAgentIds.includes(agent._id))
                        .map((agent) => (
                          <option key={agent._id} value={agent._id}>
                            {agent.label}
                          </option>
                        ))}
                    </optgroup>
                  )}
                  {builders.length > 0 && (
                    <optgroup label="🏗️ Registered Builders & Developers">
                      {builders
                        .filter((builder) => !selectedAgentIds.includes(builder._id))
                        .map((builder) => (
                          <option key={builder._id} value={builder._id}>
                            {builder.label}
                          </option>
                        ))}
                    </optgroup>
                  )}
                </select>
              </div>
            </div>

            {/* Review Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Moderation Verification Notes
              </label>
              <input
                type="text"
                value={approveReviewNotes}
                onChange={(e) => setApproveReviewNotes(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-none focus:border-teal-600"
                placeholder="e.g. 7/12 extract verified, documents compliant."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setApproveModalOpen(false)}
                className="py-2 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={approveMutation.isPending || selectedAgentIds.length === 0}
                className="py-2 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                {approveMutation.isPending ? (
                  <span>Publishing Listing...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Approve & Publish Live</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Reject Listing Modal */}
      {rejectModalOpen && (
        <Modal
          isOpen={rejectModalOpen}
          onClose={() => setRejectModalOpen(false)}
          title="Reject Listing"
          subtitle={`Property: ${property.title || 'Listing'}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Select Reason *
              </label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {REJECTION_PRESETS.map((preset, idx) => (
                  <label
                    key={idx}
                    className="flex items-start space-x-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer text-xs"
                  >
                    <input
                      type="radio"
                      name="rejectionPreset"
                      checked={rejectionReason === preset}
                      onChange={() => setRejectionReason(preset)}
                      className="mt-0.5 text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700">{preset}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Custom Reason / Notes
              </label>
              <textarea
                rows={2}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Specify rejection details..."
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-medium outline-none focus:border-slate-400"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="py-1.5 px-3 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rejectMutation.isPending || !rejectionReason.trim()}
                className="py-1.5 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
              >
                {rejectMutation.isPending ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default PropertyViewPage;
