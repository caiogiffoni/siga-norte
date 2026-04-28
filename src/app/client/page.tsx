'use client'

import { Box, Button, Card, Container, Flex, IconButton, Image, SimpleGrid, Text } from "@chakra-ui/react";
import { useState } from 'react';
import { LuArrowDown, LuArrowUp } from "react-icons/lu";
import { FaTicketAlt, FaReceipt, FaMapMarkedAlt } from "react-icons/fa";
import Images from "../../assets/images";

const documents = [
  { id: 'bilhete', label: 'Bilhete', Icon: FaTicketAlt, color: "#60a5fa", src: Images.FlightTicket.src },
  { id: 'recibo', label: 'Recibo', Icon: FaReceipt, color: "#a78bfa", src: Images.Receipt.src },
  { id: 'plano', label: 'Plano de Viagem', Icon: FaMapMarkedAlt, color: "#34d399", src: Images.Travel.src },
];

const PDF_URL = "https://s2.q4cdn.com/175719177/files/doc_presentations/Placeholder-PDF.pdf";

export default function Client() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => setOpenId(prev => prev === id ? null : id);

  return (
    <Box
      minH="100vh"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0f172a 100%)" }}
    >
      <Flex
        px="6"
        py="3"
        align="center"
        justify="space-between"
        style={{
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Image
          src={Images.NorteLogo.src}
          boxSize="40px"
          borderRadius="full"
          alt="Siga Norte"
          style={{ filter: "brightness(1.2)" }}
        />
        <Text color="white" fontWeight="700" fontSize="lg" letterSpacing="-0.3px">
          Siga Norte
        </Text>
        <Button
          size="sm"
          borderRadius="10px"
          style={{
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "white",
          }}
          _hover={{ background: "rgba(255,255,255,0.18)" }}
        >
          Login
        </Button>
      </Flex>

      <Container maxW="900px" py="10" px="6">
        <Text color="white" fontSize="xl" fontWeight="600" mb="6">
          Meus Documentos
        </Text>
        <SimpleGrid columns={2} gap="5">
          {documents.map(({ id, label, Icon, color }) => (
            <Card.Root
              key={id}
              style={{
                background: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(14px)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "18px",
              }}
              transition="all 0.2s ease"
              _hover={{ borderColor: "rgba(255,255,255,0.2)" }}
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
                      style={{ background: color + "22" }}
                    >
                      <Icon size={20} color={color} />
                    </Flex>
                    <Text color="white" fontWeight="600" fontSize="md">
                      {label}
                    </Text>
                  </Flex>
                  <IconButton
                    onClick={() => toggle(id)}
                    borderRadius="full"
                    size="xs"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      color: "white",
                    }}
                    _hover={{ background: "rgba(255,255,255,0.2)" }}
                    aria-label={openId === id ? "Fechar" : "Abrir"}
                  >
                    {openId === id ? <LuArrowUp /> : <LuArrowDown />}
                  </IconButton>
                </Flex>
              </Card.Body>
              {openId === id && (
                <Card.Footer pt="0" pb="4" px="4">
                  <Box
                    w="100%"
                    borderRadius="12px"
                    overflow="hidden"
                    style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                  >
                    <object
                      data={PDF_URL}
                      type="application/pdf"
                      width="100%"
                      height="400px"
                    >
                      <Text color="whiteAlpha.600" fontSize="sm" p="4">
                        <a href={PDF_URL} style={{ color: "#60a5fa" }}>
                          Abrir PDF
                        </a>
                      </Text>
                    </object>
                  </Box>
                </Card.Footer>
              )}
            </Card.Root>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
}
