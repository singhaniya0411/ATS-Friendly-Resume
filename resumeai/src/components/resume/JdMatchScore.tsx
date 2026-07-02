'use-client'

interface Props {
  score:number,
  reason: string
}

export default function JdMatchScore({score,reason}:Props){
  const getColor = (s:number)=>{
    if(s>=80) return {stroke:'#16a34a',bg:'#dcfce7',text:'#166534',label:'Strong match'}
    if(s>=65) return {stroke:'#2653eb',bg:'#dbeafe',text:'#1e40af',label:'Good Match'}
    if(s>50) return {stroke:'#d97706', bg:'#fef3c7', text:'#92400e',label:'Partial match'}

    return {stroke:'#dc2626',bg:'#fee2e2',text:'#991b1b',label:'Weak match'}
  }

  const color = getColor(score)
  const radius = 30
  const circumference = 2*Math.PI*radius
  const offset = circumference - (score/100)* circumference

  return(
    <div className="rounded-2xl p-4 mb-4"
    style={{background:color.bg,border:`1px solid ${color.stroke}30`}}>
      <div className="flex items-center gap-4">
        <div className="shrink-0">
          <svg width='72' height='72' viewBox="0 0 72 72">
            {/* Background ring */}
            <circle cx="36" cy="36" r={radius}
            fill="none"
            stroke="rgba(0,0,0,0.08)"
            strokeWidth="8"
            />

            {/* Score Ring */}
            <circle
              cx="36" cy="36" r={radius}
              fill="none"
              stroke={color.stroke}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 36 36)"
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />

            {/* Score Text */}
            <text x="36" y="36" textAnchor="middle" dominantBaseline="middle"
            fontSize="14"
            fontWeight="700"
            fill={color.stroke}>
              {score}%
            </text>
          </svg>
        </div>

        {/* Text */}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-bold text-sm"
            style={{color:color.text}}>JD Match: {color.label}</p>
          </div>
          <p className="text-xs leading-relaxed" style={{color:color.text,opacity:0.85}}>
            {reason||'Your resume has been tailored to this job description.'}
          </p>
        </div>
      </div>
    </div>
  )
}