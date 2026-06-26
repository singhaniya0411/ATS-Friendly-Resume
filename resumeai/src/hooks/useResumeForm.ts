import { is } from 'zod/locales';
import { FormData, PersonalInfo,Education,Project, Experience, TargetInfo, SkillGroup } from '../../types/resume';
'use-client'
import { useState,useEffect,useCallback } from "react"

const defaultPersonal: PersonalInfo = {
  name :'',
  email:'',
  phone:'',
  linkedin:'',
  github:'',
  portfolio:'',
}

const defaultEducation: Education = {
  degree : 'B.Tech',
  branch:'',
  college:'',
  university:'',
  startYear:'',
  endYear:'',
  cgpa:'',
}

const defaultProject: Project = {
  name: '',
  tech: '',
  link: '',
  date: '',
  bullet1: '',
  bullet2: '',
}

const defaultExperience: Experience = {
  role: '',
  company: '',
  duration: '',
  bullet1: '',
  bullet2: '',
}

const defaultTarget: TargetInfo = {
  role: '',
  companyType: [],
  experience: 'Fresher',
  specificCompany: '',
  about: '',
}

const defaultFormData: FormData = {
  personal: defaultPersonal,
  education: [{ ...defaultEducation }],
  skills: {
    languages: [],
    frontend: [],
    backend: [],
    tools: [],
  },
  projects: [{ ...defaultProject }],
  experience: [],
  target: defaultTarget,
}

// -------------------------------------------
// Hook
// -------------------------------------------

const STORAGE_KEY = 'resumeai_form_data';
const STEP_KEY='resumeai_current_step';

export function useResumeForm() {
  const [formData,setFormData] = useState<FormData>(()=>{
    if (typeof window ==='undefined'){
      return defaultFormData
    }
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : defaultFormData
    }
    catch{
      return defaultFormData
    }
  })


  const [currentStep,setCurrentStep] = useState(()=>{
    if(typeof window === 'undefined'){
      return 1;
    }

    try{
      const savedStep = sessionStorage.getItem(STEP_KEY)
      return savedStep ? parseInt(savedStep,10): 1
    }
    catch {
      return 1;
    }
  })


  // const [isLoaded, setIsLoaded] = useState(false)

  // useEffect(()=>{
  //   setIsLoaded(true)
  // },[])

  useEffect(()=>{
    try{
      sessionStorage.setItem(STORAGE_KEY,JSON.stringify(formData))
    } catch {}
  },[formData])


  useEffect(()=>{
    try{
      sessionStorage.setItem(STEP_KEY,currentStep.toString())
    }catch{ }
  },[currentStep])


  const updatePersonal = useCallback((updates:Partial<PersonalInfo>)=>{
    setFormData(prev => ({
      ...prev,
      personal: {...prev.personal, ...updates}
    }))
  },[])

  const updateEducation = useCallback((index : number, updates: Partial<Education>)=>{
    setFormData(prev=>{
      const updated = [...prev.education]
      updated[index] = {...updated[index], ...updates}
      return {...prev, education:updated}
    })
  },[])

  const addEducation = useCallback(()=>{
    setFormData(prev=>({
      ...prev,
      education: [...prev.education,{...defaultEducation}]
    }))
  },[])

  const removeEducation = useCallback((index:number)=>{
    setFormData(prev=>({
      ...prev,
      education: prev.education.filter((_,i)=>i!==index)
    }))
  },[])

  const updateSkill = useCallback((
    category:'languages'|'frontend'|'backend'|'tools',
    items: string[]
  )=>{
    setFormData(prev=>({
      ...prev,
      skills:{...prev.skills,[category]:items}
    }))
  },[])

  const updateProject = useCallback((index:number,updates:Partial<Project>)=>{
    setFormData(prev=>{
      const updated = [...prev.projects]
      updated[index] = {...updated[index], ...updates}
      return {...prev,projects:updated}
    })
  },[])


  const addProject = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      projects: [...prev.projects, { ...defaultProject }]
    }))
  }, [])

  const removeProject = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }))
  }, [])

  const updateExperience = useCallback((index: number, updates: Partial<Experience>) => {
    setFormData(prev => {
      const updated = [...prev.experience]
      updated[index] = { ...updated[index], ...updates }
      return { ...prev, experience: updated }
    })
  }, [])

  const addExperience = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      experience: [...prev.experience, { ...defaultExperience }]
    }))
  }, [])

  const removeExperience = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }))
  }, [])

  const updateTarget = useCallback((updates: Partial<TargetInfo>) => {
    setFormData(prev => ({
      ...prev,
      target: { ...prev.target, ...updates }
    }))
  }, [])

  // ─── Navigation ───
  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.max(1, Math.min(5, step)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const nextStep = useCallback(() => {
    setCurrentStep(prev => Math.min(5, prev + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const prevStep = useCallback(() => {
    setCurrentStep(prev => Math.max(1, prev - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // ─── Reset (after successful generation) ───
  const resetForm = useCallback(() => {
    setFormData(defaultFormData)
    setCurrentStep(1)
    try {
      sessionStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem(STEP_KEY)
    } catch { }
  }, [])

  return {
    formData,
    currentStep,
    updatePersonal,
    updateEducation,
    addEducation,
    removeEducation,
    updateSkill,
    updateProject,
    addProject,
    removeProject,
    updateExperience,
    addExperience,
    removeExperience,
    updateTarget,
    // Navigation
    goToStep,
    nextStep,
    prevStep,
    resetForm,
  }
}

