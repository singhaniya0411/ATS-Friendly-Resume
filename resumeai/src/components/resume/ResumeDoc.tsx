import { Document, Page,Text,View,StyleSheet } from "@react-pdf/renderer";
import { ResumeJSON } from "../../../types/resume";
import { format } from "path";

// ─────────────────────────────────────────────
// STYLES
// All measurements in points (pt). 1pt ≈ 0.35mm
// A4 page: 595pt wide × 842pt tall
// With 40pt left/right padding: content width = 515pt
// ─────────────────────────────────────────────

const S = StyleSheet.create({
  page:{
    paddingTop:36,
    paddingBottom:40,
    paddingLeft:44,
    paddingRight:44,
    fontFamily:'Helvetica',
    fontSize: 10,
    color: '#1a1a1a',
    backgroundColor:"#ffffff",
  },

  headerName:{
    fontSize:20,
    fontFamily:'Helvetica-Bold',
    textAlign:'center',
    marginBottom: 4,
    color: '#111111',
    letterSpacing:0.5,
  },

  headerContact :{
    fontSize:9,
    textAlign:'center',
    color:"#444444",
    marginBottom:2,
  },
  headerLinks : {
    fontSize:9,
    textAlign:'center',
    color:"#2563eb",
    marginBottom:12,
  },
  divider:{
    borderBottom:'1.2pt solid #1a1a1a',
    marginTop: 2,
    marginBottom: 6,
  },
  thinDivider:{
    borderBottom:'0.5pt solid #cccccc',
    marginTop:1,
    marginBottom:4,
  },
  section:{
    marginBottom:9,
  },
  sectionHeading : {
    fontSize:9.5,
    fontFamily:'Helvetica-Bold',
    textTransform:'uppercase',
    letterSpacing:1.5,
    color:'#111111',
    marginBottom:5,
  },
  rowbetween:{
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'flex-start',
  },

  bodyText : {
    fontSize : 9.5,
    fontFamily:'Helvetica-Bold',
    color:'#111111',
  },
  mutedText : {
    fontSize:9,
    color : '#555555',
  },
  dateText:{
    fontSize:9,
    color:'#555555',
    textAlign:'right',
  },

  bullet:{
    fontSize:9.5,
    color:'#222222',
    lineHeight:1.45,
    marginLeft:10,
    marginBottom:2,
  },

  projectBlock:{
    marginBottom:7,
  },
  skillRow:{
    fontSize:9.5,
    color: '#222222',
    lineHeight: 1.5,
    marginBottom:2,
  },

   boldText: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#111111',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
})

function formatUrl(url :string):string {
  return url.replace(/^https?:\/\//,'').replace(/\/$/,'')
}
interface ResumeDocProps {
  data:ResumeJSON
}

export default function ResumeDoc ({data}: ResumeDocProps){
  const contractParts = [data.email, data.phone].filter(Boolean)
  const linkParts = [
    data.linkedin ? formatUrl(data.linkedin) : '',
    data.github ? formatUrl(data.github) : '',
    data.portfolio ? formatUrl(data.portfolio) : '',
  ].filter(Boolean)

  return (
    <Document 
      title={`${data.name}-Resume`}
      author={data.name}
      creator="ResumeAI"
    >
      <Page size="A4" style={S.page}>
        {/* {HEADER} */}
        <Text style={S.headerName}>{data.name}</Text>
        <Text style={S.headerContact}>{contractParts.join(' . ')}</Text>
        {linkParts.length > 0 && (
          <Text style={S.headerLinks}>{linkParts.join(' . ')}</Text>
        )}
        <View style={S.divider}/>

        {/* ─── SUMMARY ─── */}
        {data.summary && (
          <View style={S.section}>
            <Text style={S.sectionHeading}>Professional Summary</Text>
            <Text style={S.bodyText}>{data.summary}</Text>
          </View>
        )}
        <View style={S.divider} />

        {/* ─── EDUCATION ─── */}
        {data.education?.length > 0 && (
          <View style={S.section}>
            <Text style={S.sectionHeading}>Education</Text>
            {data.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: i < data.education.length - 1 ? 6 : 0 }}>
                <View style={S.rowBetween}>
                  <Text style={S.boldText}>
                    {edu.degree} in {edu.branch}
                  </Text>
                  <Text style={S.dateText}>{edu.years}</Text>
                </View>
                <Text style={S.bodyText}>{edu.college}</Text>
                <Text style={S.mutedText}>
                  CGPA: {edu.cgpa}
                  {edu.relevantCourses?.length > 0
                    ? `  ·  Relevant Courses: ${edu.relevantCourses.join(', ')}`
                    : ''}
                </Text>
              </View>
            ))}
          </View>
        )}
        <View style={S.divider} />

        {/* ─── SKILLS ─── */}
        {data.skillGroups?.length > 0 && (
          <View style={S.section}>
            <Text style={S.sectionHeading}>Technical Skills</Text>
            {data.skillGroups.map((group, i) => (
              <Text key={i} style={S.skillRow}>
                <Text style={{ fontFamily: 'Helvetica-Bold' }}>{group.category}: </Text>
                {group.items.join(', ')}
              </Text>
            ))}
          </View>
        )}
        <View style={S.divider} />

        {/* ─── PROJECTS ─── */}
        {data.projects?.length > 0 && (
          <View style={S.section}>
            <Text style={S.sectionHeading}>Projects</Text>
            {data.projects.map((project, i) => (
              <View key={i} style={S.projectBlock}>
                <View style={S.rowBetween}>
                  <Text style={S.boldText}>
                    {project.name}
                    {project.tech ? <Text style={{ fontFamily: 'Helvetica', color: '#444444' }}> — {project.tech}</Text> : ''}
                  </Text>
                  <Text style={S.dateText}>{project.date}</Text>
                </View>
                {project.link && (
                  <Text style={[S.mutedText, { marginBottom: 2 }]}>
                    {formatUrl(project.link)}
                  </Text>
                )}
                {project.bullets?.map((bullet, j) => (
                  <Text key={j} style={S.bullet}>
                    {'• '}{bullet}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* ─── EXPERIENCE (only if exists) ─── */}
        {data.experience?.length > 0 && (
          <>
            <View style={S.divider} />
            <View style={S.section}>
              <Text style={S.sectionHeading}>Work Experience</Text>
              {data.experience.map((exp, i) => (
                <View key={i} style={{ marginBottom: 7 }}>
                  <View style={S.rowBetween}>
                    <Text style={S.boldText}>{exp.role}</Text>
                    <Text style={S.dateText}>{exp.duration}</Text>
                  </View>
                  <Text style={[S.bodyText, { marginBottom: 2 }]}>{exp.company}</Text>
                  {exp.bullets?.map((bullet, j) => (
                    <Text key={j} style={S.bullet}>{'• '}{bullet}</Text>
                  ))}
                </View>
              ))}
            </View>
          </>
        )}

        {/* ─── ACHIEVEMENTS ─── */}
        {data.achievements?.length > 0 && (
          <>
            <View style={S.divider} />
            <View style={S.section}>
              <Text style={S.sectionHeading}>Achievements</Text>
              {data.achievements.map((item, i) => (
                <Text key={i} style={S.bullet}>{'• '}{item}</Text>
              ))}
            </View>
          </>
        )}

        {/* ─── CERTIFICATIONS ─── */}
        {data.certifications?.length > 0 && (
          <>
            <View style={S.divider} />
            <View style={S.section}>
              <Text style={S.sectionHeading}>Certifications</Text>
              {data.certifications.map((cert, i) => (
                <Text key={i} style={S.bullet}>{'• '}{cert}</Text>
              ))}
            </View>
          </>
        )}


      </Page>
    </Document>
    
  )
}