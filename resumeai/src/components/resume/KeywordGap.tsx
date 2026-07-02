'use-client'

interface Props {
  present: string[]
  missing: string[]
}

export default function KeywordGap({present,missing}:Props){
  if(present.length===0 && missing.length===0) return null

  return (
    <div className="rounded-2xl p-4 mb-4 border"
    style={{background:'#ffffff',borderColor:'#e2e8f0'}}>
      <p className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <span>🔑</span> JD Keyword Analysis
      </p>

      {/* Present keywords */}
      {present.length>0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
            ✅ Found in your resume ({present.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {present.map((kw,i)=>(
              <span key={i} className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{
                background:'#dcfce7',
                color:'#166534',
                border:'1px solid #86efac'
              }}>
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Missing keywords */}
      {missing.length>0 && (
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
            ❌ Missing from resume ({missing.length})
          </p>

          <div className="flex flex-wrap gap-1.5">
            {missing.map((kw,i)=>(
              <span key={i}
              className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{
                background:"#fee2e2",
                color:"#991b1b",
                border:"1px solid #fca5a5",
              }}>{kw}</span>
            ))}
          </div>

          <p className="text-xs text-gray-400 mt-2">
            💡 Consider adding these to your resume if you have the skills
          </p>
        </div>
      )}
    </div>
  )
}