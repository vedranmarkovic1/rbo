"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BackButton } from "@/components/back-button"
import { useToast } from "@/hooks/use-toast"
import { Award, Calendar, Download, CheckCircle } from "lucide-react"

// Тип за сертификат
type Certificate = {
  id: string
  title: string
  issueDate: string
  expiryDate: string
  issuer: string
  recipient: string
  recipientId: string
  description: string
  certificateNumber: string
}

export default function CertificateDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [certificate, setCertificate] = useState<Certificate | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        // Овде би требало да се повеже са базом података
        // За сада ћемо користити пример податке
        const exampleData: Certificate = {
          id: params.id as string,
          title: "Сертификат за основну обуку",
          issueDate: "2025-03-15",
          expiryDate: "2027-03-15",
          issuer: "Ресор за безбедносне операције",
          recipient: "Марко Петровић",
          recipientId: "1",
          description: "Сертификат о успешно завршеној основној обуци за теренске операције",
          certificateNumber: "CERT-2025-001",
        }

        setCertificate(exampleData)
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
        toast({
          title: "Грешка",
          description: "Није могуће учитати податке о сертификату",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchCertificate()
  }, [params.id, toast])

  const handleDownload = () => {
    // У стварној апликацији, овде би се генерисао PDF или преузео сертификат
    toast({
      title: "Преузимање сертификата",
      description: "Сертификат се преузима...",
    })

    // Симулирамо преузимање
    setTimeout(() => {
      toast({
        title: "Успешно",
        description: "Сертификат је успешно преузет",
      })
    }, 1500)
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <BackButton />
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-center">
            <Award className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">Учитавање сертификата...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!certificate) {
    return (
      <div className="container mx-auto py-6">
        <BackButton />
        <Card>
          <CardHeader>
            <CardTitle>Грешка</CardTitle>
            <CardDescription>Сертификат није пронађен</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Није могуће пронаћи сертификат са датим идентификатором.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push("/training")}>Назад на обуку</Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <BackButton />
      <Card>
        <CardHeader className="text-center border-b pb-6">
          <div className="flex justify-center mb-4">
            <Award className="h-16 w-16 text-amber-500" />
          </div>
          <CardTitle className="text-3xl">{certificate.title}</CardTitle>
          <CardDescription>Број сертификата: {certificate.certificateNumber}</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
              <p className="text-lg">Овим се потврђује да је</p>
              <p className="text-2xl font-bold mt-2">{certificate.recipient}</p>
              <p className="text-lg mt-2">успешно завршио/ла</p>
              <p className="text-xl font-medium mt-2">{certificate.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Датум издавања</p>
                <div className="flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  <p>{new Date(certificate.issueDate).toLocaleDateString("sr-RS")}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Важи до</p>
                <div className="flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  <p>{new Date(certificate.expiryDate).toLocaleDateString("sr-RS")}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-b py-4 my-6">
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <p className="text-sm">Овај сертификат је званично признат од стране Ресора за безбедносне операције</p>
              </div>
            </div>

            <div className="text-center">
              <p className="font-medium">Издавач</p>
              <p>{certificate.issuer}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center border-t pt-6">
          <Button onClick={handleDownload} className="gap-2">
            <Download className="h-4 w-4" />
            Преузми сертификат
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
