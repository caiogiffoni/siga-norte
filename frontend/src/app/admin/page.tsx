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
  SimpleGrid,
  Table,
  Text,
  VStack,
} from '@chakra-ui/react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { FaCar, FaHotel, FaPlane } from 'react-icons/fa'
import { LuArrowLeft, LuTrash2, LuUpload } from 'react-icons/lu'
import Images from '@/assets/images'
import { toaster } from '@/components/ui/toaster'

type Category = 'passagem' | 'hotel' | 'carro'

type UploadedDoc = {
  file: File
  url: string
}

type User = {
  id: string
  name: string
  email: string
  active: boolean
}

const CATEGORIES: { id: Category; label: string; Icon: React.ElementType; color: string }[] = [
  { id: 'passagem', label: 'Passagem Aérea', Icon: FaPlane, color: '#60a5fa' },
  { id: 'hotel', label: 'Hotel', Icon: FaHotel, color: '#a78bfa' },
  { id: 'carro', label: 'Carro', Icon: FaCar, color: '#34d399' },
]

const INITIAL_USERS: User[] = [
  { id: '1', name: 'João Silva', email: 'joao.silva@empresa.com', active: true },
  { id: '2', name: 'Maria Souza', email: 'maria.souza@empresa.com', active: true },
  { id: '3', name: 'Carlos Oliveira', email: 'carlos.oliveira@empresa.com', active: false },
]

const glassCard = {
  background: 'rgba(255,255,255,0.06)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '18px',
}

export default function Admin() {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [docs, setDocs] = useState<Record<string, Partial<Record<Category, UploadedDoc>>>>({})

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) ?? null,
    [users, selectedUserId]
  )

  const toggleUser = (id: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id ? { ...user, active: !user.active } : user
      )
    )

    const user = users.find((u) => u.id === id)
    const nextActive = !user?.active
    toaster.create({
      title: nextActive ? 'Usuário ativado' : 'Usuário desativado',
      description: `${user?.name} foi ${nextActive ? 'ativado' : 'desativado'}.`,
      type: nextActive ? 'success' : 'warning',
    })
  }

  const handleFileChange = (userId: string, category: Category, file: File | undefined) => {
    if (!file) return

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      toaster.create({
        title: 'Arquivo inválido',
        description: 'Apenas arquivos PDF são permitidos.',
        type: 'error',
      })
      return
    }

    setDocs((prev) => {
      const userDocs = prev[userId] ?? {}
      const current = userDocs[category]
      if (current) {
        URL.revokeObjectURL(current.url)
      }

      return {
        ...prev,
        [userId]: {
          ...userDocs,
          [category]: { file, url: URL.createObjectURL(file) },
        },
      }
    })

    toaster.create({
      title: 'PDF carregado',
      description: `${file.name} adicionado em ${CATEGORIES.find((c) => c.id === category)?.label}.`,
      type: 'success',
    })
  }

  const removeDoc = (userId: string, category: Category) => {
    setDocs((prev) => {
      const userDocs = prev[userId]
      if (!userDocs) return prev

      const current = userDocs[category]
      if (current) {
        URL.revokeObjectURL(current.url)
      }

      const rest = Object.fromEntries(
        Object.entries(userDocs).filter(([key]) => key !== category)
      )
      return { ...prev, [userId]: rest }
    })
  }

  useEffect(() => {
    return () => {
      Object.values(docs).forEach((userDocs) => {
        Object.values(userDocs).forEach((doc) => {
          if (doc) URL.revokeObjectURL(doc.url)
        })
      })
    }
  }, [docs])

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
                        background:
                          selectedUserId === user.id ? 'rgba(96,165,250,0.12)' : undefined,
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
                              background: user.active
                                ? 'rgba(239,68,68,0.15)'
                                : 'rgba(34,197,94,0.15)',
                              border: '1px solid rgba(255,255,255,0.1)',
                            }}
                            _hover={{
                              background: user.active
                                ? 'rgba(239,68,68,0.25)'
                                : 'rgba(34,197,94,0.25)',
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
                              background:
                                selectedUserId === user.id
                                  ? 'rgba(96,165,250,0.25)'
                                  : 'rgba(255,255,255,0.08)',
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

          {selectedUser ? (
            <Box>
              <Heading color="white" fontSize="xl" fontWeight="600" mb="4">
                Documentos de {selectedUser.name}
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
                {CATEGORIES.map(({ id, label, Icon, color }) => {
                  const userDocs = docs[selectedUser.id] ?? {}
                  const doc = userDocs[id]
                  const inputId = `file-input-${id}-${selectedUser.id}`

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
                            onChange={(e) =>
                              handleFileChange(selectedUser.id, id, e.target.files?.[0])
                            }
                          />
                          <label htmlFor={inputId} style={{ display: 'block', width: '100%' }}>
                            <Button
                              as="span"
                              w="100%"
                              borderRadius="10px"
                              pointerEvents="none"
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

                        {doc ? (
                          <Box
                            borderRadius="12px"
                            overflow="hidden"
                            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                          >
                            <object
                              data={doc.url}
                              type="application/pdf"
                              width="100%"
                              height="200px"
                            >
                              <Text color="whiteAlpha.600" fontSize="sm" p="3">
                                <a href={doc.url} style={{ color: '#60a5fa' }} target="_blank" rel="noreferrer">
                                  Abrir PDF
                                </a>
                              </Text>
                            </object>
                          </Box>
                        ) : (
                          <Flex
                            h="100px"
                            align="center"
                            justify="center"
                            borderRadius="12px"
                            style={{
                              background: 'rgba(255,255,255,0.03)',
                              border: '1px dashed rgba(255,255,255,0.15)',
                            }}
                          >
                            <Text color="whiteAlpha.500" fontSize="sm">
                              Nenhum PDF enviado
                            </Text>
                          </Flex>
                        )}

                        {doc && (
                          <HStack justify="space-between" align="center">
                            <Text color="whiteAlpha.700" fontSize="xs" truncate>
                              {doc.file.name}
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
                              onClick={() => removeDoc(selectedUser.id, id)}
                            >
                              <LuTrash2 />
                            </IconButton>
                          </HStack>
                        )}
                      </Card.Body>
                    </Card.Root>
                  )
                })}
              </SimpleGrid>
            </Box>
          ) : (
            <Flex
              h="150px"
              align="center"
              justify="center"
              borderRadius="18px"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px dashed rgba(255,255,255,0.15)',
              }}
            >
              <Text color="whiteAlpha.500">Selecione um usuário para gerenciar os documentos.</Text>
            </Flex>
          )}
        </VStack>
      </Container>
    </Box>
  )
}
