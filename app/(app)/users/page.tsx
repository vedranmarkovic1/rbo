"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { UserPlus, Search, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { User } from "@/types"
import { getUsers, createUser, deleteUser, updateUser } from "@/lib/users-service"

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [isEditUserOpen, setIsEditUserOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [newUser, setNewUser] = useState({
    id_card_number: "",
    name: "",
    rank: "ПРИПРАВНИК ОФИЦИРА",
    email: "",
    is_admin: false,
  })
  const [idCardError, setIdCardError] = useState("")
  const { toast } = useToast()

  // Чинови
  const ranks = [
    "ПРИПРАВНИК ОФИЦИРА",
    "ПРИПРАВНИК ТЕРЕНСКОГ ОФИЦИРА",
    "ОПЕРАТИВНИ НАДЗОРНИК",
    "ТЕРЕНСКИ ОПЕРАТИВНИ СЛУЖБЕНИК",
    "ВИШИ ТЕРЕНСКИ ОПЕРАТИВНИ СЛУЖБЕНИК",
    "ПРВИ ТЕРЕНСКИ ОПЕРАТИВНИ СЛУЖБЕНИК",
    "КОМАНДАНТ ОДЕЉЕЊА",
    "КОМАНДАНТ ТЕРЕНСКОГ ОДЕЉЕЊА",
    "ОПЕРАТИВНИ КОМАНДАНТ",
    "ЗАМЕНИК ОПЕРАТИВНОГ КОМАНДАНТА",
    "ВИСОКИ ОПЕРАТИВНИ КОМАНДАНТ",
    "ИЗВРШНИ НАЧЕЛНИК ОДЕЉЕЊА",
    "НАЧЕЛНИК ОДЕЉЕНСКОГ САВЕТА",
    "ИЗВРШНИ НАЧЕЛНИК РЕСОРА",
  ]

  // Учитавање корисника
  useEffect(() => {
    const fetchUsers = async () => {
      const usersData = await getUsers()
      setUsers(usersData)
    }

    fetchUsers()
  }, [])

  // Филтрирање корисника
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.id_card_number && user.id_card_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
      user.rank.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Провера броја легитимације при уносу
  const handleIdCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const idCardNumber = e.target.value
    setNewUser({ ...newUser, id_card_number: idCardNumber })

    // Ресетујемо грешку када корисник почне да куца
    if (idCardError) {
      setIdCardError("")
    }
  }

  // Додавање новог корисника
  const handleAddUser = async () => {
    // Валидација
    if (!newUser.id_card_number || !newUser.name || !newUser.email) {
      toast({
        title: "Грешка",
        description: "Молимо попуните сва обавезна поља",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const result = await createUser({
        id_card_number: newUser.id_card_number,
        name: newUser.name,
        rank: newUser.rank,
        email: newUser.email,
        is_admin: newUser.is_admin,
      })

      if (result.success) {
        setUsers([...users, result.user])
        setIsAddUserOpen(false)

        // Ресетовање forme
        setNewUser({
          id_card_number: "",
          name: "",
          rank: "ПРИПРАВНИК ОФИЦИРА",
          email: "",
          is_admin: false,
        })
        setIdCardError("")

        toast({
          title: "Успешно",
          description: `Корисник ${newUser.name} је успешно додат`,
        })
      } else {
        // Проверавамо да ли је грешка везана за број легитимације
        if (result.message.includes("легитимације") || result.message.includes("id_card_number")) {
          setIdCardError(result.message)
        } else {
          toast({
            title: "Грешка",
            description: result.message,
            variant: "destructive",
          })
        }
      }
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при додавању корисника",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Брисање корисника
  const handleDeleteUser = async (id: string) => {
    try {
      const result = await deleteUser(id)

      if (result.success) {
        setUsers(users.filter((user) => user.id !== id))

        toast({
          title: "Успешно",
          description: "Корисник је успешно обрисан",
        })
      } else {
        toast({
          title: "Грешка",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при брисању корисника",
        variant: "destructive",
      })
    }
  }

  // Ажурирање корисника
  const handleEditUser = async () => {
    if (!editingUser) return

    // Валидација
    if (!editingUser.id_card_number || !editingUser.name || !editingUser.email) {
      toast({
        title: "Грешка",
        description: "Молимо попуните сва обавезна поља",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const result = await updateUser(editingUser.id, {
        id_card_number: editingUser.id_card_number,
        name: editingUser.name,
        rank: editingUser.rank,
        email: editingUser.email,
        is_admin: editingUser.is_admin,
      })

      if (result.success && result.user) {
        setUsers(users.map((u) => (u.id === editingUser.id ? result.user : u)))
        setIsEditUserOpen(false)
        setEditingUser(null)

        toast({
          title: "Успешно",
          description: `Корисник ${editingUser.name} је успешно ажуриран`,
        })
      } else {
        toast({
          title: "Грешка",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при ажурирању корисника",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Отварање дијалога за измјену корисника
  const handleOpenEditDialog = (user: User) => {
    setEditingUser(user)
    setIsEditUserOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-100">Управљање корисницима</h1>
          <p className="text-gray-400">Додајте, уредите или обришите кориснике система</p>
        </div>
        <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Додај корисника
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Додај новог корисника</DialogTitle>
              <DialogDescription>Унесите податке за новог корисника система</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="id_card_number">Број легитимације</Label>
                <Input
                  id="id_card_number"
                  value={newUser.id_card_number}
                  onChange={handleIdCardChange}
                  placeholder="нпр. 2024-123"
                  className={idCardError ? "border-red-500" : ""}
                />
                {idCardError && <p className="text-sm text-red-500">{idCardError}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Име и презиме</Label>
                <Input
                  id="name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="Име Презиме"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Е-пошта</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="ime.prezime@rbo.gov"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rank">Чин</Label>
                <Select value={newUser.rank} onValueChange={(value) => setNewUser({ ...newUser, rank: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Изаберите чин" />
                  </SelectTrigger>
                  <SelectContent>
                    {ranks.map((rank) => (
                      <SelectItem key={rank} value={rank}>
                        {rank}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_admin"
                  checked={newUser.is_admin}
                  onChange={(e) => setNewUser({ ...newUser, is_admin: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="is_admin">Администраторска права</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddUserOpen(false)} disabled={isLoading}>
                Откажи
              </Button>
              <Button onClick={handleAddUser} disabled={isLoading}>
                {isLoading ? "Сачекајте..." : "Сачувај"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-[#0f172a] border-white/[0.08]">
        <CardHeader>
          <CardTitle className="text-gray-100">Корисници система</CardTitle>
          <CardDescription className="text-gray-400">Укупно корисника: {users.length}</CardDescription>
          <div className="flex w-full max-w-sm items-center space-x-2 mt-2">
            <Input
              placeholder="Претражи кориснике..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
            <Button type="submit" size="icon" variant="ghost">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Број легитимације</TableHead>
                <TableHead>Име и презиме</TableHead>
                <TableHead>Чин</TableHead>
                <TableHead>Е-пошта</TableHead>
                <TableHead>Администратор</TableHead>
                <TableHead className="text-right">Акције</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.id_card_number || "-"}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.rank}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.is_admin ? "Да" : "Не"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEditDialog(user)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Дијалог за измјену корисника */}
      <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
        <DialogContent className="sm:max-w-[500px] bg-[#0f172a] border-white/[0.08]">
          <DialogHeader>
            <DialogTitle className="text-gray-100">Измени корисника</DialogTitle>
            <DialogDescription className="text-gray-400">Измените податке корисника</DialogDescription>
          </DialogHeader>
          {editingUser && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit_id_card_number" className="text-gray-300">
                  Број легитимације
                </Label>
                <Input
                  id="edit_id_card_number"
                  value={editingUser.id_card_number || ""}
                  onChange={(e) => setEditingUser({ ...editingUser, id_card_number: e.target.value })}
                  placeholder="нпр. 2024-123"
                  className="bg-[#020617] border-white/[0.08] text-gray-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_name" className="text-gray-300">
                  Име и презиме
                </Label>
                <Input
                  id="edit_name"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  placeholder="Име Презиме"
                  className="bg-[#020617] border-white/[0.08] text-gray-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_email" className="text-gray-300">
                  Е-пошта
                </Label>
                <Input
                  id="edit_email"
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  placeholder="ime.prezime@rbo.gov"
                  className="bg-[#020617] border-white/[0.08] text-gray-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_rank" className="text-gray-300">
                  Чин
                </Label>
                <Select
                  value={editingUser.rank}
                  onValueChange={(value) => setEditingUser({ ...editingUser, rank: value })}
                >
                  <SelectTrigger className="bg-[#020617] border-white/[0.08] text-gray-100">
                    <SelectValue placeholder="Изаберите чин" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0f172a] border-white/[0.08]">
                    {ranks.map((rank) => (
                      <SelectItem key={rank} value={rank}>
                        {rank}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="edit_is_admin"
                  checked={editingUser.is_admin}
                  onChange={(e) => setEditingUser({ ...editingUser, is_admin: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="edit_is_admin" className="text-gray-300">
                  Администраторска права
                </Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditUserOpen(false)}
              disabled={isLoading}
              className="border-white/[0.08] text-gray-300"
            >
              Откажи
            </Button>
            <Button onClick={handleEditUser} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
              {isLoading ? "Сачекајте..." : "Сачувај"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
