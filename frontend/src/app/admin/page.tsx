'use client'

import {
  Box,
  Button,
  Card,
  Container,
  Flex,
  Heading,
  HStack,
  IconButton,
  Image,
  Input,
  SimpleGrid,
  Stack,
  Table,
  Text,
  VStack,
} from '@chakra-ui/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { FaCar, FaHotel, FaPlane } from 'react-icons/fa'
import { LuArrowLeft, LuTrash2, LuUpload } from 'react-icons/lu'
import Images from '@/assets/images'
import { apiFetch, getToken, removeToken } from '@/lib/api'
import { toaster } from '@/components/ui/toaster'

type Category = 'passagem' | 'hotel' | 'carro'

type User = {
  id: string
  name: string
  email: string
  role: string
  active: boolean
  created_at: string
}

type Document = {
  id: string
  label: string
  filename: string
  size_bytes: number
  uploaded_at: string
  expires_at: string
  users: User[]
}

const CATEGORIES: { id: Category; label: string; Icon: React.ElementType; color: string }[] = [
  { id: 'passagem', label: 'Passagem Aérea', Icon: FaPlane, color: '#60a5fa' },
  { id: 'hotel', label: 'Hotel', Icon: FaHotel, color: '#a78bfa' },
  { id: 'carro', label: 'Carro', Icon: FaCar, color: '#34d399' },
]

const glassCard = {
  background: 'rgba(255,255,255,0.06)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '18px',
}

export default function Admin() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState<Record<Category, boolean>>({
    passagem: false,
    hotel: false,
    carro: false,
  })
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '' })
  const [isCreatingUser, setIsCreatingUser] = useState(false)

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) ?? null,
    [users, selectedUserId]
  )

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login')
      return
    }

    const load = async () => {
      try {
        const meRes = await apiFetch('/api/auth/me')
        const me = await meRes.json()
        if (me.role !== 'ADMIN') {
          router.replace('/client')
          return
        }

        const [usersRes, docsRes] = await Promise.all([
          apiFetch('/api/admin/users'),
          apiFetch('/api/admin/documents'),
        ])
        setUsers(await usersRes.json())
        setDocuments(await docsRes.json())
      } catch (error) {
        toaster.create({
          title: 'Erro ao carregar dados',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          type: 'error',
        })
      }
    }

    load()
  }, [router])

  const toggleUser = async (id: string) => {
    const user = users.find((u) => u.id === id)
    if (!user) return

    try {
      const res = await apiFetch(`/api/admin/users/${id}/active`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !user.active }),
      })
      const updated = await res.json()
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)))
      toaster.create({
        title: updated.active ? 'Usuário ativado' : 'Usuário desativado',
        description: `${updated.name} foi ${updated.active ? 'ativado' : 'desativado'}.`,
        type: updated.active ? 'success' : 'warning',
      })
    } catch (error) {
      toaster.create({
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Não foi possível atualizar o usuário.',
        type: 'error',
      })
    }
  }

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUser.name || !newUser.email || !newUser.password) return

    setIsCreatingUser(true)
    try {
      const res = await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ ...newUser, role: 'USER' }),
      })
      const user = await res.json()
      setUsers((prev) => [user, ...prev])
      setNewUser({ name: '', email: '', password: '' })
      toaster.create({ title: 'Usuário criado', description: `${user.name} pode fazer login.`, type: 'success' })
    } catch (error) {
      toaster.create({
        title: 'Erro ao criar usuário',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        type: 'error',
      })
    } finally {
      setIsCreatingUser(false)
    }
  }

  const handleFileChange = async (category: Category, file: File | undefined) => {
    if (!file || !selectedUser) return

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      toaster.create({ title: 'Arquivo inválido', description: 'Apenas PDFs são permitidos.', type: 'error' })
      return
    }

    setIsUploading((prev) => ({ ...prev, [category]: true }))
    try {
      const formData = new FormData()
      formData.append('label', CATEGORIES.find((c) => c.id === category)?.label || category)
      formData.append('recipient_ids', selectedUser.id)
      formData.append('file', file)

      await apiFetch('/api/admin/documents', { method: 'POST', body: formData })

      const docsRes = await apiFetch('/api/admin/documents')
      setDocuments(await docsRes.json())

      toaster.create({
        title: 'PDF enviado',
        description: `${file.name} foi enviado para ${selectedUser.name}.`,
        type: 'success',
      })
    } catch (error) {
      toaster.create({
        title: 'Erro no envio',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        type: 'error',
      })
    } finally {
      setIsUploading((prev) => ({ ...prev, [category]: false }))
    }
  }

  const deleteDoc = async (docId: string) => {
    try {
      await apiFetch(`/api/admin/documents/${docId}`, { method: 'DELETE' })
      setDocuments((prev) => prev.filter((d) => d.id !== docId))
      toaster.create({ title: 'Documento removido', type: 'success' })
    } catch (error) {
      toaster.create({
        title: 'Erro ao remover',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        type: 'error',
      })
    }
  }

  const logout = () => {
    removeToken()
    router.replace('/login')
  }

  return (
    <Box minH="100vh" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0f172a 100%)' }}>
      <Flex
        px="6"
        py="3"
        align="center"
        justify="space-between"
        style={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <HStack gap="3">
          <Image src={Images.NorteLogo.src} boxSize="40px" borderRadius="full" alt="Siga Norte" style={{ filter: 'brightness(1.2)' }} />
          <Text color="white" fontWeight="700" fontSize="lg" letterSpacing="-0.3px">
            Siga Norte — Admin
          </Text>
        </HStack>
        <HStack gap="2">
          <Button
            asChild
            size="sm"
            borderRadius="10px"
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }}
            _hover={{ background: 'rgba(255,255,255,0.18)' }}
          >
            <Link href="/">
              <HStack gap="2">
                <LuArrowLeft />
                <Text>Voltar</Text>
              </HStack>
            </Link>
          </Button>
          <Button
            size="sm"
            borderRadius="10px"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(255,255,255,0.1)', color: '#fca5a5' }}
            _hover={{ background: 'rgba(239,68,68,0.25)' }}
            onClick={logout}
          >
            Sair
          </Button>
        </HStack>
      </Flex>

      <Container maxW="1100px" py="10" px="6">
        <VStack gap="8" align="stretch">
          <Box>
            <Heading color="white" fontSize="2xl" fontWeight="600" mb="4">
              Usuários
            </Heading>
            <Box style={glassCard} overflow="hidden">
              <Table.Root size="sm" variant="outline">
                <Table.Header>
                  <Table.Row style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <Table.ColumnHeader color="whiteAlpha.700">Nome</Table.ColumnHeader>
                    <Table.ColumnHeader color="whiteAlpha.700">E-mail</Table.ColumnHeader>
                    <Table.ColumnHeader color="whiteAlpha.700">Status</Table.ColumnHeader>
                    <Table.ColumnHeader color="whiteAlpha.700" textAlign="end">
                      Ações
                    </Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {users.map((user) => (
                    <Table.Row
                      key={user.id}
                      onClick={() => setSelectedUserId(user.id)}
                      cursor="pointer"
                      style={{
                        background: selectedUserId === user.id ? 'rgba(96,165,250,0.12)' : undefined,
                      }}
                      _hover={{ background: 'rgba(255,255,255,0.04)' }}
                    >
                      <Table.Cell color="white">{user.name}</Table.Cell>
                      <Table.Cell color="whiteAlpha.700">{user.email}</Table.Cell>
                      <Table.Cell>
                        <Text color={user.active ? 'green.300' : 'red.300'} fontWeight="500">
                          {user.active ? 'Ativo' : 'Inativo'}
                        </Text>
                      </Table.Cell>
                      <Table.Cell textAlign="end">
                        <HStack gap="2" justify="flex-end">
                          <Button
                            size="xs"
                            borderRadius="8px"
                            color={user.active ? 'red.200' : 'green.200'}
                            style={{
                              background: user.active ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
                              border: '1px solid rgba(255,255,255,0.1)',
                            }}
                            _hover={{
                              background: user.active ? 'rgba(239,68,68,0.25)' : 'rgba(34,197,94,0.25)',
                            }}
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleUser(user.id)
                            }}
                          >
                            {user.active ? 'Desativar' : 'Ativar'}
                          </Button>
                          <Button
                            size="xs"
                            borderRadius="8px"
                            style={{
                              background: selectedUserId === user.id ? 'rgba(96,165,250,0.25)' : 'rgba(255,255,255,0.08)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              color: 'white',
                            }}
                            _hover={{ background: 'rgba(96,165,250,0.35)' }}
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedUserId(user.id)
                            }}
                          >
                            Gerenciar
                          </Button>
                        </HStack>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Box>
          </Box>

          <Box style={glassCard} p="6">
            <Heading color="white" fontSize="lg" fontWeight="600" mb="4">
              Novo usuário
            </Heading>
            <form onSubmit={createUser}>
              <Stack direction={{ base: 'column', md: 'row' }} gap="3" align="flex-end">
                <Input
                  placeholder="Nome"
                  value={newUser.name}
                  onChange={(e) => setNewUser((prev) => ({ ...prev, name: e.target.value }))}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white',
                    borderRadius: '10px',
                  }}
                />
                <Input
                  type="email"
                  placeholder="E-mail"
                  value={newUser.email}
                  onChange={(e) => setNewUser((prev) => ({ ...prev, email: e.target.value }))}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white',
                    borderRadius: '10px',
                  }}
                />
                <Input
                  type="password"
                  placeholder="Senha"
                  value={newUser.password}
                  onChange={(e) => setNewUser((prev) => ({ ...prev, password: e.target.value }))}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white',
                    borderRadius: '10px',
                  }}
                />
                <Button
                  type="submit"
                  borderRadius="10px"
                  style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#86efac' }}
                  _hover={{ background: 'rgba(34,197,94,0.25)' }}
                  loading={isCreatingUser}
                >
                  Criar usuário
                </Button>
              </Stack>
            </form>
          </Box>

          {selectedUser ? (
            <Box>
              <Heading color="white" fontSize="xl" fontWeight="600" mb="4">
                Documentos de {selectedUser.name}
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
                {CATEGORIES.map(({ id, label, Icon, color }) => {
                  const inputId = `file-input-${id}-${selectedUser.id}`
                  const existing = documents.filter(
                    (d) =>
                      d.users.some((u) => u.id === selectedUser.id) && d.label === label
                  )

                  return (
                    <Card.Root key={id} style={glassCard}>
                      <Card.Body gap="4">
                        <Flex align="center" gap="3">
                          <Flex
                            w="42px"
                            h="42px"
                            borderRadius="12px"
                            align="center"
                            justify="center"
                            style={{ background: `${color}22` }}
                          >
                            <Icon size={20} color={color} />
                          </Flex>
                          <Text color="white" fontWeight="600" fontSize="md">
                            {label}
                          </Text>
                        </Flex>

                        <Box>
                          <input
                            id={inputId}
                            type="file"
                            accept="application/pdf"
                            style={{ display: 'none' }}
                            onChange={(e) => handleFileChange(id, e.target.files?.[0])}
                          />
                          <label htmlFor={inputId} style={{ display: 'block', width: '100%' }}>
                            <Button
                              as="span"
                              w="100%"
                              borderRadius="10px"
                              pointerEvents="none"
                              loading={isUploading[id]}
                              style={{
                                background: 'rgba(96,165,250,0.15)',
                                border: '1px solid rgba(96,165,250,0.3)',
                                color: '#93c5fd',
                              }}
                              _hover={{ background: 'rgba(96,165,250,0.25)' }}
                            >
                              <HStack gap="2" justify="center">
                                <LuUpload />
                                <Text>Enviar PDF</Text>
                              </HStack>
                            </Button>
                          </label>
                        </Box>

                        <VStack gap="2" align="stretch">
                          {existing.length === 0 ? (
                            <Text color="whiteAlpha.500" fontSize="sm">
                              Nenhum PDF enviado
                            </Text>
                          ) : (
                            existing.map((doc) => (
                              <HStack
                                key={doc.id}
                                justify="space-between"
                                p="2"
                                borderRadius="10px"
                                style={{ background: 'rgba(255,255,255,0.04)' }}
                              >
                                <Text color="whiteAlpha.800" fontSize="sm" truncate>
                                  {doc.filename}
                                </Text>
                                <IconButton
                                  size="xs"
                                  borderRadius="8px"
                                  aria-label="Remover PDF"
                                  style={{
                                    background: 'rgba(239,68,68,0.15)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: '#fca5a5',
                                  }}
                                  _hover={{ background: 'rgba(239,68,68,0.25)' }}
                                  onClick={() => deleteDoc(doc.id)}
                                >
                                  <LuTrash2 />
                                </IconButton>
                              </HStack>
                            ))
                          )}
                        </VStack>
                      </Card.Body>
                    </Card.Root>
                  )
                })}
              </SimpleGrid>
            </Box>
          ) : (
            <Flex
              h="100px"
              align="center"
              justify="center"
              borderRadius="18px"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.15)' }}
            >
              <Text color="whiteAlpha.500">Selecione um usuário para gerenciar os documentos.</Text>
            </Flex>
          )}
        </VStack>
      </Container>
    </Box>
  )
}
