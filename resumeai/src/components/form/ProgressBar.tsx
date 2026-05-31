'use client'

interface ProgressBarProps {
  currentStep: number
  totalSteps: number
  onStepClick?: (step: number) => void
}

const STEP_LABELS = [
  'Personal',
  'Education',
  'Skills',
  'Projects',
  'Target Role',
]

export default function ProgressBar({
  currentStep,
  totalSteps,
  onStepClick
}: ProgressBarProps) {
  return (
    <div className="w-full mb-8">
      {/* Step labels — desktop */}
      <div className="hidden sm:flex justify-between mb-2">
        {STEP_LABELS.map((label, i) => {
          const step = i + 1
          const isCompleted = step < currentStep
          const isActive = step === currentStep
          return (
            <button
              key={step}
              onClick={() => onStepClick?.(step)}
              disabled={step > currentStep}
              className={`text-xs font-medium transition-colors ${
                isActive
                  ? 'text-indigo-600'
                  : isCompleted
                  ? 'text-indigo-400 cursor-pointer hover:text-indigo-600'
                  : 'text-gray-400 cursor-default'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Progress bar */}
      <div className="relative">
        {/* Background track */}
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          {/* Filled portion */}
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
          />
        </div>

        {/* Step dots */}
        <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between">
          {Array.from({ length: totalSteps }, (_, i) => {
            const step = i + 1
            const isCompleted = step < currentStep
            const isActive = step === currentStep
            return (
              <button
                key={step}
                onClick={() => step <= currentStep && onStepClick?.(step)}
                disabled={step > currentStep}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'bg-indigo-600 border-indigo-600 cursor-pointer'
                    : isActive
                    ? 'bg-white border-indigo-600 ring-2 ring-indigo-200'
                    : 'bg-white border-gray-300 cursor-default'
                }`}
              />
            )
          })}
        </div>
      </div>

      {/* Mobile: current step label */}
      <div className="flex sm:hidden justify-between mt-2">
        <span className="text-xs text-gray-500">Step {currentStep} of {totalSteps}</span>
        <span className="text-xs font-medium text-indigo-600">{STEP_LABELS[currentStep - 1]}</span>
      </div>
    </div>
  )
}