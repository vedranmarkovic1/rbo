"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"

// Типови за маркере
interface MapMarker {
  position: {
    lat: number
    lng: number
  }
  title: string
  type: "operation" | "team" | "interest"
}

// Типови за пропсе
interface ClientMapProps {
  markers: MapMarker[]
  height?: string
  zoom?: number
}

// Динамички увоз компоненте за мапу без SSR
const DynamicMap = dynamic(() => import("./map-component"), {
  ssr: false,
  loading: () => <MapPlaceholder />,
})

function MapPlaceholder({ height = "300px" }: { height?: string }) {
  return (
    <div className="w-full bg-gray-100 flex items-center justify-center" style={{ height }}>
      <p>Учитавање мапе...</p>
    </div>
  )
}

export function ClientMap({ markers, height = "300px", zoom = 6 }: ClientMapProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return <MapPlaceholder height={height} />
  }

  return <DynamicMap markers={markers} height={height} zoom={zoom} />
}
