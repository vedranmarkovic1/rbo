"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import type { OfficialNote } from "@/types"

export default function PrintOfficialNotePage() {
  const params = useParams()
  const [note, setNote] = useState<OfficialNote | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await fetch(`/api/official-notes/${params.id}`)
        if (!response.ok) throw new Error("Failed to fetch note")
        const data = await response.json()
        setNote(data)
      } catch (error) {
        console.error("Error fetching official note:", error)
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchNote()
    }
  }, [params.id])

  useEffect(() => {
    if (note && !loading) {
      // Auto-print when component loads
      setTimeout(() => {
        window.print()
      }, 500)
    }
  }, [note, loading])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Учитавање...</div>
      </div>
    )
  }

  if (!note) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg text-red-600">Службена белешка није пронађена</div>
      </div>
    )
  }

  const base64Logo =
    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRkZGRkZGIiBzdHJva2U9IiMwMDAwMDAiIHN0cm9rZS13aWR0aD0iMiIvPgo8dGV4dCB4PSI1MCIgeT0iNTUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiMwMDAwMDAiPlJCTzwvdGV4dD4KPC9zdmc+"

  return (
    <div className="min-h-screen bg-white">
      <style jsx global>{`
        @media print {
          body { margin: 0; }
          .print-container { 
            width: 210mm; 
            min-height: 297mm; 
            margin: 0 auto; 
            padding: 20mm;
            font-family: 'Times New Roman', serif;
            font-size: 12pt;
            line-height: 1.5;
          }
          .no-print { display: none !important; }
        }
        
        @media screen {
          .print-container {
            max-width: 210mm;
            min-height: 297mm;
            margin: 20px auto;
            padding: 20mm;
            background: white;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            font-family: 'Times New Roman', serif;
            font-size: 12pt;
            line-height: 1.5;
          }
        }
      `}</style>

      <div className="print-container">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img src={base64Logo || "/placeholder.svg"} alt="РБО Грб" className="w-16 h-16 mr-4" />
            <div>
              <h1 className="text-xl font-bold mb-1">МИНИСТАРСТВО ОДБРАНЕ</h1>
              <h2 className="text-lg font-semibold mb-1">РЕПУБЛИКЕ СРБИЈЕ</h2>
              <h3 className="text-base font-medium">Речна бригада обезбеђења</h3>
            </div>
            <img src={base64Logo || "/placeholder.svg"} alt="МО Грб" className="w-16 h-16 ml-4" />
          </div>
          <div className="border-b-2 border-black w-full mb-6"></div>
          <h2 className="text-lg font-bold uppercase">{note.title}</h2>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Подаци о састављачу */}
          <div>
            <h3 className="font-bold text-base mb-3 underline">Подаци о састављачу:</h3>
            <div className="ml-4 space-y-1">
              <p>
                <strong>Име и презиме службеника РБО-а:</strong> {note.author?.name || "Непознат"}
              </p>
              <p>
                <strong>Чин:</strong> {note.author?.rank || "Није наведен"}
              </p>
              <p>
                <strong>Број легитимације:</strong> {note.author?.id_card_number || "Није наведен"}
              </p>
            </div>
          </div>

          {/* Предмет белешке */}
          <div>
            <h3 className="font-bold text-base mb-3 underline">Предмет белешке:</h3>
            <div className="ml-4">
              <p className="text-justify">{note.subject}</p>
            </div>
          </div>

          {/* Садржај белешке */}
          <div>
            <h3 className="font-bold text-base mb-3 underline">Садржај белешке:</h3>
            <div className="ml-4 min-h-[200px]">
              <div className="text-justify whitespace-pre-wrap">{note.content}</div>
            </div>
          </div>

          {/* Потпис */}
          <div className="mt-16 pt-8">
            <div className="flex justify-between items-end">
              <div>
                <p>
                  <strong>Датум:</strong> {new Date(note.created_at).toLocaleDateString("sr-RS")}
                </p>
                <p>
                  <strong>Место:</strong> Нови Сад
                </p>
              </div>
              <div className="text-center">
                <div className="border-b-2 border-black w-64 mb-2"></div>
                <p className="text-sm font-bold">Потпис службеника РБО-а</p>
                <p className="text-sm mt-1">{note.author?.name || "Непознат"}</p>
                <p className="text-sm">{note.author?.rank || ""}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-gray-300 text-center text-xs text-gray-600">
          <p>Речна бригада обезбеђења - Службена белешка</p>
          <p>Генерисано: {new Date().toLocaleString("sr-RS")}</p>
        </div>
      </div>
    </div>
  )
}
