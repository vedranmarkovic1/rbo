"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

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
interface MapComponentProps {
  markers: MapMarker[]
  height?: string
  zoom?: number
}

// Иконе за различите типове маркера
const getMarkerIcon = (type: string) => {
  const iconUrl =
    type === "operation"
      ? "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png"
      : type === "team"
        ? "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png"
        : "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png"

  return new L.Icon({
    iconUrl,
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  })
}

export default function MapComponent({ markers, height = "300px", zoom = 6 }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Иницијализација мапе
    const map = L.map(mapRef.current).setView([44.787197, 20.457273], zoom)

    // Додавање OpenStreetMap слоја
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    // Додавање маркера
    markers.forEach((marker) => {
      L.marker([marker.position.lat, marker.position.lng], { icon: getMarkerIcon(marker.type) })
        .addTo(map)
        .bindPopup(marker.title)
    })

    // Чување референце на мапу
    mapInstanceRef.current = map

    // Ажурирање величине мапе
    map.invalidateSize()

    // Чишћење при демонтирању компоненте
    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [markers, zoom])

  return <div ref={mapRef} style={{ height, width: "100%" }} />
}
