import { useApp } from '../../context/AppContext';
import useCatalog, { taxonomyFor } from '../../hooks/useCatalog';
import ImageUploader from '../common/ImageUploader';

export const EXTRA_ENTITIES = ['directory', 'agriculture', 'marketplace', 'help', 'health', 'education'];
export const emptyExtra = () => ({ category: '', subcategory: '', description: '', price: '', priceUnit: '', availability: '', condition: '', bookingMode: '', budget: '', neededBy: '', contactPref: '' });
// ISO / SQL datetime -> value for <input type="datetime-local">
export const toLocalInput = (v) => { if (!v) return ''; const d = new Date(v); return Number.isNaN(d.getTime()) ? '' : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

// Extra structured fields appended to the existing EntityForm for service, marketplace and requirement types
export default function ExtraFields({ entity, extra, images, onExtra, onImages }) {
  const { tr, lang } = useApp();
  const c = useCatalog();
  if (!EXTRA_ENTITIES.includes(entity)) return null;
  const tax = taxonomyFor(c, entity), set = (k) => (e) => onExtra({ ...extra, [k]: e.target.value });
  const subs = tax[extra.category]?.sub || [];
  const isService = ['directory', 'agriculture'].includes(entity), isSale = entity === 'marketplace', isReq = entity === 'help';
  return (
    <fieldset className="extra-fields">
      <legend>{isReq ? tr('Requirement details', 'जरूरत का विवरण') : isSale ? tr('Item details', 'सामान का विवरण') : tr('Service details', 'सेवा का विवरण')}</legend>
      <div className="two">
        <label>{tr('Category', 'श्रेणी')}<select value={extra.category} onChange={(e) => onExtra({ ...extra, category: e.target.value, subcategory: '' })}>
          <option value="">-</option>{Object.entries(tax).map(([k, v]) => <option key={k} value={k}>{lang === 'hi' ? v.hi : v.en}</option>)}</select></label>
        {subs.length > 0 && <label>{tr('Subcategory', 'उप-श्रेणी')}<select value={extra.subcategory} onChange={set('subcategory')}><option value="">-</option>{subs.map((s) => <option key={s}>{s}</option>)}</select></label>}
      </div>
      <label>{tr('Description', 'विवरण')}<textarea rows={3} maxLength={2000} value={extra.description} onChange={set('description')} /></label>
      {(isService || isSale) && <div className="two">
        <label>{tr('Price (₹)', 'कीमत (₹)')}<input inputMode="decimal" value={extra.price} onChange={set('price')} /></label>
        <label>{tr('Price unit', 'कीमत की इकाई')}<select value={extra.priceUnit} onChange={set('priceUnit')}><option value="">-</option>{(c?.priceUnits || []).map((u) => <option key={u}>{u}</option>)}</select></label>
      </div>}
      {(isService || isSale) && <div className="two">
        <label>{tr('Availability', 'उपलब्धता')}<select value={extra.availability} onChange={set('availability')}><option value="">-</option>{['available', 'busy', 'unavailable', ...(isSale ? ['sold'] : [])].map((u) => <option key={u}>{u}</option>)}</select></label>
        {isSale && <label>{tr('Condition', 'हालत')}<select value={extra.condition} onChange={set('condition')}><option value="">-</option>{(c?.conditions || []).map((u) => <option key={u}>{u}</option>)}</select></label>}
        {isService && <label>{tr('How to get service', 'सेवा कैसे लें')}<select value={extra.bookingMode} onChange={set('bookingMode')}><option value="">{tr('Booking (default)', 'बुकिंग (डिफ़ॉल्ट)')}</option><option value="booking">{tr('Booking', 'बुकिंग')}</option><option value="contact">{tr('Direct contact only', 'सिर्फ सीधा संपर्क')}</option></select></label>}
      </div>}
      {isReq && <>
        <div className="two">
          <label>{tr('Budget (₹, optional)', 'बजट (₹, वैकल्पिक)')}<input inputMode="decimal" value={extra.budget} onChange={set('budget')} /></label>
          <label>{tr('Needed on (date & time)', 'कब चाहिए')}<input type="datetime-local" value={extra.neededBy} onChange={set('neededBy')} /></label>
        </div>
        <label>{tr('How should providers contact you?', 'प्रदाता आपसे कैसे संपर्क करें?')}<select value={extra.contactPref} onChange={set('contactPref')}><option value="">-</option>{(c?.contactPrefs || []).map((u) => <option key={u}>{u}</option>)}</select></label>
      </>}
      <ImageUploader value={images} onChange={onImages} label={tr('More photos', 'और फोटो')} />
    </fieldset>
  );
}
