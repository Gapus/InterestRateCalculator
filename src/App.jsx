import { useMemo, useState } from 'react'

const tabs = [
  { id: 'deposit', label: '예금 계산기' },
  { id: 'saving', label: '적금 계산기' },
  { id: 'loan', label: '대출 이자 계산기' },
  { id: 'parking', label: '파킹통장 계산기' },
]

function formatWon(value) {
  return `${Math.round(value).toLocaleString('ko-KR')}원`
}

function numberToKorean(num) {
  const units = ['', '만', '억', '조', '경']
  const smallUnits = ['', '십', '백', '천']
  const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']

  if (!Number.isFinite(num)) return ''

  const value = Math.round(num)
  if (value === 0) return '영'

  let result = ''
  let unitIndex = 0
  let n = value

  while (n > 0 && unitIndex < units.length) {
    const part = n % 10000

    if (part > 0) {
      let partStr = ''
      let partTemp = part
      let smallIndex = 0

      while (partTemp > 0 && smallIndex < smallUnits.length) {
        const digit = partTemp % 10
        if (digit > 0) {
          if (digit === 1 && smallIndex > 0) {
            partStr = smallUnits[smallIndex] + partStr
          } else {
            partStr = digits[digit] + smallUnits[smallIndex] + partStr
          }
        }
        partTemp = Math.floor(partTemp / 10)
        smallIndex += 1
      }

      result = partStr + units[unitIndex] + result
    }

    n = Math.floor(n / 10000)
    unitIndex += 1
  }

  return result
}

function formatKoreanMoney(value) {
  const n = Math.round(value)
  if (!Number.isFinite(n)) return '금 영원'
  if (n <= 0) return '금 영원'
  return `금 ${numberToKorean(n)}원`
}

function NumberInput({ label, suffix, value, onChange, min = 0, step = 'any', isMoney = false }) {
  const displayValue = Number.isFinite(value) ? value.toLocaleString('ko-KR') : ''

  function handleChange(event) {
    const raw = event.target.value.replace(/,/g, '')
    if (raw === '') {
      onChange(0)
      return
    }
    const numeric = Number(raw)
    if (!Number.isNaN(numeric) && numeric >= min) {
      onChange(numeric)
    }
  }

  return (
    <label className="field">
      <span>{label}</span>
      <span className={isMoney ? 'amount-korean' : 'amount-korean placeholder'}>
        {isMoney ? formatKoreanMoney(value) : '금액 한글 표기'}
      </span>
      <div className="input-wrap">
        <input
          type="text"
          inputMode="decimal"
          min={min}
          step={step}
          value={displayValue}
          onChange={handleChange}
        />
        <small>{suffix}</small>
      </div>
    </label>
  )
}

function formatMoneyWithKorean(value) {
  return `${formatWon(value)} (${formatKoreanMoney(value)})`
}

const repaymentTypes = [
  { id: 'equal-payment', label: '원리금균등' },
  { id: 'equal-principal', label: '원금균등' },
  { id: 'bullet', label: '만기일시상환' },
]

function App() {
  const [activeTab, setActiveTab] = useState('deposit')
  const [deposit, setDeposit] = useState({ principal: 10000000, annualRate: 3.5, months: 12, taxRate: 15.4 })
  const [saving, setSaving] = useState({ monthlyAmount: 500000, annualRate: 4.0, months: 24, taxRate: 15.4 })
  const [loan, setLoan] = useState({ principal: 30000000, annualRate: 5.2, months: 60, repaymentType: 'equal-payment' })
  const [parking, setParking] = useState({
    balance: 2000000,
    annualRate: 2.8,
    days: 30,
    taxRate: 15.4,
    bonusRates: [0],
  })

  const depositResult = useMemo(() => {
    const interestBeforeTax = deposit.principal * (deposit.annualRate / 100) * (deposit.months / 12)
    const tax = interestBeforeTax * (deposit.taxRate / 100)
    const interestAfterTax = interestBeforeTax - tax
    return {
      interestBeforeTax,
      tax,
      interestAfterTax,
      maturityAmount: deposit.principal + interestAfterTax,
    }
  }, [deposit])

  const savingResult = useMemo(() => {
    const monthlyRate = saving.annualRate / 100 / 12
    let maturityAmount = 0

    for (let month = 0; month < saving.months; month += 1) {
      const growthMonths = saving.months - month - 1
      maturityAmount += saving.monthlyAmount * (1 + monthlyRate) ** growthMonths
    }

    const principal = saving.monthlyAmount * saving.months
    const interestBeforeTax = maturityAmount - principal
    const tax = interestBeforeTax * (saving.taxRate / 100)
    const interestAfterTax = interestBeforeTax - tax

    return {
      principal,
      interestBeforeTax,
      tax,
      interestAfterTax,
      maturityAmount: principal + interestAfterTax,
    }
  }, [saving])

  const loanResult = useMemo(() => {
    const monthlyRate = loan.annualRate / 100 / 12
    const monthCount = Math.max(loan.months, 0)
    const type = loan.repaymentType

    if (monthlyRate === 0 && type !== 'bullet') {
      const monthlyPayment = loan.principal / Math.max(monthCount, 1)
      const monthlyPrincipal = loan.principal / Math.max(monthCount, 1)
      const schedule = []
      let balance = loan.principal

      for (let month = 0; month < monthCount; month += 1) {
        const principalPayment = month === monthCount - 1 ? balance : monthlyPrincipal
        balance = Math.max(balance - principalPayment, 0)
        schedule.push({
          month: month + 1,
          payment: principalPayment,
          principal: principalPayment,
          interest: 0,
          balance,
        })
      }

      return {
        firstMonthPayment: monthlyPayment,
        monthlyPayment,
        totalRepayment: loan.principal,
        totalInterest: 0,
        schedule,
      }
    }

    if (type === 'equal-payment') {
      const factor = (1 + monthlyRate) ** monthCount
      const monthlyPayment = monthCount > 0 ? (loan.principal * monthlyRate * factor) / (factor - 1) : 0
      const totalRepayment = monthlyPayment * monthCount
      const totalInterest = totalRepayment - loan.principal
      const schedule = []
      let balance = loan.principal

      for (let month = 0; month < monthCount; month += 1) {
        const interest = balance * monthlyRate
        const principal = month === monthCount - 1 ? balance : Math.max(monthlyPayment - interest, 0)
        const payment = principal + interest
        balance = Math.max(balance - principal, 0)
        schedule.push({
          month: month + 1,
          payment,
          principal,
          interest,
          balance,
        })
      }

      return {
        firstMonthPayment: monthlyPayment,
        monthlyPayment,
        totalRepayment,
        totalInterest,
        schedule,
      }
    }

    if (type === 'equal-principal') {
      const monthlyPrincipal = loan.principal / Math.max(monthCount, 1)
      let balance = loan.principal
      let totalRepayment = 0
      let firstMonthPayment = 0
      const schedule = []

      for (let month = 0; month < monthCount; month += 1) {
        const interest = balance * monthlyRate
        const principal = month === monthCount - 1 ? balance : monthlyPrincipal
        const payment = principal + interest
        if (month === 0) firstMonthPayment = payment
        totalRepayment += payment
        balance = Math.max(balance - principal, 0)
        schedule.push({
          month: month + 1,
          payment,
          principal,
          interest,
          balance,
        })
      }

      return {
        firstMonthPayment,
        monthlyPayment: firstMonthPayment,
        totalRepayment,
        totalInterest: totalRepayment - loan.principal,
        schedule,
      }
    }

    const monthlyInterest = loan.principal * monthlyRate
    const totalInterest = monthlyInterest * monthCount
    const maturityPayment = loan.principal + monthlyInterest
    const totalRepayment = loan.principal + totalInterest
    const schedule = []

    for (let month = 0; month < monthCount; month += 1) {
      const isLastMonth = month === monthCount - 1
      const principal = isLastMonth ? loan.principal : 0
      const payment = principal + monthlyInterest
      const balance = isLastMonth ? 0 : loan.principal
      schedule.push({
        month: month + 1,
        payment,
        principal,
        interest: monthlyInterest,
        balance,
      })
    }

    return {
      firstMonthPayment: maturityPayment,
      monthlyPayment: monthlyInterest,
      totalRepayment,
      totalInterest,
      schedule,
    }
  }, [loan])

  const parkingResult = useMemo(() => {
    const bonusRate = parking.bonusRates.reduce((sum, rate) => sum + (Number.isFinite(rate) ? rate : 0), 0)
    const appliedRate = parking.annualRate + bonusRate
    const interestBeforeTax = parking.balance * (appliedRate / 100) * (parking.days / 365)
    const tax = interestBeforeTax * (parking.taxRate / 100)
    const interestAfterTax = interestBeforeTax - tax
    return { bonusRate, appliedRate, interestBeforeTax, tax, interestAfterTax }
  }, [parking])

  function updateParkingBonusRate(index, nextValue) {
    setParking((prev) => {
      const nextRates = [...prev.bonusRates]
      nextRates[index] = nextValue
      return { ...prev, bonusRates: nextRates }
    })
  }

  function addParkingBonusRate() {
    setParking((prev) => ({ ...prev, bonusRates: [...prev.bonusRates, 0] }))
  }

  function removeParkingBonusRate(index) {
    setParking((prev) => {
      if (prev.bonusRates.length <= 1) return prev
      const nextRates = prev.bonusRates.filter((_, idx) => idx !== index)
      return { ...prev, bonusRates: nextRates }
    })
  }

  return (
    <main className="container">
      <header>
        <h1>금리 계산기</h1>
        <p>예금, 적금, 대출, 파킹통장 이자를 한 번에 계산하세요.</p>
      </header>

      <nav className="tabs" aria-label="계산기 종류">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? 'tab active' : 'tab'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'deposit' && (
        <section className="panel">
          <h2>예금 계산기</h2>
          <div className="grid">
            <NumberInput
              label="예치금"
              suffix="원"
              value={deposit.principal}
              isMoney
              onChange={(principal) => setDeposit((prev) => ({ ...prev, principal }))}
            />
            <NumberInput
              label="연 이율"
              suffix="%"
              value={deposit.annualRate}
              step="0.1"
              onChange={(annualRate) => setDeposit((prev) => ({ ...prev, annualRate }))}
            />
            <NumberInput
              label="가입 기간"
              suffix="개월"
              value={deposit.months}
              step="1"
              onChange={(months) => setDeposit((prev) => ({ ...prev, months }))}
            />
            <NumberInput
              label="이자소득세율"
              suffix="%"
              value={deposit.taxRate}
              step="0.1"
              onChange={(taxRate) => setDeposit((prev) => ({ ...prev, taxRate }))}
            />
          </div>
          <div className="result">
            <p>
              <strong>세전 이자:</strong> {formatMoneyWithKorean(depositResult.interestBeforeTax)}
            </p>
            <p>
              <strong>세금:</strong> {formatMoneyWithKorean(depositResult.tax)}
            </p>
            <p>
              <strong>세후 이자:</strong> {formatMoneyWithKorean(depositResult.interestAfterTax)}
            </p>
            <p>
              <strong>만기 수령액:</strong> {formatMoneyWithKorean(depositResult.maturityAmount)}
            </p>
          </div>
        </section>
      )}

      {activeTab === 'saving' && (
        <section className="panel">
          <h2>적금 계산기</h2>
          <div className="grid">
            <NumberInput
              label="월 납입액"
              suffix="원"
              value={saving.monthlyAmount}
              isMoney
              onChange={(monthlyAmount) => setSaving((prev) => ({ ...prev, monthlyAmount }))}
            />
            <NumberInput
              label="연 이율"
              suffix="%"
              value={saving.annualRate}
              step="0.1"
              onChange={(annualRate) => setSaving((prev) => ({ ...prev, annualRate }))}
            />
            <NumberInput
              label="가입 기간"
              suffix="개월"
              value={saving.months}
              step="1"
              onChange={(months) => setSaving((prev) => ({ ...prev, months }))}
            />
            <NumberInput
              label="이자소득세율"
              suffix="%"
              value={saving.taxRate}
              step="0.1"
              onChange={(taxRate) => setSaving((prev) => ({ ...prev, taxRate }))}
            />
          </div>
          <div className="result">
            <p>
              <strong>납입 원금:</strong> {formatMoneyWithKorean(savingResult.principal)}
            </p>
            <p>
              <strong>세전 이자:</strong> {formatMoneyWithKorean(savingResult.interestBeforeTax)}
            </p>
            <p>
              <strong>세금:</strong> {formatMoneyWithKorean(savingResult.tax)}
            </p>
            <p>
              <strong>세후 이자:</strong> {formatMoneyWithKorean(savingResult.interestAfterTax)}
            </p>
            <p>
              <strong>만기 수령액:</strong> {formatMoneyWithKorean(savingResult.maturityAmount)}
            </p>
          </div>
        </section>
      )}

      {activeTab === 'loan' && (
        <section className="panel">
          <h2>대출 이자 계산기</h2>
          <div className="sub-tabs" aria-label="대출 상환 방식">
            {repaymentTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                className={loan.repaymentType === type.id ? 'sub-tab active' : 'sub-tab'}
                onClick={() => setLoan((prev) => ({ ...prev, repaymentType: type.id }))}
              >
                {type.label}
              </button>
            ))}
          </div>
          <div className="grid">
            <NumberInput
              label="대출 원금"
              suffix="원"
              value={loan.principal}
              isMoney
              onChange={(principal) => setLoan((prev) => ({ ...prev, principal }))}
            />
            <NumberInput
              label="연 이율"
              suffix="%"
              value={loan.annualRate}
              step="0.1"
              onChange={(annualRate) => setLoan((prev) => ({ ...prev, annualRate }))}
            />
            <NumberInput
              label="상환 기간"
              suffix="개월"
              value={loan.months}
              step="1"
              onChange={(months) => setLoan((prev) => ({ ...prev, months }))}
            />
          </div>
          <div className="result">
            <p>
              <strong>
                {loan.repaymentType === 'equal-principal'
                  ? '월 상환액(첫 달 기준)'
                  : loan.repaymentType === 'bullet'
                    ? '월 이자'
                    : '월 상환액'}
                :
              </strong>{' '}
              {formatMoneyWithKorean(loanResult.monthlyPayment)}
            </p>
            {loan.repaymentType === 'bullet' && (
              <p>
                <strong>만기 상환액:</strong> {formatMoneyWithKorean(loanResult.firstMonthPayment)}
              </p>
            )}
            {loan.repaymentType === 'equal-principal' && (
              <p>
                <strong>안내:</strong> 원금균등은 회차가 지날수록 월 상환액이 감소합니다.
              </p>
            )}
            <p><strong>총 이자:</strong> {formatMoneyWithKorean(loanResult.totalInterest)}</p>
            <p>
              <strong>총 상환액:</strong> {formatMoneyWithKorean(loanResult.totalRepayment)}
            </p>
            <div className="loan-schedule-wrap" aria-label="월별 상환 스케줄">
              <table className="loan-schedule-table">
                <thead>
                  <tr>
                    <th>회차</th>
                    <th>월 상환액</th>
                    <th>원금</th>
                    <th>이자</th>
                    <th>잔액</th>
                  </tr>
                </thead>
                <tbody>
                  {loanResult.schedule.map((row) => (
                    <tr key={`repayment-row-${row.month}`}>
                      <td>{row.month}개월차</td>
                      <td>{formatWon(row.payment)}</td>
                      <td>{formatWon(row.principal)}</td>
                      <td>{formatWon(row.interest)}</td>
                      <td>{formatWon(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'parking' && (
        <section className="panel">
          <h2>파킹통장 이자 계산기</h2>
          <div className="grid">
            <NumberInput
              label="평균 잔액"
              suffix="원"
              value={parking.balance}
              isMoney
              onChange={(balance) => setParking((prev) => ({ ...prev, balance }))}
            />
            <NumberInput
              label="연 이율"
              suffix="%"
              value={parking.annualRate}
              step="0.1"
              onChange={(annualRate) => setParking((prev) => ({ ...prev, annualRate }))}
            />
            <NumberInput
              label="예치 일수"
              suffix="일"
              value={parking.days}
              step="1"
              onChange={(days) => setParking((prev) => ({ ...prev, days }))}
            />
            <NumberInput
              label="이자소득세율"
              suffix="%"
              value={parking.taxRate}
              step="0.1"
              onChange={(taxRate) => setParking((prev) => ({ ...prev, taxRate }))}
            />
          </div>
          <section className="preferential">
            <h3>우대이율 조건 입력 (예시)</h3>
            <p className="preferential-desc">
              우대이율은 조건 충족 여부에 따라 스마트박스 잔액에만 적용되며, 실제 상품 기준은 수시로 변경될 수 있습니다.
            </p>
            <div className="rate-rows">
              {parking.bonusRates.map((rate, index) => (
                <div className="rate-row" key={`bonus-rate-${index}`}>
                  <span className="rate-row-label">{index + 1}번 우대 연이율</span>
                  <div className="rate-row-input">
                    <input
                      type="number"
                      step="0.1"
                      value={rate}
                      onChange={(event) => updateParkingBonusRate(index, Number(event.target.value))}
                    />
                    <small>%</small>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeParkingBonusRate(index)}
                    disabled={parking.bonusRates.length <= 1}
                  >
                    -
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="add-rate-btn" onClick={addParkingBonusRate}>
              + 연이율 입력칸 추가
            </button>
          </section>
          <div className="result">
            <p><strong>적용 우대이율:</strong> {parkingResult.bonusRate.toFixed(1)}%</p>
            <p><strong>최종 적용 연이율:</strong> {parkingResult.appliedRate.toFixed(1)}%</p>
            <p>
              <strong>세전 이자:</strong> {formatMoneyWithKorean(parkingResult.interestBeforeTax)}
            </p>
            <p>
              <strong>세금:</strong> {formatMoneyWithKorean(parkingResult.tax)}
            </p>
            <p>
              <strong>세후 이자:</strong> {formatMoneyWithKorean(parkingResult.interestAfterTax)}
            </p>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
