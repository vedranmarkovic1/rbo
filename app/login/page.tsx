"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { loginWithIdCard } from "@/lib/auth"
import { Lock, AlertTriangle, Fingerprint, ShieldCheck } from "lucide-react"
import Image from "next/image"

export default function LoginPage() {
  const [idCardNumber, setIdCardNumber] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const result = await loginWithIdCard(idCardNumber)
      if (result.success) {
        toast({
          title: "Успешна пријава",
          description: `Добродошли, ${result.user.name}, ${result.user.rank}`,
        })
        setTimeout(() => {
          router.push("/dashboard")
        }, 1000)
      } else {
        toast({
          title: "Грешка при пријави",
          description: result.message,
          variant: "destructive",
        })
        setIsLoading(false)
      }
    } catch (error) {
      toast({
        title: "Грешка при пријави",
        description: "Дошло је до неочекиване грешке",
        variant: "destructive",
      })
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#0a0f1c]">
      {/* Visual Side - Left */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#0b1f4d] items-center justify-center overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-transparent to-black/60" />
        
        <div className="relative z-10 flex flex-col items-center p-12 text-center">
          <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 mb-8 shadow-2xl">
            <Image
              src="/images/rbo-grb-final.png"
              alt="Грб РБО"
              width={160}
              height={160}
              className="drop-shadow-[0_0_20px_rgba(194,33,38,0.4)]"
            />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-4 leading-tight">
            Ресор за безбедносне <br /> операције
          </h1>
          <div className="h-1 w-20 bg-[#c22126] mb-6" />
          <p className="text-blue-100/60 max-w-sm text-lg font-light">
            Информациони систем безбедносних података
          </p>
        </div>

        <div className="absolute bottom-10 flex items-center space-x-2 text-white/30 text-xs tracking-widest uppercase">
          <ShieldCheck className="h-4 w-4" />
          <span>Криптографска заштита података</span>
        </div>
      </div>

      {/* Form Side - Right */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 relative">
        <div className="w-full max-w-[420px] z-10">
          {/* Mobile Header */}
          <div className="lg:hidden flex flex-col items-center mb-10">
            <Image src="/images/rbo-grb-final.png" alt="Грб" width={80} height={80} className="mb-4" />
            <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight text-center">
              Ресор за безбедносне операције
            </h2>
          </div>

          <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.08)] border border-slate-100">
            <div className="mb-8 text-center lg:text-left">
              <h3 className="text-2xl font-bold text-slate-900">ПРИЈАВА</h3>
              <p className="text-slate-500 text-sm mt-2">Унесите број ваше службене легитимације.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="idCardNumber" className="text-slate-700 font-bold ml-1 text-sm">
                  Број легитимације
                </Label>
                <div className="relative group">
                  <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#c22126] transition-colors" />
                  <Input
                    id="idCardNumber"
                    type="text"
                    value={idCardNumber}
                    onChange={(e) => setIdCardNumber(e.target.value)}
                    placeholder="Број ваше легитимације"
                    required
                    className="pl-12 h-14 bg-slate-50 border-slate-200 text-black focus:ring-4 focus:ring-[#c22126]/10 focus:border-[#c22126] transition-all rounded-2xl font-medium"
                  />
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-red-50/50 rounded-2xl border border-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-red-900 leading-relaxed font-medium">
                  Сваки неовлашћени покушај приступа систему службеника је кажњив у складу са одредбама Закона о Ресору за безбедносне операције члан 13.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-14 bg-[#c22126] hover:bg-[#a01c20] text-white font-bold text-lg shadow-xl shadow-red-200 transition-all active:scale-[0.98] rounded-2xl"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Провера...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Lock className="h-5 w-5" /> Пријави се
                  </div>
                )}
              </Button>
            </form>

            {/* Notice Section */}
            <div className="mt-10 p-5 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-800 mb-2 uppercase tracking-wider">Обавештење:</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Подсећамо да је приступ систему службеника строго ограничен и намењен искључиво овлашћеним лицима. 
                Сваки неовлашћен покушај приступа биће евидентиран и може довести до дисциплинских мера.
              </p>
            </div>
          </div>
          
          <p className="mt-10 text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
            © 2026 Ресор за безбедносне операције Републике Србије
          </p>
        </div>
      </div>
    </div>
  )
}
