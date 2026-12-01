import { useEffect, useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { useAuth } from '../../auth/context/AuthContext'
import { useLatestRequest } from '../../../lib/use-latest-request'
import { WfoLayout, WfoPageHeader } from '../components/WfoLayout'
import { EmptyPanel, ErrorPanel, LoadingRows } from '../components/wfo-ui'
import { useOrgScopedResource } from '../lib/useOrgScopedResource'
import { formatMoney } from '../payslip/money'
import type { PayslipDocumentData } from '../payslip/payslip-document'
import { PayslipOnScreen } from '../payslip/PayslipOnScreen'
import { useOrganizationLogo } from '../payslip/use-organization-logo'
import { PayslipTemplateDialog } from '../payslip/PayslipTemplateDialog'
import { monthYear } from '../payslip/payslip-view'
import { getPayslipDocument, listMyPayslips, type MyPayslipListItem } from '../services/wfo-payroll.service'
import '../payslip/payslip.css'

const INTERFACE_CODE = 'WFO_MY_PAYSLIPS'

/**
 * My Payslips: a month list (newest first, year filter) and the selected payslip on screen -- net against deductions,
 * Earnings and Deductions, year-to-date cards, and Download PDF with a template picker. The list is the caller's own published
 * payslips (fn_my_payslips); the detail and the download both go through fn_payslip_document, which re-checks ownership and
 * the DOWNLOAD privilege on the server. The button is hidden without DOWNLOAD as a courtesy only.
 */
export function MyPayslipsPage() {
  const { hasPrivilege } = useAuth()
  const orgLogo = useOrganizationLogo()
  const payslips = useOrgScopedResource(listMyPayslips, [])
  const beginRequest = useLatestRequest()
  const [year, setYear] = useState<string>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [doc, setDoc] = useState<PayslipDocumentData | null>(null)
  const [docError, setDocError] = useState<unknown>(null)
  const [docLoading, setDocLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [reloadTick, setReloadTick] = useState(0)

  const sorted = useMemo(() => [...(payslips.data ?? [])].sort((a, b) => b.period_start.localeCompare(a.period_start)), [payslips.data])
  const years = useMemo(() => [...new Set(sorted.map((p) => p.period_start.slice(0, 4)))], [sorted])
  const visible = year === 'all' ? sorted : sorted.filter((p) => p.period_start.startsWith(year))

  // Select the newest month once the list arrives (and again after an organization switch clears it).
  useEffect(() => {
    if (!payslips.data) { setSelectedId(null); setDoc(null); return }
    setSelectedId((current) => (current && payslips.data!.some((p) => p.payslip_id === current) ? current : sorted[0]?.payslip_id ?? null))
  }, [payslips.data, sorted])

  useEffect(() => {
    if (!selectedId) { setDoc(null); return }
    const isCurrent = beginRequest()
    setDoc(null); setDocError(null); setDocLoading(true)
    getPayslipDocument(selectedId, false)
      .then((d) => { if (isCurrent()) setDoc(d) })
      .catch((e) => { if (isCurrent()) setDocError(e) })
      .finally(() => { if (isCurrent()) setDocLoading(false) })
  }, [selectedId, beginRequest, reloadTick])

  const canDownload = hasPrivilege(INTERFACE_CODE, 'DOWNLOAD')
  const select = (item: MyPayslipListItem) => setSelectedId(item.payslip_id)

  return <WfoLayout>
    <WfoPageHeader breadcrumb={{ module: 'My Workspace' }} title="My Payslips" description="Your published payslips, month by month." />
    <section className="wfo-content">
      {payslips.isLoading && !payslips.data ? <LoadingRows label="Loading your payslips" />
        : payslips.error ? <ErrorPanel error={payslips.error} fallback="Your payslips could not be loaded." onRetry={payslips.reload} />
          : !sorted.length ? <EmptyPanel title="No payslips yet">No payslips yet. They appear here after payroll publishes them.</EmptyPanel>
            : <div className="ps-page">
              <nav className="ps-months" aria-label="Payslip months">
                <label style={{ display: 'grid', gap: 4, fontSize: '0.8rem' }}>Year
                  <select value={year} onChange={(e) => setYear(e.target.value)}>
                    <option value="all">All years</option>
                    {years.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </label>
                {visible.map((p) => (
                  <button key={p.payslip_id} type="button" className="ps-month" aria-current={p.payslip_id === selectedId} onClick={() => select(p)}>
                    <span>{monthYear(p.period_start)}</span><small>{formatMoney(p.net_pay, p.currency_code)}</small>
                  </button>
                ))}
              </nav>
              <div>
                {docLoading ? <LoadingRows label="Loading payslip" rows={3} />
                  : docError ? <ErrorPanel error={docError} fallback="This payslip could not be loaded." onRetry={() => setReloadTick((t) => t + 1)} />
                    : doc ? <PayslipOnScreen doc={doc} orgLogo={orgLogo} actions={canDownload ? (
                      <button type="button" className="button secondary small" onClick={() => setDownloading(true)}><Download size={14} aria-hidden="true" /> Download PDF</button>
                    ) : undefined} />
                      : <EmptyPanel title="Select a month">Choose a payslip from the list.</EmptyPanel>}
              </div>
            </div>}
      {downloading && selectedId && <PayslipTemplateDialog payslipId={selectedId} onClose={() => setDownloading(false)} />}
    </section>
  </WfoLayout>
}
