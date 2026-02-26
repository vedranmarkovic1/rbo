"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { User, Settings, Lock, Bell } from "lucide-react"
import { useTheme } from "next-themes"

export default function SettingsPage() {
  const { toast } = useToast()
  const { theme, setTheme } = useTheme()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
  })
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    systemNotifications: true,
    operationUpdates: true,
    securityAlerts: true,
  })

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/auth/session")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setUser(data.user)
            setProfileData({
              name: data.user.name || "",
              email: data.user.email || "",
            })
          }
        }
      } catch (error) {
        console.error("Грешка при учитавању корисничких података:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [])

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setProfileData((prev) => ({
      ...prev,
      [id]: value,
    }))
  }

  const handleUpdateProfile = () => {
    toast({
      title: "Профил ажуриран",
      description: "Ваш профил је успешно ажуриран",
    })
  }

  const handleChangePassword = async () => {
    if (!user) {
      toast({
        title: "Грешка",
        description: "Корисник није пријављен",
        variant: "destructive",
      })
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Грешка",
        description: "Нове лозинке се не подударају",
        variant: "destructive",
      })
      return
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Грешка",
        description: "Нова лозинка мора имати најмање 6 карактера",
        variant: "destructive",
      })
      return
    }

    try {
      setIsChangingPassword(true)

      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Лозинка промењена",
          description: "Ваша лозинка је успешно промењена",
        })

        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
      } else {
        toast({
          title: "Грешка",
          description: data.message || "Дошло је до грешке при промени лозинке",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Грешка при промени лозинке:", error)
      toast({
        title: "Грешка",
        description: "Дошло је до грешке при промени лозинке",
        variant: "destructive",
      })
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotificationSettings((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleUpdateNotifications = () => {
    toast({
      title: "Подешавања обавештења ажурирана",
      description: "Ваша подешавања обавештења су успешно ажурирана",
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Подешавања</h1>
        <p className="text-muted-foreground">Управљајте вашим налогом и подешавањима система</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile" className="flex items-center">
            <User className="mr-2 h-4 w-4" />
            Профил
          </TabsTrigger>
          <TabsTrigger value="password" className="flex items-center">
            <Lock className="mr-2 h-4 w-4" />
            Лозинка
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center">
            <Bell className="mr-2 h-4 w-4" />
            Обавештења
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center">
            <Settings className="mr-2 h-4 w-4" />
            Изглед
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Профил</CardTitle>
              <CardDescription>Управљајте вашим профилним информацијама</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Име и презиме</Label>
                <Input id="name" value={profileData.name} onChange={handleProfileChange} disabled={loading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Корисничко име</Label>
                <Input id="username" defaultValue={user?.username || ""} disabled />
                <p className="text-xs text-muted-foreground">Корисничко име не може бити промењено</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Е-пошта</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileData.email}
                  onChange={handleProfileChange}
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rank">Чин</Label>
                <Input id="rank" defaultValue={user?.rank || ""} disabled />
                <p className="text-xs text-muted-foreground">Чин може променити само администратор</p>
              </div>
              <Button onClick={handleUpdateProfile}>Сачувај промене</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="password" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Промена лозинке</CardTitle>
              <CardDescription>Ажурирајте вашу лозинку</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Тренутна лозинка</Label>
                <Input
                  id="current-password"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  disabled={isChangingPassword}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">Нова лозинка</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  disabled={isChangingPassword}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Потврдите нову лозинку</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  disabled={isChangingPassword}
                />
              </div>
              <Button onClick={handleChangePassword} disabled={isChangingPassword}>
                {isChangingPassword ? "Промена лозинке..." : "Промени лозинку"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Подешавања обавештења</CardTitle>
              <CardDescription>Прилагодите како примате обавештења</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications">Обавештења путем е-поште</Label>
                  <p className="text-sm text-muted-foreground">Примајте обавештења на вашу е-пошту</p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={notificationSettings.emailNotifications}
                  onCheckedChange={(checked) => handleNotificationChange("emailNotifications", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="system-notifications">Системска обавештења</Label>
                  <p className="text-sm text-muted-foreground">Примајте обавештења у систему</p>
                </div>
                <Switch
                  id="system-notifications"
                  checked={notificationSettings.systemNotifications}
                  onCheckedChange={(checked) => handleNotificationChange("systemNotifications", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="operation-updates">Ажурирања операција</Label>
                  <p className="text-sm text-muted-foreground">Примајте обавештења о променама у операцијама</p>
                </div>
                <Switch
                  id="operation-updates"
                  checked={notificationSettings.operationUpdates}
                  onCheckedChange={(checked) => handleNotificationChange("operationUpdates", checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="security-alerts">Безбедносна упозорења</Label>
                  <p className="text-sm text-muted-foreground">Примајте обавештења о безбедносним инцидентима</p>
                </div>
                <Switch
                  id="security-alerts"
                  checked={notificationSettings.securityAlerts}
                  onCheckedChange={(checked) => handleNotificationChange("securityAlerts", checked)}
                />
              </div>
              <Button onClick={handleUpdateNotifications}>Сачувај подешавања</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Изглед</CardTitle>
              <CardDescription>Прилагодите изглед апликације</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="theme">Тема</Label>
                <div className="flex space-x-2">
                  <Button
                    variant={theme === "light" ? "default" : "outline"}
                    onClick={() => setTheme("light")}
                    className="flex-1"
                  >
                    Светла
                  </Button>
                  <Button
                    variant={theme === "dark" ? "default" : "outline"}
                    onClick={() => setTheme("dark")}
                    className="flex-1"
                  >
                    Тамна
                  </Button>
                  <Button
                    variant={theme === "system" ? "default" : "outline"}
                    onClick={() => setTheme("system")}
                    className="flex-1"
                  >
                    Системска
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
