'use client'

import { Box, Button, Card, Container, Flex, IconButton, Image, SimpleGrid, Text } from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import { LuArrowDown, LuArrowUp } from 'react-icons/lu'
import { useRouter } from 'next/navigation'
import Images from '@/assets/images'
import { apiFetch, getToken, removeToken } from '@/lib/api'
import { toaster } from '@/components/ui/toaster'

type User = {
  id: string
  name: string
  email: string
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

const LABEL_ICONS: Record<string, { emoji: string; color: string }> = {
  'Passagem Aérea': { emoji: '✈️', color: '#60a5fa' },
  Hotel: { emoji: '🏨', color: '#a78bfa' },
  Carro: { emoji: '🚗', color: '#34d399' },
}

export default function Client() {
  const router = useRouter()
  const [documents, setDocuments] = useState<Document[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const [pdfUrls, setPdfUrls] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login')
      return
    }

    const load = async () => {
      try {
        const res = await apiFetch('/api/documents')
        setDocuments(await res.json())
      } catch (error) {
        toaster.create({
          title: 'Erro ao carregar documentos',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          type: 'error',
        })
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [router])

  const toggle = async (id: string) => {
    if (openId === id) {
      setOpenId(null)
      return
    }

    setOpenId(id)

    if (!pdfUrls[id]) {
      try {
        const res = await apiFetch(`/api/documents/${id}/download`)
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        setPdfUrls((prev) => ({ ...prev, [id]: url }))
      } catch (error) {
        toaster.create({
          title: 'Erro ao carregar PDF',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          type: 'error',
        })
      }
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
        <Image
          src={Images.NorteLogo.src}
          boxSize="40px"
          borderRadius="full"
          alt="Siga Norte"
          style={{ filter: 'brightness(1.2)' }}
        />
        <Text color="white" fontWeight="700" fontSize="lg" letterSpacing="-0.3px">
          Siga Norte
        </Text>
        <Button
          size="sm"
          borderRadius="10px"
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.15)',
            color: 'white',
          }}
          _hover={{ background: 'rgba(255,255,255,0.18)' }}
          onClick={logout}
        >
          Sair
        </Button>
      </Flex>

      <Container maxW="900px" py="10" px="6">
        <Text color="white" fontSize="xl" fontWeight="600" mb="6">
          Meus Documentos
        </Text>

        {isLoading ? (
          <Text color="whiteAlpha.600">Carregando...</Text>
        ) : documents.length === 0 ? (
          <Flex
            h="120px"
            align="center"
            justify="center"
            borderRadius="18px"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.15)' }}
          >
            <Text color="whiteAlpha.500">Nenhum documento disponível ainda.</Text>
          </Flex>
        ) : (
          <SimpleGrid columns={2} gap="5">
            {documents.map((doc) => {
              const style = LABEL_ICONS[doc.label] || { emoji: '📄', color: '#94a3b8' }
              const isOpen = openId === doc.id

              return (
                <Card.Root
                  key={doc.id}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(14px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '18px',
                  }}
                  transition="all 0.2s ease"
                  _hover={{ borderColor: 'rgba(255,255,255,0.2)' }}
                >
                  <Card.Body gap="3" pb="2">
                    <Flex align="center" justify="space-between">
                      <Flex align="center" gap="3">
                        <Flex
                          w="42px"
                          h="42px"
                          borderRadius="12px"
                          align="center"
                          justify="center"
                          style={{ background: style.color + '22' }}
                        >
                          <Text fontSize="lg">{style.emoji}</Text>
                        </Flex>
                        <Text color="white" fontWeight="600" fontSize="md">
                          {doc.label}
                        </Text>
                      </Flex>
                      <IconButton
                        onClick={() => toggle(doc.id)}
                        borderRadius="full"
                        size="xs"
                        style={{
                          background: 'rgba(255,255,255,0.1)',
                          border: '1px solid rgba(255,255,255,0.15)',
                          color: 'white',
                        }}
                        _hover={{ background: 'rgba(255,255,255,0.2)' }}
                        aria-label={isOpen ? 'Fechar' : 'Abrir'}
                      >
                        {isOpen ? <LuArrowUp /> : <LuArrowDown />}
                      </IconButton>
                    </Flex>
                  </Card.Body>
                  {isOpen && (
                    <Card.Footer pt="0" pb="4" px="4">
                      <Box
                        w="100%"
                        borderRadius="12px"
                        overflow="hidden"
                        style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                      >
                        {pdfUrls[doc.id] ? (
                          <object
                            data={pdfUrls[doc.id]}
                            type="application/pdf"
                            width="100%"
                            height="400px"
                          >
                            <Text color="whiteAlpha.600" fontSize="sm" p="4">
                              <a href={pdfUrls[doc.id]} style={{ color: '#60a5fa' }} target="_blank" rel="noreferrer">
                                Abrir PDF
                              </a>
                            </Text>
                          </object>
                        ) : (
                          <Flex h="200px" align="center" justify="center">
                            <Text color="whiteAlpha.500" fontSize="sm">
                              Carregando PDF...
                            </Text>
                          </Flex>
                        )}
                      </Box>
                    </Card.Footer>
                  )}
                </Card.Root>
              )
            })}
          </SimpleGrid>
        )}
      </Container>
    </Box>
  )
}
