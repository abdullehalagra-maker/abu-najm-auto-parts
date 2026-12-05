const HEADERS = ['التاريخ', 'رقم المرجع', 'البيان', 'الكمية', 'السعر', 'الإجمالي', 'العملة', 'اسم العميل', 'الهاتف', 'رقم القطعة', 'نوع الحركة']

function csvCell(value, columnIndex) {
  let text = value == null ? '' : String(value)
  if ([1, 2, 6, 7, 8, 9, 10].includes(columnIndex) && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

function line({
  date, reference, description, quantity, price, total, currency, customer = '', phone = '', partNumber = '', movement = '',
}) {
  return [formatDate(date), reference, description, quantity, price, total, currency, customer, phone, partNumber, movement]
}

export function buildManagerCsvExports({ parts, requests, movements, currency }) {
  const partsById = new Map(parts.map((part) => [String(part.id), part]))
  const sales = movements.filter((movement) => movement.movement_type === 'sale').map((movement) => {
    const part = partsById.get(String(movement.part_id))
    const quantity = Math.abs(Number(movement.quantity_delta) || 0)
    const price = Number(movement.unit_price ?? part?.price ?? 0)
    return line({
      date: movement.created_at,
      reference: `SALE-${movement.reference || movement.id}`,
      description: movement.parts?.name || part?.name || movement.note || 'بيع قطعة غيار',
      quantity,
      price,
      total: quantity * price,
      currency: movement.currency || currency,
      customer: movement.customer_name,
      phone: movement.customer_phone,
      partNumber: movement.parts?.part_number || part?.part_number,
      movement: 'فاتورة بيع',
    })
  })

  const orderRows = requests.map((request) => line({
    date: request.created_at,
    reference: `REQ-${request.reference || request.id}`,
    description: [request.part_name, request.manufacturer, request.car_model, request.notes].filter(Boolean).join(' — '),
    quantity: 1,
    price: 0,
    total: 0,
    currency,
    customer: request.customer_name,
    phone: request.customer_phone,
    partNumber: request.part_number,
    movement: 'طلب قطعة',
  }))

  const customerRecords = [
    ...requests,
    ...movements.filter((movement) => movement.customer_name || movement.customer_phone).map((movement) => ({
      customer_name: movement.customer_name,
      customer_phone: movement.customer_phone,
      created_at: movement.created_at,
      id: movement.id,
    })),
  ]
  const uniqueCustomers = new Map()
  customerRecords.forEach((record) => {
    const phone = String(record.customer_phone || '').trim()
    const name = String(record.customer_name || '').trim()
    if (!phone && !name) return
    const key = phone || `name:${name}`
    const current = uniqueCustomers.get(key)
    if (!current || new Date(record.created_at) > new Date(current.created_at)) uniqueCustomers.set(key, record)
  })
  const customerRows = [...uniqueCustomers.values()].map((record) => line({
    date: record.created_at,
    reference: `CUSTOMER-${record.customer_phone || record.id}`,
    description: record.customer_name,
    currency,
    customer: record.customer_name,
    phone: record.customer_phone,
    movement: 'عميل',
  }))

  const movementRows = movements.map((movement) => {
    const part = partsById.get(String(movement.part_id))
    const quantity = Number(movement.quantity_delta) || 0
    const unitPrice = Number(movement.unit_price ?? (movement.movement_type === 'sale' ? part?.price : part?.cost_price) ?? 0)
    return line({
      date: movement.created_at,
      reference: movement.reference || `STOCK-${movement.id}`,
      description: movement.parts?.name || part?.name || movement.note || 'قطعة غيار',
      quantity,
      price: unitPrice,
      total: Math.abs(quantity) * unitPrice,
      currency: movement.currency || currency,
      customer: movement.customer_name,
      phone: movement.customer_phone,
      partNumber: movement.parts?.part_number || part?.part_number,
      movement: movement.movement_type === 'sale' ? 'بيع' : 'توريد',
    })
  })

  return [
    { key: 'sales', label: 'فواتير البيع', rows: sales },
    { key: 'orders', label: 'طلبات العملاء', rows: orderRows },
    { key: 'customers', label: 'العملاء', rows: customerRows },
    { key: 'stock', label: 'حركة المخزون', rows: movementRows },
  ]
}

export function downloadManagerCsv({ key, rows, label }) {
  const csv = [HEADERS, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `manager-${key}-${new Date().toISOString().slice(0, 10)}.csv`
  link.setAttribute('aria-label', `تنزيل ${label}`)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
