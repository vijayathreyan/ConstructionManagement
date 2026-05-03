import React from 'react'

type BudgetRow = {
  vendor: string
  budget: number
  spent: number
  currency: string
}

const BudgetsPage: React.FC = () => {
  // simple placeholder data for MVP
  const data: BudgetRow[] = [
    { vendor: 'Site Prep Co', budget: 5000, spent: 3200, currency: 'USD' },
    { vendor: 'Concrete & Materials', budget: 15000, spent: 8000, currency: 'USD' },
    { vendor: 'Electrical', budget: 8000, spent: 2400, currency: 'USD' },
  ]

  const totalBudget = data.reduce((a, b) => a + b.budget, 0)
  const totalSpent = data.reduce((a, b) => a + b.spent, 0)

  return (
    <div style={{ padding: 16 }}>
      <h1>Budgets</h1>
      <div className="card" style={{ marginBottom: 16 }}>
        <div><strong>Total Budget</strong>: {totalBudget} USD</div>
        <div><strong>Total Spent</strong>: {totalSpent} USD</div>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: 8 }}>Vendor</th>
              <th style={{ textAlign: 'right', padding: 8 }}>Budget</th>
              <th style={{ textAlign: 'right', padding: 8 }}>Spent</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r, idx) => (
              <tr key={idx}>
                <td style={{ padding: 8 }}>{r.vendor}</td>
                <td style={{ padding: 8, textAlign: 'right' }}>{r.budget} {r.currency}</td>
                <td style={{ padding: 8, textAlign: 'right' }}>{r.spent} {r.currency}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default BudgetsPage
