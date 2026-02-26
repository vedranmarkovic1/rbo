import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getOperations } from "@/lib/operations-service"
import { getLocations } from "@/lib/locations-service"
import { BackButton } from "@/components/back-button"
import { ClientMap } from "@/components/client-map"
import { AddLocationForm } from "@/components/add-location-form"
import { MapPin, Shield, Target, Activity, Map as MapIcon, Plus } from "lucide-react"

export default async function MapsPage() {
  const operations = await getOperations()
  const locations = await getLocations()

  // Припрема података за мапу
  const operationMarkers = operations.map((op) => ({
    position: {
      lat: Number.parseFloat(op.latitude || "44.787197"),
      lng: Number.parseFloat(op.longitude || "20.457273"),
    },
    title: op.name,
    type: "operation" as const,
  }))

  const locationMarkers = locations.map((loc) => ({
    position: {
      lat: Number.parseFloat(loc.latitude.toString() || "44.787197"),
      lng: Number.parseFloat(loc.longitude.toString() || "20.457273"),
    },
    title: loc.name,
    type: "interest" as const,
  }))

  // Комбинујемо све маркере
  const allMarkers = [...operationMarkers, ...locationMarkers]

  return (
    <div className="min-h-screen bg-[#f4f7f9] pb-12">
      {/* DRŽAVNO ZAGLAVLJE */}
      <div className="bg-[#003366] text-white shadow-lg border-b-4 border-red-700">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="bg-white p-2 rounded-none shadow-xl border border-gray-300">
                <img 
                  src="/images/design-mode/RBO%20GRB%281%29%281%29.svg" 
                  alt="РБО Грб" 
                  className="w-14 h-14" 
                />
              </div>
              <div>
                <p className="text-[10px] font-black tracking-[0.3em] uppercase opacity-70 italic">
                  Република Србија • Министарство одбране
                </p>
                <h1 className="text-3xl font-black tracking-tighter uppercase flex items-center gap-3">
                  <MapIcon className="h-8 w-8 text-red-500" />
                  Оперативне мапе
                </h1>
                <p className="text-blue-200 text-xs font-bold uppercase tracking-widest mt-1">
                  Ресор за безбедносне операције • ГИС Сектор
                </p>
              </div>
            </div>
            <BackButton />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-6 space-y-8">
        {/* СТАТИСТИКЕ - STILIZOVANE KAO DASHBOARD INDIKATORI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="rounded-none border-b-4 border-b-blue-600 shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Активне операције</p>
                  <p className="text-4xl font-black text-[#003366]">
                    {operations.filter((op) => op.status === "active").length}
                  </p>
                </div>
                <div className="bg-blue-50 p-3 rounded-none border border-blue-100">
                    <Shield className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-b-4 border-b-red-600 shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Локације од интереса</p>
                  <p className="text-4xl font-black text-red-700">{locationMarkers.length}</p>
                </div>
                <div className="bg-red-50 p-3 rounded-none border border-red-100">
                    <Target className="h-8 w-8 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-b-4 border-b-emerald-600 shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Укупно маркера</p>
                  <p className="text-4xl font-black text-emerald-700">{allMarkers.length}</p>
                </div>
                <div className="bg-emerald-50 p-3 rounded-none border border-emerald-100">
                    <MapPin className="h-8 w-8 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* MAPA SECTOR */}
          <div className="lg:col-span-3">
            <Card className="shadow-2xl rounded-none border-2 border-gray-200 bg-white overflow-hidden">
              <CardHeader className="bg-[#1a1a1a] text-white border-b-4 border-red-600 py-4">
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="flex items-center text-xl font-black uppercase tracking-tight">
                        <MapPin className="mr-3 h-6 w-6 text-red-500" />
                        Оперативна мапа Републике Србије
                        </CardTitle>
                        <CardDescription className="text-gray-400 font-bold text-[10px] uppercase mt-1">
                        Систем за праћење у реалном времену • Криптографски заштићен пренос
                        </CardDescription>
                    </div>
                    <div className="bg-red-600/10 border border-red-600 px-3 py-1 flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-600 rounded-full animate-ping"></div>
                        <span className="text-[10px] font-black text-red-500 uppercase tracking-widest tracking-tighter">Live Monitor</span>
                    </div>
                </div>
              </CardHeader>
              <CardContent className="p-0 border-t border-gray-800">
                <div className="relative">
                  <ClientMap markers={allMarkers} height="700px" zoom={7} />
                  {/* Overlay indikator na mapi */}
                  <div className="absolute top-4 left-4 bg-white/95 border-2 border-[#003366] rounded-none p-3 shadow-2xl">
                    <div className="flex items-center space-x-2 text-[10px] font-black uppercase text-[#003366]">
                      <Activity className="h-4 w-4 text-red-600 animate-pulse" />
                      <span>Статус: Активно праћење терена</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* SIDEBAR SECTOR */}
          <div className="space-y-6">
            <Card className="shadow-xl rounded-none border-2 border-gray-200 bg-white">
              <CardHeader className="bg-emerald-700 text-white py-3">
                <CardTitle className="flex items-center text-sm font-black uppercase italic">
                  <Plus className="mr-2 h-5 w-5" />
                  Додај локацију
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <AddLocationForm />
              </CardContent>
            </Card>

            <Card className="shadow-xl rounded-none border-2 border-gray-200 bg-white overflow-hidden">
              <CardHeader className="bg-gray-100 border-b-2 border-gray-200 py-3">
                <CardTitle className="flex items-center text-xs font-black uppercase text-gray-700 tracking-widest">
                  <Target className="mr-2 h-4 w-4 text-[#003366]" />
                  Легенда и симболи
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                  <div className="flex items-center p-3 bg-blue-50 border-l-4 border-blue-600 transition-all">
                    <div className="w-3 h-3 bg-blue-600 rounded-full mr-3 shadow-md"></div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-blue-900">Безбедносне операције</p>
                      <p className="text-[9px] font-bold text-blue-700">{operationMarkers.length} Локација</p>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-red-50 border-l-4 border-red-600 transition-all">
                    <div className="w-3 h-3 bg-red-600 rounded-full mr-3 shadow-md"></div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-red-900">Локације од интереса</p>
                      <p className="text-[9px] font-bold text-red-700">{locationMarkers.length} Локација</p>
                    </div>
                  </div>
              </CardContent>
            </Card>

            <Card className="shadow-xl rounded-none border-2 border-gray-200 bg-white">
              <CardHeader className="bg-[#003366] text-white py-3">
                <CardTitle className="flex items-center text-xs font-black uppercase italic tracking-widest">
                  <Shield className="mr-2 h-4 w-4" />
                  Активни сектори
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                  {operations
                    .filter((op) => op.status === "active")
                    .map((op) => (
                      <div
                        key={op.id}
                        className="p-3 bg-gray-50 border border-gray-200 hover:border-red-300 hover:bg-red-50/30 transition-all group"
                      >
                        <p className="font-black text-[#003366] text-[11px] uppercase group-hover:text-red-700 transition-colors">{op.name}</p>
                        <p className="text-[10px] font-bold text-gray-500 flex items-center mt-1 uppercase italic">
                          <MapPin className="h-3 w-3 mr-1 text-red-500" />
                          {op.location}
                        </p>
                        <div className="flex items-center mt-2">
                          <div className="w-1.5 h-1.5 bg-red-600 rounded-full mr-2 animate-pulse"></div>
                          <span className="text-[9px] font-black text-red-600 uppercase tracking-tighter">Оперативни статус: Активан</span>
                        </div>
                      </div>
                    ))}
                  {operations.filter((op) => op.status === "active").length === 0 && (
                    <div className="text-center py-6 text-gray-400 border-2 border-dashed border-gray-100 italic">
                      <p className="text-xs">Нема активних операција</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-xl rounded-none border-2 border-gray-200 bg-white">
              <CardHeader className="bg-[#b45309] text-white py-3">
                <CardTitle className="flex items-center text-xs font-black uppercase italic tracking-widest">
                  <Target className="mr-2 h-4 w-4 text-white" />
                  Објекти под надзором
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                  {locations.slice(0, 5).map((loc) => (
                    <div
                      key={loc.id}
                      className="p-3 bg-amber-50/50 border border-amber-200 hover:bg-amber-100 transition-all"
                    >
                      <p className="font-black text-amber-900 text-[11px] uppercase tracking-tight">{loc.name}</p>
                      <p className="text-[10px] font-bold text-amber-700 mt-1 leading-tight italic truncate">{loc.description}</p>
                      <div className="flex items-center mt-2">
                        <div className="w-1.5 h-1.5 bg-amber-600 rounded-full mr-2 shadow-sm"></div>
                        <span className="text-[9px] font-black text-amber-700 uppercase">Статус: Под надзором</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
