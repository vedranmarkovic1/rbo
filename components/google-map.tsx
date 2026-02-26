"use client"

import { useEffect, useRef, useState } from "react"

interface GoogleMapProps {
  center?: { lat: number; lng: number }
  zoom?: number
  markers?: Array<{
    position: { lat: number; lng: number }
    title?: string
    type?: "operation" | "team" | "interest"
  }>
  height?: string
}

export function GoogleMap({ center, zoom = 12, markers = [], height = "400px" }: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    // Проверавамо да ли је Google Maps API већ учитан
    if (window.google && window.google.maps) {
      setMapLoaded(true)
      return
    }

    // Јединствени ID за callback функцију
    const callbackName = `googleMapsCallback_${Math.random().toString(36).substring(7)}`

    // Дефинишемо callback функцију глобално
    window[callbackName] = () => {
      setMapLoaded(true)
    }

    // Учитавање Google Maps API
    const script = document.createElement("script")
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBnSrCl0UvzIIBnokjrAJNEzFn7TXqHvR0&callback=${callbackName}`
    script.async = true
    script.defer = true
    document.head.appendChild(script)

    return () => {
      // Чистимо глобалну функцију када се компонента демонтира
      window[callbackName] = undefined
      // Уклањамо скрипт ако је потребно
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [])

  // Иницијализација мапе када се API учита
  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return

    try {
      // Креирамо мапу
      const mapOptions = {
        center: center || { lat: 44.787197, lng: 20.457273 }, // Београд као подразумевани центар
        zoom: zoom,
        mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
      }

      const map = new window.google.maps.Map(mapRef.current, mapOptions)

      // Додавање маркера
      markers.forEach((marker) => {
        const icon = {
          url: "",
          scaledSize: new window.google.maps.Size(30, 30),
        }

        // Различите иконе за различите типове маркера
        switch (marker.type) {
          case "operation":
            icon.url = "https://maps.google.com/mapfiles/ms/icons/blue-dot.png"
            break
          case "team":
            icon.url = "https://maps.google.com/mapfiles/ms/icons/green-dot.png"
            break
          case "interest":
            icon.url = "https://maps.google.com/mapfiles/ms/icons/red-dot.png"
            break
          default:
            icon.url = "https://maps.google.com/mapfiles/ms/icons/red-dot.png"
        }

        new window.google.maps.Marker({
          position: marker.position,
          map: map,
          title: marker.title,
          icon: icon,
        })
      })
    } catch (error) {
      console.error("Грешка при иницијализацији Google мапе:", error)
    }
  }, [mapLoaded, center, zoom, markers])

  return (
    <div>
      <div ref={mapRef} style={{ width: "100%", height }} />
      {!mapLoaded && (
        <div className="flex items-center justify-center" style={{ width: "100%", height }}>
          <p>Учитавање мапе...</p>
        </div>
      )}
    </div>
  )
}

// Додајемо глобалну декларацију за TypeScript
declare global {
  interface Window {
    google: any
    [key: string]: any
  }
}
