import React, { useEffect, useState } from 'react'

type Entry = { vendor: string; amount: number }

const CostsByVendorPage: React.FC = () => {
  const [data, setData] = useState<Entry[]>([])
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/reports/costs-by-vendor?project_id=1')
        if (res.ok) {
          const json = await res.json()
          // json.byVendor maps vendor_id to sum; convert to label-friendly list
          const map = json.byVendor || {}
          const rows: Entry[] = Object.entries(map).map(([vendorId, amount]) => ({ vendor: vendorId, amount: Number(amount) }))
          setData(rows)
        }
      } catch {
        // ignore
      }
    }
    load()
  }, [])
  const max = data.reduce((m, d) => Math.max(m, d.amount), 1)
  return (
    <div style={{ padding: 16 }}>
      <h1>Costs by Vendor</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
        {data.map((r) => (
          <div key={r.vendor} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 120 }}>{r.vendor}</span>
            <div style={{ height: 12, background: '#eee', flex: 1, position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(r.amount / Math.max(1, max)) * 100}%`, background: '#3b82f6' }} />
            </div>
            <span style={{ minWidth: 80, textAlign: 'right' }}>{r.amount}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CostsByVendorPage
