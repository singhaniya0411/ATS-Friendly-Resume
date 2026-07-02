'use client'
import { Suspense } from 'react'
import EditContent from './EditContent'

export default function EditPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <EditContent />
    </Suspense>
  )
}