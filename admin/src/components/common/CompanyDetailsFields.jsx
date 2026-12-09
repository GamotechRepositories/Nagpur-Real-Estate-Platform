import React from 'react';
import { Building2, Globe, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { COMPANY_ENTITY_TYPES } from '../../config/propertyFormats';

export const DEFAULT_COMPANY_DETAILS = {
  companyName: '',
  entityType: 'PRIVATE_LIMITED',
  gstNumber: '',
  panNumber: '',
  cinOrRegistrationNumber: '',
  reraNumber: '',
  establishedYear: '',
  teamSize: '',
  registeredAddress: '',
  city: 'Nagpur',
  state: 'Maharashtra',
  pincode: '',
  officialEmail: '',
  officialPhone: '',
  websiteUrl: '',
  authorizedSignatory: '',
  designation: '',
  serviceCategories: '',
};

export const CompanyDetailsFields = ({ companyDetails = {}, onChange }) => {
  const cd = { ...DEFAULT_COMPANY_DETAILS, ...companyDetails };
  const setField = (key, val) => onChange({ ...cd, [key]: val });
  const servicesText = Array.isArray(cd.serviceCategories)
    ? cd.serviceCategories.join(', ')
    : cd.serviceCategories || '';

  return (
    <div className="sm:col-span-2 pt-3 border-t border-slate-200 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-teal-600" />
          <span>Standardized Company Details Format (Agent Agency Profile)</span>
        </h4>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
          Zameen Par Standard
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Registered Company Name</label>
          <input
            type="text"
            value={cd.companyName}
            onChange={(e) => setField('companyName', e.target.value)}
            placeholder="e.g. Sharma Real Estate Consultants Pvt. Ltd."
            className="w-full p-2 rounded-lg border border-slate-200 font-medium outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Legal Entity Type</label>
          <select
            value={cd.entityType || 'PRIVATE_LIMITED'}
            onChange={(e) => setField('entityType', e.target.value)}
            className="w-full p-2 rounded-lg border border-slate-200 font-medium bg-white outline-none focus:border-teal-600"
          >
            {COMPANY_ENTITY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">GSTIN Number</label>
          <input
            type="text"
            value={cd.gstNumber}
            onChange={(e) => setField('gstNumber', e.target.value.toUpperCase())}
            placeholder="27AABCS1429B1Z5"
            className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">PAN Number</label>
          <input
            type="text"
            value={cd.panNumber}
            onChange={(e) => setField('panNumber', e.target.value.toUpperCase())}
            placeholder="AABCS1429B"
            className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">CIN / LLPIN / Reg. Number</label>
          <input
            type="text"
            value={cd.cinOrRegistrationNumber}
            onChange={(e) => setField('cinOrRegistrationNumber', e.target.value.toUpperCase())}
            placeholder="U70100MH2014PTC256412"
            className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none focus:border-teal-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Est. Year</label>
            <input
              type="number"
              value={cd.establishedYear}
              onChange={(e) => setField('establishedYear', e.target.value)}
              placeholder="2014"
              className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none focus:border-teal-600"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Team Size</label>
            <input
              type="number"
              value={cd.teamSize}
              onChange={(e) => setField('teamSize', e.target.value)}
              placeholder="14"
              className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-slate-700 font-semibold mb-1">Registered Office Address</label>
          <input
            type="text"
            value={cd.registeredAddress}
            onChange={(e) => setField('registeredAddress', e.target.value)}
            placeholder="Suite 302, Lotus Business Square, WHC Road, Dharampeth"
            className="w-full p-2 rounded-lg border border-slate-200 outline-none focus:border-teal-600"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 sm:col-span-2">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">City</label>
            <input
              type="text"
              value={cd.city}
              onChange={(e) => setField('city', e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-200 outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">State</label>
            <input
              type="text"
              value={cd.state}
              onChange={(e) => setField('state', e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-200 outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Pincode</label>
            <input
              type="text"
              value={cd.pincode}
              onChange={(e) => setField('pincode', e.target.value)}
              placeholder="440010"
              className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Official Corporate Email</label>
          <input
            type="email"
            value={cd.officialEmail}
            onChange={(e) => setField('officialEmail', e.target.value)}
            placeholder="desk@company.in"
            className="w-full p-2 rounded-lg border border-slate-200 outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Official Desk Phone</label>
          <input
            type="text"
            value={cd.officialPhone}
            onChange={(e) => setField('officialPhone', e.target.value)}
            placeholder="+91 9822011223"
            className="w-full p-2 rounded-lg border border-slate-200 font-mono outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Authorized Signatory</label>
          <input
            type="text"
            value={cd.authorizedSignatory}
            onChange={(e) => setField('authorizedSignatory', e.target.value)}
            placeholder="Full Name"
            className="w-full p-2 rounded-lg border border-slate-200 outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Signatory Designation</label>
          <input
            type="text"
            value={cd.designation}
            onChange={(e) => setField('designation', e.target.value)}
            placeholder="Managing Director / Partner"
            className="w-full p-2 rounded-lg border border-slate-200 outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Website URL</label>
          <input
            type="text"
            value={cd.websiteUrl}
            onChange={(e) => setField('websiteUrl', e.target.value)}
            placeholder="https://company.in"
            className="w-full p-2 rounded-lg border border-slate-200 outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Service Categories (Comma separated)</label>
          <input
            type="text"
            value={servicesText}
            onChange={(e) => setField('serviceCategories', e.target.value)}
            placeholder="Residential Sales, Commercial Leasing, Land Advisory"
            className="w-full p-2 rounded-lg border border-slate-200 outline-none"
          />
        </div>
      </div>
    </div>
  );
};

export const CompanyDetailsCard = ({ agent }) => {
  const c = agent?.companyDetails || {};
  const entityLabel =
    COMPANY_ENTITY_TYPES.find((t) => t.value === c.entityType)?.label || c.entityType || 'Not specified';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-teal-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Standardized Company Information Profile
            </h3>
            <p className="text-[11px] text-slate-500">
              Official legal entity, statutory tax/RERA registrations, and signatory details
            </p>
          </div>
        </div>
        {c.entityType && (
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-teal-50 text-teal-800 border border-teal-200 self-start">
            {entityLabel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Company Legal Name</span>
          <span className="font-bold text-slate-900">{c.companyName || agent?.agencyName || 'Not Provided'}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">GSTIN</span>
          <span className="font-mono font-semibold text-slate-800">{c.gstNumber || 'Not Provided'}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">PAN</span>
          <span className="font-mono font-semibold text-slate-800">{c.panNumber || 'Not Provided'}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">CIN / Registration No.</span>
          <span className="font-mono font-semibold text-slate-800">{c.cinOrRegistrationNumber || 'Not Provided'}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">MahaRERA Reg.</span>
          <span className="font-mono font-semibold text-teal-700 inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            {c.reraNumber || agent?.reraNumber || 'Not Provided'}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Est. Year & Team Size</span>
          <span className="font-semibold text-slate-800">
            {c.establishedYear ? `Est. ${c.establishedYear}` : 'N/A'} {c.teamSize ? `• ${c.teamSize} Specialists` : ''}
          </span>
        </div>
        <div className="sm:col-span-2">
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Registered Office Address</span>
          <span className="font-medium text-slate-800">
            {[c.registeredAddress, c.city, c.state, c.pincode].filter(Boolean).join(', ') || 'Not Provided'}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Authorized Signatory</span>
          <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-slate-400" />
            {c.authorizedSignatory || agent?.user?.name || 'Not Provided'}
            {c.designation ? ` (${c.designation})` : ''}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Official Email</span>
          <span className="font-medium text-slate-800 inline-flex items-center gap-1">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            {c.officialEmail || agent?.user?.email || 'Not Provided'}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Official Desk Phone</span>
          <span className="font-mono font-medium text-slate-800 inline-flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            {c.officialPhone || agent?.contactPhone || agent?.user?.phone || 'Not Provided'}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Website</span>
          {c.websiteUrl ? (
            <a
              href={c.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-700 font-semibold inline-flex items-center gap-1 hover:underline"
            >
              <Globe className="w-3.5 h-3.5" />
              {c.websiteUrl}
            </a>
          ) : (
            <span className="text-slate-400">Not Provided</span>
          )}
        </div>
      </div>

      {Array.isArray(c.serviceCategories) && c.serviceCategories.length > 0 && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
          {c.serviceCategories.map((svc, idx) => (
            <span
              key={idx}
              className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium"
            >
              {svc}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompanyDetailsFields;
