'use client'

import {
  Avatar,
  Box,
  Button,
  Card,
  Flex,
  HStack,
  Image,
  Menu,
  Text,
  VStack,
} from "@chakra-ui/react";
import Images from "../assets/images";
import { FaPlane, FaHotel, FaCar } from "react-icons/fa";
import { IconType } from "react-icons";
import { LuChevronDown, LuLogOut } from "react-icons/lu";
import { useRouter } from "next/navigation";

interface Service {
  name: string;
  Icon: IconType;
  color: string;
  description: string;
}

const services: Service[] = [
  {
    name: "Passagem Aérea",
    Icon: FaPlane,
    color: "#60a5fa",
    description: "Gerencie suas passagens aéreas corporativas com facilidade",
  },
  {
    name: "Hotel",
    Icon: FaHotel,
    color: "#a78bfa",
    description: "Reserve e controle hospedagens para sua equipe",
  },
  {
    name: "Carro",
    Icon: FaCar,
    color: "#34d399",
    description: "Aluguel de veículos para viagens corporativas",
  },
];

const username = "João Silva";

export default function Home() {
  const router = useRouter();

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
          background: "rgba(255,255,255,0.04)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <HStack gap="3">
          <Image
            src={Images.NorteLogo.src}
            alt="logo"
            w="34px"
            style={{ filter: "brightness(1.2)" }}
          />
          <Text color="white" fontWeight="700" fontSize="lg" letterSpacing="-0.3px">
            Siga Norte
          </Text>
        </HStack>

        <Menu.Root>
          <Menu.Trigger asChild>
            <Button
              variant="ghost"
              size="sm"
              color="white"
              _hover={{ background: "rgba(255,255,255,0.08)" }}
              borderRadius="full"
              px="3"
            >
              <HStack gap="2">
                <Avatar.Root size="xs" style={{ background: "rgba(96,165,250,0.3)" }}>
                  <Avatar.Fallback color="white" fontSize="xs" fontWeight="700">
                    {username.charAt(0)}
                  </Avatar.Fallback>
                </Avatar.Root>
                <Text fontSize="sm" fontWeight="500">{username}</Text>
                <LuChevronDown size={13} />
              </HStack>
            </Button>
          </Menu.Trigger>
          <Menu.Content
            style={{
              background: "rgba(10,16,35,0.97)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              minWidth: "160px",
            }}
          >
            <Menu.Item
              value="logout"
              color="red.300"
              _hover={{ background: "rgba(255,255,255,0.06)" }}
              borderRadius="8px"
              onClick={() => router.push("/login")}
              cursor="pointer"
            >
              <HStack gap="2">
                <LuLogOut size={14} />
                <Text fontSize="sm">Sair</Text>
              </HStack>
            </Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </Flex>

      <Flex
        w="100%"
        minH="calc(100vh - 56px)"
        align="center"
        justifyContent="center"
        py="60px"
        px="20px"
      >
        <VStack gap={10} w="100%" maxW="900px">
          <VStack gap={3}>
            <Image
              src={Images.NorteLogo.src}
              alt="logo"
              w="140px"
              style={{
                filter: "brightness(1.3) drop-shadow(0 0 24px rgba(96,165,250,0.45))",
              }}
            />
            <Text color="white" fontSize="3xl" fontWeight="bold" letterSpacing="-0.5px">
              Siga Norte
            </Text>
            <Text color="whiteAlpha.600" fontSize="md" textAlign="center">
              Sistema de Gestão de Viagens Corporativas
            </Text>
          </VStack>

          <HStack gap={6} flexWrap="wrap" justify="center" w="100%">
            {services.map((service) => {
              const { Icon } = service;
              return (
                <Card.Root
                  key={service.name}
                  width="260px"
                  height="300px"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    backdropFilter: "blur(14px)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "20px",
                  }}
                  transition="all 0.25s ease"
                  _hover={{
                    transform: "translateY(-6px)",
                    boxShadow: "0 24px 48px rgba(0,0,0,0.5)",
                    borderColor: "rgba(255,255,255,0.22)",
                  }}
                  cursor="pointer"
                >
                  <Card.Body
                    gap="4"
                    alignItems="center"
                    pt="7"
                    pb="2"
                    flex="1"
                    justifyContent="center"
                  >
                    <Flex
                      w="64px"
                      h="64px"
                      borderRadius="18px"
                      align="center"
                      justify="center"
                      style={{ background: service.color + "22" }}
                    >
                      <Icon size={28} color={service.color} />
                    </Flex>
                    <Card.Title color="white" textAlign="center" fontSize="lg">
                      {service.name}
                    </Card.Title>
                    <Card.Description
                      color="whiteAlpha.600"
                      textAlign="center"
                      fontSize="sm"
                      lineHeight="1.6"
                      px="2"
                    >
                      {service.description}
                    </Card.Description>
                  </Card.Body>
                  <Card.Footer justifyContent="center" pb="6">
                    <Button
                      size="sm"
                      px="6"
                      borderRadius="full"
                      style={{
                        background: service.color,
                        color: "#0f172a",
                        fontWeight: "700",
                      }}
                      _hover={{ opacity: 0.85 }}
                    >
                      Acessar
                    </Button>
                  </Card.Footer>
                </Card.Root>
              );
            })}
          </HStack>
        </VStack>
      </Flex>
    </Box>
  );
}
