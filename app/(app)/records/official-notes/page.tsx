"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Eye, Printer, Trash2, ScrollText, FileText, Loader2, Building2, ShieldCheck } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import type { OfficialNote } from "@/types"

export default function OfficialNotesPage() {
  const [notes, setNotes] = useState<OfficialNote[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false)
  const [selectedNote, setSelectedNote] = useState<OfficialNote | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  })

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      const response = await fetch("/api/official-notes")
      if (!response.ok) throw new Error("Failed to fetch notes")
      const data = await response.json()
      setNotes(data)
    } catch (error) {
      console.error("Error fetching official notes:", error)
      toast({
        title: "Грешка",
        description: "Није могуће учитати службене белешке.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateNote = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast({
        title: "Грешка",
        description: "Наслов и садржај су обавезни.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const validUserId = "3dd63832-65eb-462c-9bb3-3e4f194892a9" 

      const response = await fetch("/api/official-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          content: formData.content,
          author_id: validUserId, 
        }),
      })

      const result = await response.json()
      if (!response.ok) throw new Error(result.message || "Greška pri kreiranju")

      setNotes([result, ...notes])
      setIsCreateDialogOpen(false)
      setFormData({ title: "", content: "" })

      toast({
        title: "Успех",
        description: "Службена белешка је успешно креирана.",
      })
    } catch (error: any) {
      toast({
        title: "Грешка при креирању",
        description: error.message || "Није могуће креирати белешку.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteNote = async (id: string) => {
    try {
      const response = await fetch(`/api/official-notes/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete note")
      setNotes(notes.filter((note) => note.id !== id))
      toast({ title: "Успех", description: "Службена белешка је обрисана." })
    } catch (error) {
      toast({ title: "Грешка", description: "Није могуће обрисати белешку.", variant: "destructive" })
    }
  }

  const handlePreview = (note: OfficialNote) => {
    setSelectedNote(note)
    setIsPreviewDialogOpen(true)
  }

  const handlePrint = (id: string) => {
    if (typeof window !== "undefined") {
      const printUrl = `/records/official-notes/${id}/print`;
      const win = window.open(printUrl, "_blank");
      if (win) {
        win.focus();
      } else {
        toast({
          title: "Обавештење",
          description: "Молимо дозволите поп-уп прозоре у вашем претраживачу.",
        });
      }
    }
  }

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.author?.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-[#003366]" />
          <p className="text-[10px] font-black uppercase tracking-widest text-[#003366]">Учитавање евиденције...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] pb-12">
      {/* DRŽAVNO ZAGLAVLJE */}
      <div className="bg-[#003366] text-white p-6 shadow-md mb-8">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-sm">
              <ScrollText className="h-8 w-8 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] opacity-80 uppercase italic text-white">Република Србија • РБО</p>
              <h1 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                Службене белешке
              </h1>
            </div>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-white text-[#003366] hover:bg-gray-100 rounded-none uppercase text-[10px] font-black px-6">
                <Plus className="mr-2 h-4 w-4" />
                Нова белешка
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl rounded-none border-2 border-[#003366]">
              <DialogHeader className="border-b pb-4">
                <DialogTitle className="text-[#003366] font-black uppercase tracking-tight">Креирај нову службену белешку</DialogTitle>
                <DialogDescription className="text-[10px] uppercase font-bold text-gray-400">Службена документација за безбедносне операције</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-[10px] font-black uppercase text-gray-500">Наслов белешке</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Унесите предмет белешке..."
                    className="rounded-none border-gray-300 focus-visible:ring-[#003366] font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-[10px] font-black uppercase text-gray-500">Садржај извештаја</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Унесите детаљан опис..."
                    className="rounded-none border-gray-300 focus-visible:ring-[#003366] min-h-[200px] font-serif italic"
                  />
                </div>
              </div>
              <DialogFooter className="border-t pt-4">
                <Button variant="outline" className="rounded-none uppercase text-[10px] font-bold" onClick={() => setIsCreateDialogOpen(false)} disabled={isSubmitting}>
                  Откажи
                </Button>
                <Button className="rounded-none bg-[#003366] uppercase text-[10px] font-black" onClick={handleCreateNote} disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Заведи белешку
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="container mx-auto px-4 space-y-6">
        {/* STATS CARDS */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="rounded-none border-gray-300 shadow-sm border-t-4 border-t-[#003366]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Укупно белешки</CardTitle>
              <ScrollText className="h-4 w-4 text-[#003366] opacity-70" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-[#003366]">{notes.length}</div>
            </CardContent>
          </Card>
          <Card className="rounded-none border-gray-300 shadow-sm border-t-4 border-t-emerald-600">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Овај месец</CardTitle>
              <FileText className="h-4 w-4 text-emerald-600 opacity-70" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-emerald-600">
                {notes.filter(n => new Date(n.created_at).getMonth() === new Date().getMonth()).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SEARCH */}
        <Card className="rounded-none border-gray-300 shadow-sm overflow-hidden">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100">
             <CardTitle className="text-[10px] font-black uppercase text-[#003366]">Претрага архиве</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Претражите по наслову или аутору..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-none border-gray-300 focus-visible:ring-[#003366] font-bold text-xs uppercase"
              />
            </div>
          </CardContent>
        </Card>

        {/* TABLE */}
        <Card className="rounded-none border-gray-300 shadow-sm overflow-hidden">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-[10px] font-black uppercase text-[#003366]">Заведене белешке</CardTitle>
              <CardDescription className="text-[9px] uppercase font-bold text-gray-400 mt-1 italic">Званична евиденција ресора за безбедност</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-gray-100">
                <TableRow className="hover:bg-transparent border-b border-gray-200">
                  <TableHead className="text-[9px] font-black uppercase text-gray-600 px-6">Предмет белешке</TableHead>
                  <TableHead className="text-[9px] font-black uppercase text-gray-600">Овлашћено лице (Аутор)</TableHead>
                  <TableHead className="text-[9px] font-black uppercase text-gray-600">Даatum завођења</TableHead>
                  <TableHead className="text-right text-[9px] font-black uppercase text-gray-600 px-6">Команде</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNotes.map((note) => (
                  <TableRow key={note.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <TableCell className="px-6 font-bold text-xs uppercase text-gray-800">
                      {note.title}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#003366] uppercase">{note.author?.name || "Непознат"}</span>
                        {note.author?.rank && (
                          <Badge className="bg-gray-100 text-gray-600 rounded-none border border-gray-300 text-[8px] font-black uppercase px-1.5 py-0 shadow-none">
                            {note.author.rank}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-bold text-gray-500 italic font-serif">
                      {note.created_at ? new Date(note.created_at).toLocaleDateString("sr-RS") : "/"}
                    </TableCell>
                    <TableCell className="text-right px-6">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="outline" size="icon" className="h-7 w-7 rounded-none border-gray-300 shadow-sm" onClick={() => handlePreview(note)}>
                          <Eye className="h-3 w-3 text-[#003366]" />
                        </Button>
                        <Button variant="outline" size="icon" className="h-7 w-7 rounded-none border-gray-300 shadow-sm" onClick={() => handlePrint(note.id)}>
                          <Printer className="h-3 w-3 text-[#003366]" />
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="icon" className="h-7 w-7 rounded-none border-red-200 hover:bg-red-50 hover:border-red-400 group">
                              <Trash2 className="h-3 w-3 text-red-500" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-none border-2 border-red-600">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="uppercase font-black text-red-600">Потврдите брисање</AlertDialogTitle>
                              <AlertDialogDescription className="text-xs font-bold">
                                Ова белешка ће бити трајно уклоњена из базе података. Ова акција је неповратна.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-none uppercase text-[10px] font-bold">Откажи</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteNote(note.id)} className="rounded-none bg-red-600 uppercase text-[10px] font-black">
                                Избриши трајно
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* MODAL ZA PREGLED - RE-STILIZOVAN */}
      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white p-0 rounded-none border-2 border-[#003366] shadow-2xl">
          <div className="p-8 space-y-8">
            {/* Memorandum */}
            <div className="flex justify-between items-start border-b-2 border-gray-900 pb-6">
              <div className="space-y-1">
                <h2 className="text-lg font-black tracking-widest text-black">РЕПУБЛИКА СРБИЈА</h2>
                <p className="text-sm font-bold text-gray-800">МИНИСТАРСТВО ОДБРАНЕ</p>
                <p className="text-[10px] font-black uppercase text-gray-500 tracking-tighter">Ресор за безбедносне операције</p>
              </div>
              <div className="text-right">
                <ShieldCheck className="h-12 w-12 text-[#003366] ml-auto" />
                <p className="text-[9px] font-black text-gray-400 mt-2 uppercase tracking-tighter italic">Државна тајна • СТРОГО ПОВЕРЉИВО</p>
              </div>
            </div>

            {selectedNote && (
              <div className="space-y-8">
                <div className="text-center py-4">
                  <h3 className="text-xl font-black uppercase tracking-widest border-y border-gray-200 py-2 inline-block px-12">
                    СЛУЖБЕНА БЕЛЕШКА
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-8 text-[11px] font-bold uppercase text-gray-600">
                  <div className="space-y-2 border-l-2 border-gray-100 pl-4">
                    <p>Овлашћено лице: <span className="text-black font-black block text-sm">{selectedNote.author?.name || "Непознат"}</span></p>
                    <p>Чин/Позиција: <span className="text-black block font-black">{selectedNote.author?.rank || "/"}</span></p>
                  </div>
                  <div className="space-y-2 border-l-2 border-gray-100 pl-4">
                    <p>Датум и време: <span className="text-black block text-sm">{selectedNote.created_at ? new Date(selectedNote.created_at).toLocaleString("sr-RS") : "/"}</span></p>
                    <p>Предмет: <span className="text-[#003366] block font-black">{selectedNote.title}</span></p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase text-gray-400">Текст извештаја:</p>
                  <div className="p-8 bg-gray-50 border border-gray-100 text-gray-900 leading-relaxed font-serif italic text-lg whitespace-pre-wrap min-h-[300px] shadow-inner">
                    {selectedNote.content}
                  </div>
                </div>

                <div className="pt-12 flex justify-between items-end italic text-[10px] text-gray-400 uppercase font-bold">
                  <div>
                    <p>Документ генерисан кроз: РБО-СИС-А2</p>
                    <p>Идентификатор: {selectedNote.id.slice(0, 8)}</p>
                  </div>
                  <div className="text-center space-y-4">
                    <div className="border-b border-black w-48 mx-auto"></div>
                    <p className="text-black font-black">П О Т П И С</p>
                    <p className="text-[8px] tracking-[0.2em]">{selectedNote.author?.name}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="bg-gray-100 p-4 border-t flex gap-2">
            <Button variant="ghost" onClick={() => setIsPreviewDialogOpen(false)} className="rounded-none font-black uppercase text-[10px]">
              Затвори архив
            </Button>
            {selectedNote && (
              <Button onClick={() => handlePrint(selectedNote.id)} className="bg-[#003366] hover:bg-blue-900 rounded-none uppercase text-[10px] font-black px-8">
                <Printer className="mr-2 h-4 w-4" />
                Штампај оригинал
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
