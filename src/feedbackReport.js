import { activeQuestions, copy, questions } from './MvpSurvey'

const activeKeys = new Set(activeQuestions.map(question => question.key))
const hasAnswer = value => Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && String(value).trim() !== ''
const safeCell = value => typeof value === 'string' && /^[=+@-]/.test(value) ? `'${value}` : value

export function summarizeQuestion(question, responses) {
  const values = responses.map(response => response.answers?.[question.key]).filter(hasAnswer)
  const count = values.length
  if (question.type === 'text') return { question, count, texts: values.map(String) }
  const options = question.type === 'rating' ? Array.from({ length: 11 }, (_, value) => value) : question.options
  const distribution = options.map(option => ({ option, count: values.filter(value => Array.isArray(value) ? value.includes(option) : value === option).length }))
  const average = question.type === 'rating' && count ? values.reduce((sum, value) => sum + Number(value), 0) / count : null
  return { question, count, distribution, average }
}

export const questionIsActive = key => activeKeys.has(key)

export async function exportFeedbackExcel(responses) {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Serra InsightHub'
  workbook.subject = 'Respostas do teste do Turistaí'
  const summary = workbook.addWorksheet('Resumo', { views: [{ state: 'frozen', ySplit: 1 }] })
  summary.columns = [
    { header: 'Pergunta', key: 'question', width: 64 },
    { header: 'Situação', key: 'status', width: 14 },
    { header: 'Respondentes', key: 'respondents', width: 17 },
    { header: 'Opção ou indicador', key: 'option', width: 42 },
    { header: 'Quantidade', key: 'count', width: 16 },
    { header: 'Percentual', key: 'percent', width: 16 },
  ]
  questions.forEach(question => {
    const result = summarizeQuestion(question, responses)
    const base = { question: copy.pt.q[questions.indexOf(question)], status: questionIsActive(question.key) ? 'Ativa' : 'Inativa', respondents: result.count }
    if (result.distribution) {
      if (result.average !== null) summary.addRow({ ...base, option: 'Nota média', count: Number(result.average.toFixed(1)) })
      result.distribution.forEach(({ option, count }) => summary.addRow({ ...base, option: question.type === 'rating' ? `Nota ${option}` : copy.pt.labels[option] || option, count, percent: result.count ? count / result.count : 0 }))
    } else summary.addRow({ ...base, option: 'Respostas escritas', count: result.count })
  })
  summary.getColumn('percent').numFmt = '0.0%'

  const answers = workbook.addWorksheet('Respostas', { views: [{ state: 'frozen', ySplit: 1, xSplit: 2 }] })
  answers.columns = [
    { header: 'Data', key: 'date', width: 23 },
    { header: 'Idioma', key: 'locale', width: 12 },
    ...questions.map(question => ({ header: copy.pt.q[questions.indexOf(question)], key: question.key, width: 46 })),
    { header: 'Detalhe do recurso', key: 'usefulOther', width: 34 },
    { header: 'Detalhe do problema', key: 'blockerDetail', width: 34 },
  ]
  responses.forEach(response => {
    const row = { date: new Date(response.created_at), locale: response.locale || 'pt' }
    questions.forEach(question => {
      const value = response.answers?.[question.key]
      row[question.key] = Array.isArray(value) ? value.map(item => copy.pt.labels[item] || item).join('; ') : question.type === 'rating' ? (hasAnswer(value) ? Number(value) : '') : safeCell(copy.pt.labels[value] || value || '')
    })
    row.usefulOther = safeCell(response.answers?.usefulOther || '')
    row.blockerDetail = safeCell(response.answers?.blockerDetail || '')
    answers.addRow(row)
  })
  answers.getColumn('date').numFmt = 'dd/mm/yyyy hh:mm'

  for (const sheet of [summary, answers]) {
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF174D4A' } }
    sheet.getRow(1).alignment = { vertical: 'middle', wrapText: true }
    sheet.getRow(1).height = 52
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: sheet.rowCount, column: sheet.columnCount } }
  }
  const buffer = await workbook.xlsx.writeBuffer()
  const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `turistai-feedback-${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
