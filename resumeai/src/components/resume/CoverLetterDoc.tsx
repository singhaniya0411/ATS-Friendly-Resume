import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import { ResumeJSON } from '@/../types/resume'

const S = StyleSheet.create({
  page: {
    paddingTop: 60,
    paddingBottom: 60,
    paddingLeft: 64,
    paddingRight: 64,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#1a1a1a',
    lineHeight: 1.6,
    backgroundColor: '#ffffff',
  },
  date: {
    fontSize: 10,
    color: '#555',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 11,
    marginBottom: 16,
  },
  paragraph: {
    fontSize: 11,
    color: '#222',
    lineHeight: 1.7,
    marginBottom: 14,
  },
  closing: {
    fontSize: 11,
    marginTop: 8,
    marginBottom: 4,
  },
  name: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    marginTop: 24,
  },
  contact: {
    fontSize: 10,
    color: '#555',
    marginTop: 2,
  },
  header: {
    marginBottom: 32,
    borderBottom: '0.5pt solid #cccccc',
    paddingBottom: 16,
  },
  headerName: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#111',
  },
  headerContact: {
    fontSize: 9.5,
    color: '#555',
    marginTop: 3,
  },
})

interface CoverLetterDocProps {
  data: ResumeJSON
  targetRole?: string
}

export default function CoverLetterDoc({ data, targetRole }: CoverLetterDocProps) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  // Split cover letter into paragraphs
  const paragraphs = (data.coverLetter || '')
    .split('\n\n')
    .filter(p => p.trim().length > 0)

  return (
    <Document
      title={`${data.name} — Cover Letter`}
      author={data.name}
      creator="ResumeAI"
    >
      <Page size="A4" style={S.page}>

        {/* Sender info at top */}
        <View style={S.header}>
          <Text style={S.headerName}>{data.name}</Text>
          <Text style={S.headerContact}>
            {[data.email, data.phone].filter(Boolean).join('  ·  ')}
          </Text>
        </View>

        <Text style={S.date}>{today}</Text>

        <Text style={S.greeting}>
          Dear Hiring Manager,
        </Text>

        {paragraphs.map((paragraph, i) => (
          <Text key={i} style={S.paragraph}>
            {paragraph.trim()}
          </Text>
        ))}

        <Text style={S.closing}>Sincerely,</Text>
        <Text style={S.name}>{data.name}</Text>
        <Text style={S.contact}>{data.email}</Text>
        {data.phone && <Text style={S.contact}>{data.phone}</Text>}

      </Page>
    </Document>
  )
}