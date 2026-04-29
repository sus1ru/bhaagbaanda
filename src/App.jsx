import { useMemo, useState } from 'react'
import './App.css'

const money = new Intl.NumberFormat('en-NP', {
  style: 'currency',
  currency: 'NPR',
  maximumFractionDigits: 0,
})

function getSettlements(balances) {
  const creditors = balances
    .filter((person) => person.balance > 0)
    .map((person) => ({ ...person }))
  const debtors = balances
    .filter((person) => person.balance < 0)
    .map((person) => ({ ...person, balance: Math.abs(person.balance) }))

  const settlements = []
  let debtorIndex = 0
  let creditorIndex = 0

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex]
    const creditor = creditors[creditorIndex]
    const amount = Math.min(debtor.balance, creditor.balance)

    if (amount > 0.5) {
      settlements.push({
        from: debtor.name,
        to: creditor.name,
        amount,
      })
    }

    debtor.balance -= amount
    creditor.balance -= amount

    if (debtor.balance < 0.5) debtorIndex += 1
    if (creditor.balance < 0.5) creditorIndex += 1
  }

  return settlements
}

function App() {
  const [roommates, setRoommates] = useState([])
  const [expenses, setExpenses] = useState([])
  const [personName, setPersonName] = useState('')
  const [expense, setExpense] = useState({
    title: '',
    amount: '',
    paidBy: '',
    participants: [],
  })

  const summary = useMemo(() => {
    const totals = roommates.reduce((acc, name) => {
      acc[name] = { name, paid: 0, share: 0, balance: 0 }
      return acc
    }, {})

    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0)

    expenses.forEach((item) => {
      if (totals[item.paidBy]) {
        totals[item.paidBy].paid += item.amount
      }

      const participants = item.participants.filter((person) => totals[person])
      const splitAmount = participants.length
        ? item.amount / participants.length
        : 0

      participants.forEach((person) => {
        totals[person].share += splitAmount
      })
    })

    Object.values(totals).forEach((person) => {
      person.balance = person.paid - person.share
    })

    const balances = Object.values(totals).sort((a, b) => b.balance - a.balance)

    return {
      totalSpent,
      balances,
      settlements: getSettlements(balances),
    }
  }, [expenses, roommates])

  function addRoommate(event) {
    event.preventDefault()
    const name = personName.trim()

    if (!name || roommates.includes(name)) return

    setRoommates((current) => [...current, name])
    setExpense((current) => ({
      ...current,
      paidBy: current.paidBy || name,
      participants: [...current.participants, name],
    }))
    setPersonName('')
  }

  function removeRoommate(name) {
    setRoommates((current) => current.filter((person) => person !== name))
    setExpenses((current) =>
      current
        .map((item) => ({
          ...item,
          participants: item.participants.filter((person) => person !== name),
        }))
        .filter((item) => item.paidBy !== name && item.participants.length),
    )
    setExpense((current) => ({
      ...current,
      paidBy:
        current.paidBy === name
          ? roommates.find((person) => person !== name) || ''
          : current.paidBy,
      participants: current.participants.filter((person) => person !== name),
    }))
  }

  function toggleParticipant(name) {
    setExpense((current) => {
      const isSelected = current.participants.includes(name)

      return {
        ...current,
        participants: isSelected
          ? current.participants.filter((person) => person !== name)
          : [...current.participants, name],
      }
    })
  }

  function addExpense(event) {
    event.preventDefault()
    const amount = Number(expense.amount)
    const title = expense.title.trim() || 'Shared expense'

    if (
      !amount ||
      amount <= 0 ||
      !expense.paidBy ||
      !expense.participants.includes(expense.paidBy)
    ) {
      return
    }

    setExpenses((current) => [
      {
        id: Date.now(),
        title,
        amount,
        paidBy: expense.paidBy,
        participants: expense.participants,
      },
      ...current,
    ])
    setExpense({
      title: '',
      amount: '',
      paidBy: expense.paidBy,
      participants: expense.participants,
    })
  }

  function removeExpense(id) {
    setExpenses((current) => current.filter((item) => item.id !== id))
  }

  return (
    <main className="app-shell">
      <section className="hero-panel" aria-labelledby="app-title">
        <div>
          <p className="eyebrow">Roommate expense splitter</p>
          <h1 id="app-title">Split every shared bill in NPR.</h1>
          <p className="hero-copy">
            Add roommates, log who paid, and split each expense only between the
            people involved.
          </p>
        </div>

        <div className="stat-grid" aria-label="Expense summary">
          <div className="stat-card">
            <span>Total spent</span>
            <strong>{money.format(summary.totalSpent)}</strong>
          </div>
          <div className="stat-card">
            <span>Roommates</span>
            <strong>{roommates.length}</strong>
          </div>
        </div>
      </section>

      <section className="workspace">
        <div className="panel input-panel">
          <div className="section-heading">
            <h2>Add an expense</h2>
            <span>{roommates.length || 'No'} roommates</span>
          </div>

          <form className="expense-form" onSubmit={addExpense}>
            <label>
              Paid by
              <select
                value={expense.paidBy}
                disabled={!roommates.length}
                onChange={(event) =>
                  setExpense((current) => ({
                    ...current,
                    paidBy: event.target.value,
                    participants: current.participants.includes(
                      event.target.value,
                    )
                      ? current.participants
                      : [...current.participants, event.target.value],
                  }))
                }
              >
                {roommates.map((person) => (
                  <option key={person} value={person}>
                    {person}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Amount
              <div className="money-input">
                <span>NPR</span>
                <input
                  min="1"
                  inputMode="decimal"
                  type="number"
                  value={expense.amount}
                  disabled={!roommates.length}
                  placeholder="1200"
                  onChange={(event) =>
                    setExpense((current) => ({
                      ...current,
                      amount: event.target.value,
                    }))
                  }
                />
              </div>
            </label>

            <label className="wide">
              Description
              <input
                type="text"
                value={expense.title}
                disabled={!roommates.length}
                placeholder="Rent, groceries, electricity"
                onChange={(event) =>
                  setExpense((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
              />
            </label>

            <fieldset className="wide split-field">
              <legend>Split equally between</legend>
              {roommates.length ? (
                <div className="participant-grid">
                  {roommates.map((person) => (
                    <label className="check-card" key={person}>
                      <input
                        type="checkbox"
                        checked={expense.participants.includes(person)}
                        onChange={() => toggleParticipant(person)}
                      />
                      <span>{person}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="empty-state compact">No roommates yet.</p>
              )}
            </fieldset>

            <button
              type="submit"
              disabled={
                !roommates.length ||
                !expense.participants.includes(expense.paidBy)
              }
            >
              Add expense
            </button>
          </form>

          <form className="roommate-form" onSubmit={addRoommate}>
            <label>
              Add roommate
              <input
                type="text"
                value={personName}
                placeholder="New name"
                onChange={(event) => setPersonName(event.target.value)}
              />
            </label>
            <button type="submit">Add</button>
          </form>

          <div className="roommate-list" aria-label="Roommates">
            {roommates.length ? (
              roommates.map((person) => (
                <span className="person-chip" key={person}>
                  {person}
                  <button
                    type="button"
                    title={`Remove ${person}`}
                    aria-label={`Remove ${person}`}
                    onClick={() => removeRoommate(person)}
                  >
                    x
                  </button>
                </span>
              ))
            ) : (
              <p className="empty-state compact">No roommates yet.</p>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading">
            <h2>Balances</h2>
            <span>By selected split</span>
          </div>

          <div className="balance-list">
            {summary.balances.length ? (
              summary.balances.map((person) => (
                <article className="balance-row" key={person.name}>
                  <div>
                    <strong>{person.name}</strong>
                    <span>
                      Paid {money.format(person.paid)} / owes{' '}
                      {money.format(person.share)}
                    </span>
                  </div>
                  <p className={person.balance >= 0 ? 'positive' : 'negative'}>
                    {person.balance >= 0 ? '+' : '-'}
                    {money.format(Math.abs(person.balance))}
                  </p>
                </article>
              ))
            ) : (
              <p className="empty-state">No roommates yet.</p>
            )}
          </div>
        </div>

        <div className="panel settlement-panel">
          <div className="section-heading">
            <h2>Settle up</h2>
            <span>{summary.settlements.length || 'No'} transfers</span>
          </div>

          {summary.settlements.length ? (
            <div className="settlement-list">
              {summary.settlements.map((item) => (
                <article
                  className="settlement-row"
                  key={`${item.from}-${item.to}-${item.amount}`}
                >
                  <span>{item.from}</span>
                  <div className="flow-line" aria-hidden="true"></div>
                  <strong>{item.to}</strong>
                  <p>{money.format(item.amount)}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-state">Everything is balanced right now.</p>
          )}
        </div>

        <div className="panel expense-panel">
          <div className="section-heading">
            <h2>Expenses</h2>
            <span>{expenses.length} logged</span>
          </div>

          <div className="expense-list">
            {expenses.length ? (
              expenses.map((item) => (
                <article className="expense-row" key={item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <span>
                      {item.paidBy} paid / split with{' '}
                      {item.participants.join(', ')}
                    </span>
                  </div>
                  <p>{money.format(item.amount)}</p>
                  <button
                    type="button"
                    title={`Remove ${item.title}`}
                    aria-label={`Remove ${item.title}`}
                    onClick={() => removeExpense(item.id)}
                  >
                    x
                  </button>
                </article>
              ))
            ) : (
              <p className="empty-state">No expenses yet.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
