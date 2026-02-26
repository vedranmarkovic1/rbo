"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useToast } from "@/hooks/use-toast"
import { createLocation } from "@/lib/locations-service"
import { useRouter } from "next/navigation"

// Дефинисање шеме валидације
const formSchema = z.object({
  name: z.string().min(2, { message: "Назив мора имати најмање 2 карактера" }),
  description: z.string().min(5, { message: "Опис мора имати најмање 5 карактера" }),
  latitude: z.string().refine((val) => !isNaN(Number.parseFloat(val)), {
    message: "Географска ширина мора бити број",
  }),
  longitude: z.string().refine((val) => !isNaN(Number.parseFloat(val)), {
    message: "Географска дужина мора бити број",
  }),
  location_type: z.enum(["operation", "team", "interest"]),
  related_to: z.string().optional(),
})

export function AddLocationForm() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  // Иницијализација форме
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      latitude: "44.787197", // Београд
      longitude: "20.457273", // Београд
      location_type: "interest",
      related_to: "",
    },
  })

  // Функција за слање форме
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)

    try {
      const result = await createLocation({
        name: values.name,
        description: values.description,
        latitude: Number.parseFloat(values.latitude),
        longitude: Number.parseFloat(values.longitude),
        location_type: values.location_type,
        related_to: values.related_to || undefined,
      })

      if (result.success) {
        toast({
          title: "Успешно",
          description: "Локација је успешно додата",
        })
        form.reset()

        // Освежавамо страницу да би се приказала нова локација
        router.refresh()
      } else {
        throw new Error(result.message)
      }
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при додавању локације",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Назив локације</FormLabel>
              <FormControl>
                <Input placeholder="Унесите назив локације" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Опис</FormLabel>
              <FormControl>
                <Textarea placeholder="Унесите опис локације" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Географска ширина</FormLabel>
                <FormControl>
                  <Input placeholder="нпр. 44.787197" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Географска дужина</FormLabel>
                <FormControl>
                  <Input placeholder="нпр. 20.457273" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="location_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Тип локације</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Изаберите тип локације" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="operation">Операција</SelectItem>
                  <SelectItem value="team">Тим</SelectItem>
                  <SelectItem value="interest">Локација од интереса</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>Изаберите тип локације који додајете</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="related_to"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Повезано са (опционо)</FormLabel>
              <FormControl>
                <Input placeholder="ID операције или тима" {...field} />
              </FormControl>
              <FormDescription>Унесите ID операције или тима ако је локација повезана</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Сачекајте..." : "Додај локацију"}
        </Button>
      </form>
    </Form>
  )
}
