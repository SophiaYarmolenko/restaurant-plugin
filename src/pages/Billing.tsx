import { useTranslation } from '../i18n';

const cardStyle: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 20, padding: 24,
  boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)',
};

const invoices = [
  { period: 'December 2026', paidOn: '1 Dec 2026', amount: '50 zl', status: 'Paid' },
  { period: 'November 2026', paidOn: '1 Nov 2026', amount: '50 zl', status: 'Paid' },
  { period: 'October 2026', paidOn: '1 Oct 2026', amount: '50 zl', status: 'Paid' },
  { period: 'September 2026', paidOn: '1 Sep 2026', amount: '50 zl', status: 'Paid' },
];

export default function Billing() {
  const { t } = useTranslation();

  return (
    <div style={{ padding: '32px 36px 48px', animation: 'enjIn .25s ease both' }}>
      <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>{t('billing.title')}</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 20, marginTop: 24, alignItems: 'stretch' }}>
        <div style={cardStyle}>
          <div style={{ fontSize: 17, fontWeight: 900 }}>{t('billing.currentPlan')}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
            <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '-.6px' }}>{t('billing.partner')}</div>
            <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: '.8px', color: '#1E7A3E', background: 'rgba(52,168,83,.14)', padding: '5px 10px', borderRadius: 99 }}>{t('billing.active')}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginTop: 14 }}>
            <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-1px' }}>50 zl</div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.45)' }}>{t('billing.perMonth')}</div>
          </div>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.55)', marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(35,37,58,.07)' }}>
            {t('billing.nextCharge')}
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', height: 42, borderRadius: 12,
            background: '#fff', border: '1.5px solid rgba(35,37,58,.13)', fontSize: 14, fontWeight: 800,
            cursor: 'pointer', marginTop: 14,
          }}>
            {t('billing.deactivate')}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: 17, fontWeight: 900 }}>{t('billing.paymentMethod')}</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' as const, padding: '26px 10px 22px' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 15, background: 'rgba(35,37,58,.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(35,37,58,.35)',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2.6" y="5" width="18.8" height="14" rx="3" />
                <line x1="2.6" y1="10" x2="21.4" y2="10" />
              </svg>
            </div>
            <div style={{ fontSize: 15, fontWeight: 900, marginTop: 13 }}>{t('billing.noPaymentMethod')}</div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 5, lineHeight: 1.45, maxWidth: 280 }}>
              {t('billing.addPaymentHint')}
            </div>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 42,
            borderRadius: 12, background: '#fff', border: '1.5px dashed rgba(35,37,58,.2)',
            color: '#F4574D', fontSize: 14, fontWeight: 800, cursor: 'pointer', marginTop: 'auto',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            {t('billing.addPaymentMethod')}
          </div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 20, padding: 24, marginTop: 20, boxShadow: '0 2px 12px rgba(35,37,58,.06)', border: '1px solid rgba(35,37,58,.05)' }}>
        <div style={{ fontSize: 17, fontWeight: 900 }}>{t('billing.invoices')}</div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 10 }}>
          {invoices.map((inv, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '15px 0', borderTop: '1px solid rgba(35,37,58,.07)' }}>
              <div style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 800 }}>{inv.period}</div>
              <div style={{ flex: 'none', fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.45)', width: 120 }}>{inv.paidOn}</div>
              <div style={{ flex: 'none', fontSize: 15, fontWeight: 900, width: 90, textAlign: 'right' as const }}>{inv.amount}</div>
              <div style={{ flex: 'none', fontSize: '12.5px', fontWeight: 800, color: '#1E7A3E', background: 'rgba(52,168,83,.13)', padding: '4px 10px', borderRadius: 99, width: 52, textAlign: 'center' as const }}>{t('billing.paid')}</div>
              <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 7, fontSize: '13.5px', fontWeight: 800, color: '#F4574D', cursor: 'pointer' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11" /><polyline points="7.5 11 12 15.5 16.5 11" /><line x1="5" y1="19.5" x2="19" y2="19.5" /></svg>
                PDF
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
