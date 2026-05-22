"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

export default function PrintNotePage() {
  const params = useParams()
  const [note, setNote] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getNote() {
      try {
        const res = await fetch(`/api/official-notes/${params.id}`)
        if (!res.ok) throw new Error()
        const data = await res.json()
        setNote(data)
      } catch (e) {
        console.error("Greška pri učitavanju:", e)
      } finally {
        setLoading(false)
      }
    }
    if (params.id) getNote()
  }, [params.id])

  useEffect(() => {
    if (!loading && note) {
      // Mala pauza da se fontovi i stilovi učitaju pre štampe
      const timer = setTimeout(() => {
        window.print()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [loading, note])

  if (loading) return null // Prazno dok se učitava da ne bljesne sadržaj
  if (!note) return <div className="p-10">Документ није пронађен.</div>

  return (
    <div className="min-h-screen bg-white text-black p-[20mm] font-serif">
      {/* Stilovi koji forsiraju belu pozadinu i sakrivaju višak pri štampi */}
      <style jsx global>{`
        @media print {
          body { background: white !important; padding: 0 !important; }
          @page { size: auto; margin: 20mm; }
          .no-print { display: none !important; }
        }
        /* Sakriva navigaciju ako je layout vuče */
        nav, header, footer, aside { display: none !important; }
      `}</style>

      {/* Memoranduma deo */}
      <div className="text-center mb-12 border-b-2 border-black pb-6">
        <h1 className="text-2xl font-bold uppercase leading-tight">Република Србија</h1>
        <h2 className="text-xl font-bold uppercase leading-tight">Министарство Одбране</h2>
        <p className="text-lg">Ресор за безбедносне операције</p>
      </div>

      {/* Podaci o dokumentu */}
      <div className="flex justify-between mb-12 text-base">
        <div className="space-y-1">
          <p><strong>Службено лице:</strong> {note.author?.name || "/"}</p>
          <p><strong>Чин:</strong> {note.author?.rank || "/"}</p>
          <p><strong>ИД:</strong> {note.author?.id_card_number || "/"}</p>
        </div>
        <div className="text-right space-y-1">
          <p><strong>Датум:</strong> {new Date(note.created_at).toLocaleDateString("sr-RS")}</p>
          <p><strong>Протокол бр:</strong> {note.id?.split('-')[0].toUpperCase()}</p>
        </div>
      </div>

      {/* Naslov beleške */}
      <div className="mb-8">
        <h3 className="text-center text-xl font-bold uppercase underline">
          СЛУЖБЕНА БЕЛЕШКА: {note.title}
        </h3>
      </div>
      
      {/* Glavni tekst */}
      <div className="text-justify leading-[1.6] whitespace-pre-wrap text-[12pt] min-h-[400px]">
        {note.content}
      </div>

      {/* Potpis na dnu */}
      <div className="mt-20 flex justify-end">
        <div className="text-center w-72">
          <div className="border-b border-black mb-2"></div>
          <p className="font-bold text-lg">{note.author?.name}</p>
          <p className="text-xs uppercase tracking-tighter text-gray-600">
            Потпис овлашћеног лица
          </p>
          <p className="mt-4 text-[10px] text-gray-400">М.П.</p>
        </div>
      </div>
    </div>
  )
}
