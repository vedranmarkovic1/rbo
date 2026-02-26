"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, Save, AlertCircle } from "lucide-react";
import { createWantedPerson } from "@/lib/wanted-service";
import { BackButton } from "@/components/back-button";
import { DatePickerWithYear } from "@/components/date-picker-with-year";

interface FormData {
  first_name: string;
  last_name: string;
  nationality: string;
  height: string;
  weight: string;
  eye_color: string;
  hair_color: string;
  distinguishing_marks: string;
  last_known_location: string;
  wanted_for: string;
  danger_level: string;
  photo_url: string | null; // Dodato polje za Base64 sliku
}

export default function NewWantedPersonPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [formData, setFormData] = useState<FormData>({
    first_name: "",
    last_name: "",
    nationality: "Србија",
    height: "",
    weight: "",
    eye_color: "",
    hair_color: "",
    distinguishing_marks: "",
    last_known_location: "",
    wanted_for: "",
    danger_level: "medium",
    photo_url: null, // Inicijalizacija kao null
  });
  
  const [date, setDate] = useState<Date | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));

      // Konvertovanje slike u Base64
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setSelectedPhoto(null);
    setPhotoPreview(null);
    setFormData(prev => ({ ...prev, photo_url: null })); // Resetovanje photo_url
  };

  const validateForm = () => {
    if (!formData.first_name.trim()) {
      toast({ title: "Грешка", description: "Име је обавезно поље", variant: "destructive" });
      return false;
    }
    if (!formData.last_name.trim()) {
      toast({ title: "Грешка", description: "Презиме је обавезно поље", variant: "destructive" });
      return false;
    }
    if (!date) {
      toast({ title: "Грешка", description: "Датум рођења је обавезан", variant: "destructive" });
      return false;
    }
    if (!formData.wanted_for.trim()) {
      toast({ title: "Грешка", description: "Разлог потраге је обавезан", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const personData = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        date_of_birth: date.toISOString().split("T")[0],
        nationality: formData.nationality,
        height: formData.height ? parseInt(formData.height) : null,
        weight: formData.weight ? parseInt(formData.weight) : null,
        eye_color: formData.eye_color.trim() || null,
        hair_color: formData.hair_color.trim() || null,
        distinguishing_marks: formData.distinguishing_marks.trim() || null,
        last_known_location: formData.last_known_location.trim() || null,
        wanted_for: formData.wanted_for.trim(),
        danger_level: formData.danger_level,
        photo_url: formData.photo_url, // Čuvanje Base64 slike
        status: "active" as const,
      };

      const result = await createWantedPerson(personData);

      if (!result?.id) {
        throw new Error("Непозната грешка приликом креирања потернице");
      }

      toast({
        title: "Успешно",
        description: `Потерница за ${personData.first_name} ${personData.last_name} је успешно креирана.`,
      });

      // Reset form state
      setFormData({
        first_name: "",
        last_name: "",
        nationality: "Србија",
        height: "",
        weight: "",
        eye_color: "",
        hair_color: "",
        distinguishing_marks: "",
        last_known_location: "",
        wanted_for: "",
        danger_level: "medium",
        photo_url: null, // Resetovanje photo_url
      });
      setDate(null);
      removePhoto();

      router.push("/records/wanted");
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error?.message || "Није могуће креирати нову потерницу. Проверите интернет везу.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-6 bg-gradient-to-br from-slate-50 to-red-50 min-h-screen">
      <BackButton />

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
            Нова потерница
          </h1>
          <p className="text-muted-foreground mt-2">Креирајте нову потерницу за тражену особу</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Лева колона - Основни подаци */}
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <CardTitle className="flex items-center">
                <AlertCircle className="mr-2 h-5 w-5" />
                Основни подаци
              </CardTitle>
              <CardDescription className="text-blue-100">Унесите основне податке о траженој особи</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name" className="text-sm font-medium">
                    Име <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    placeholder="Унесите име"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name" className="text-sm font-medium">
                    Презиме <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    placeholder="Унесите презиме"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Датум рођења <span className="text-red-500">*</span>
                </Label>
                <DatePickerWithYear 
                  date={date} 
                  onDateChange={setDate} 
                  placeholder="Изаберите датум рођења" 
                  required 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nationality" className="text-sm font-medium">
                  Држављанство
                </Label>
                <Input
                  id="nationality"
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleInputChange}
                  placeholder="Држављанство"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="height" className="text-sm font-medium">
                    Висина (цм)
                  </Label>
                  <Input
                    id="height"
                    name="height"
                    type="number"
                    value={formData.height}
                    onChange={handleInputChange}
                    placeholder="180"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight" className="text-sm font-medium">
                    Тежина (кг)
                  </Label>
                  <Input
                    id="weight"
                    name="weight"
                    type="number"
                    value={formData.weight}
                    onChange={handleInputChange}
                    placeholder="75"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eye_color" className="text-sm font-medium">
                    Боја очију
                  </Label>
                  <Input
                    id="eye_color"
                    name="eye_color"
                    value={formData.eye_color}
                    onChange={handleInputChange}
                    placeholder="Браон"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hair_color" className="text-sm font-medium">
                    Боја косе
                  </Label>
                  <Input
                    id="hair_color"
                    name="hair_color"
                    value={formData.hair_color}
                    onChange={handleInputChange}
                    placeholder="Црна"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="distinguishing_marks" className="text-sm font-medium">
                  Посебне ознаке
                </Label>
                <Textarea
                  id="distinguishing_marks"
                  name="distinguishing_marks"
                  value={formData.distinguishing_marks}
                  onChange={handleInputChange}
                  placeholder="Опишите посебне ознаке, тетоваже, ожиљке..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Десна колона */}
          <div className="space-y-6">
            {/* Детаљи потраге */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-red-500 to-red-600 text-white">
                <CardTitle className="flex items-center">
                  <AlertCircle className="mr-2 h-5 w-5" />
                  Детаљи потраге
                </CardTitle>
                <CardDescription className="text-red-100">Унесите детаље о потрази за особом</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="wanted_for" className="text-sm font-medium">
                    Тражен због <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="wanted_for"
                    name="wanted_for"
                    value={formData.wanted_for}
                    onChange={handleInputChange}
                    placeholder="Опишите разлог потраге..."
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_known_location" className="text-sm font-medium">
                    Последња позната локација
                  </Label>
                  <Input
                    id="last_known_location"
                    name="last_known_location"
                    value={formData.last_known_location}
                    onChange={handleInputChange}
                    placeholder="Београд, Нови Београд..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Ниво опасности</Label>
                  <Select
                    value={formData.danger_level}
                    onValueChange={(value) => handleSelectChange("danger_level", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Изаберите ниво опасности" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Ниско опасан</SelectItem>
                      <SelectItem value="medium">Средње опасан</SelectItem>
                      <SelectItem value="high">Високо опасан</SelectItem>
                      <SelectItem value="extreme">Екстремно опасан</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Фотографија */}
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                <CardTitle className="flex items-center">
                  <Upload className="mr-2 h-5 w-5" />
                  Фотографија
                </CardTitle>
                <CardDescription className="text-purple-100">Додајте фотографију тражене особе</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {photoPreview ? (
                  <div className="space-y-4">
                    <div className="relative">
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-full h-64 object-cover rounded-lg border-2 border-purple-200"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={removePhoto}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                      {selectedPhoto?.name} ({(selectedPhoto ? selectedPhoto.size / 1024 / 1024 : 0).toFixed(2)} MB)
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="photo"
                      className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-purple-300 rounded-lg cursor-pointer bg-purple-50 hover:bg-purple-100 transition-colors"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-10 h-10 mb-4 text-purple-500" />
                        <p className="mb-2 text-sm text-purple-700">
                          <span className="font-semibold">Кликните за отпремање</span> или превуците и отпустите
                        </p>
                        <p className="text-xs text-purple-600">PNG, JPG или JPEG (макс. 5MB)</p>
                      </div>
                      <input id="photo" type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                    </label>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Дугмад */}
        <div className="mt-8 flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/records/wanted")}
            disabled={isSubmitting}
          >
            Откажи
          </Button>
          <Button type="submit" disabled={isSubmitting} className="bg-red-600 hover:bg-red-700 min-w-[120px]">
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Сачекајте...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Креирај потерницу
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
