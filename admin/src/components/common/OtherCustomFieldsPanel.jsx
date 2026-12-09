import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import apiClient from '../../api/client';

/**
 * Renders Custom Field Name inputs whenever Admin picks "Other" for
 * Transaction Type (Buy/Rent/Land/Other), Category, or Subtype, plus
 * inline custom specification attributes synced with formData.customFields.
 */
export const OtherCustomFieldsPanel = ({
  formData,
  onFieldChange,
  onAddCustomField,
  onCustomFieldChange,
  onRemoveCustomField,
}) => {
  const { data: formatsData } = useQuery({
    queryKey: ['zameen-template-formats'],
    queryFn: async () => {
      const res = await apiClient.get('/templates/formats');
      return res.data?.data || {};
    },
    staleTime: 60 * 1000,
  });

  const isTxOther = formData.transactionType === 'OTHER';
  const isCatOther = formData.category === 'OTHER';
  const isSubtypeOther = formData.subtype === 'OTHER';

  if (!isTxOther && !isCatOther && !isSubtypeOther) {
    return null;
  }

  const savedOther = formatsData?.customOtherFields || {};
  const scoped = Array.isArray(savedOther.scopedOptions) ? savedOther.scopedOptions : [];
  const curTx = (formData.transactionType === 'LAND' || formData.category === 'LAND')
    ? 'LAND'
    : (formData.transactionType === 'RENT' ? 'RENT' : (formData.transactionType === 'OTHER' ? 'OTHER' : 'BUY'));
  const curCat = (curTx === 'LAND' ? (formData.landCategory || '') : (formData.category || '')).toUpperCase();

  const pickScoped = (scope, fallbackFlat) => {
    const exact = scoped
      .filter((o) => {
        if (o.scope !== scope) return false;
        if (scope === 'TRANSACTION') return true;
        const txOk = !o.transactionType || o.transactionType === curTx;
        if (scope === 'CATEGORY') return txOk;
        const catOk = !o.category || o.category === curCat || curCat === 'OTHER';
        return txOk && catOk;
      })
      .map((o) => o.label);
    return Array.from(new Set([...exact, ...(fallbackFlat || [])]));
  };

  const txSuggestions = pickScoped('TRANSACTION', savedOther.transactionFields);
  const catSuggestions = pickScoped('CATEGORY', savedOther.categoryFields);
  const subSuggestions = pickScoped('SUBTYPE', savedOther.subtypeFields);

  const setNamedValue = (name, value) => {
    onFieldChange({ target: { name, value, type: 'text' } });
  };

  return (
    <div className="md:col-span-2 lg:col-span-3 rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-teal-700" />
          <span className="text-xs font-bold text-teal-950">
            Custom "Other" Filter Details &amp; Custom Fields
          </span>
        </div>
        <button
          type="button"
          onClick={onAddCustomField}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold transition cursor-pointer"
        >
          <Plus size={12} />
          <span>Add Custom Field</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        {isTxOther && (
          <div>
            <label className="block text-[11px] font-bold text-teal-900 uppercase mb-1">
              Custom Transaction Field Name *
            </label>
            <input
              type="text"
              name="customTransactionLabel"
              value={formData.customTransactionLabel || ''}
              onChange={onFieldChange}
              placeholder="e.g. Lease, PG / Hostel, Joint Venture"
              className="w-full px-3 py-2 rounded-lg border border-teal-300 bg-white focus:border-teal-600 focus:outline-none text-xs font-semibold"
            />
            {txSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {txSuggestions.slice(0, 6).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setNamedValue('customTransactionLabel', lbl)}
                    className="px-2 py-0.5 rounded bg-white border border-teal-200 text-[10px] font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    + {lbl}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {isCatOther && (
          <div>
            <label className="block text-[11px] font-bold text-teal-900 uppercase mb-1">
              Custom Category Field Name *
            </label>
            <input
              type="text"
              name="customCategoryLabel"
              value={formData.customCategoryLabel || ''}
              onChange={onFieldChange}
              placeholder="e.g. Industrial Park, Institutional"
              className="w-full px-3 py-2 rounded-lg border border-teal-300 bg-white focus:border-teal-600 focus:outline-none text-xs font-semibold"
            />
            {catSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {catSuggestions.slice(0, 6).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setNamedValue('customCategoryLabel', lbl)}
                    className="px-2 py-0.5 rounded bg-white border border-teal-200 text-[10px] font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    + {lbl}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {isSubtypeOther && (
          <div>
            <label className="block text-[11px] font-bold text-teal-900 uppercase mb-1">
              Custom Subtype Field Name *
            </label>
            <input
              type="text"
              name="customSubtypeLabel"
              value={formData.customSubtypeLabel || ''}
              onChange={onFieldChange}
              placeholder="e.g. Studio Loft, Cold Storage, Kiosk"
              className="w-full px-3 py-2 rounded-lg border border-teal-300 bg-white focus:border-teal-600 focus:outline-none text-xs font-semibold"
            />
            {subSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {subSuggestions.slice(0, 6).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setNamedValue('customSubtypeLabel', lbl)}
                    className="px-2 py-0.5 rounded bg-white border border-teal-200 text-[10px] font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    + {lbl}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {Array.isArray(formData.customFields) && formData.customFields.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-teal-200/70">
          <span className="block text-[10px] font-bold text-teal-900 uppercase tracking-wide">
            Customized Property Fields ({formData.customFields.length})
          </span>
          {formData.customFields.map((cf, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white p-2 rounded-lg border border-teal-200">
              <input
                type="text"
                value={cf.label}
                onChange={(e) => onCustomFieldChange(idx, 'label', e.target.value)}
                placeholder="Field Name (e.g. Lease Term / Shed Height)"
                className="sm:w-1/3 px-2.5 py-1.5 rounded-md border border-slate-200 focus:border-teal-600 focus:outline-none text-xs font-semibold text-slate-800"
              />
              <input
                type="text"
                value={cf.value}
                onChange={(e) => onCustomFieldChange(idx, 'value', e.target.value)}
                placeholder="Field Value (e.g. 5 Years / 28 ft)"
                className="flex-1 px-2.5 py-1.5 rounded-md border border-slate-200 focus:border-teal-600 focus:outline-none text-xs text-slate-700"
              />
              <button
                type="button"
                onClick={() => onRemoveCustomField(idx)}
                className="p-1.5 rounded-md text-rose-500 hover:bg-rose-50 self-end sm:self-auto cursor-pointer"
                title="Remove custom field"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OtherCustomFieldsPanel;
