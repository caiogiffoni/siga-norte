'use client'

import { Box, Button, Flex, Image, Text, VStack } from "@chakra-ui/react";
import Images from "../../assets/images";
import { Field, Input, Stack } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import Link from "next/link";

interface FormValues {
  username: string;
  password: string;
}

const inputStyle = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.15)",
  color: "white",
  borderRadius: "12px",
};

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();

  const onSubmit = handleSubmit((data) => console.log(data));

  return (
    <Flex
      w="100vw"
      h="100vh"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0f172a 100%)" }}
      align="center"
      justifyContent="center"
      px="20px"
    >
      <Box
        w="100%"
        maxW="400px"
        style={{
          background: "rgba(255,255,255,0.07)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "24px",
          padding: "40px 36px",
        }}
      >
        <VStack gap={6}>
          <Image
            src={Images.NorteLogo.src}
            alt="logo"
            w="100px"
            style={{ filter: "brightness(1.3) drop-shadow(0 0 20px rgba(96,165,250,0.4))" }}
          />
          <VStack gap={1}>
            <Text color="white" fontSize="2xl" fontWeight="bold">
              Bem-vindo
            </Text>
            <Text color="whiteAlpha.500" fontSize="sm" textAlign="center">
              Entre com suas credenciais para continuar
            </Text>
          </VStack>

          <form onSubmit={onSubmit} style={{ width: "100%" }}>
            <Stack gap="4" w="100%">
              <Field.Root invalid={!!errors.username}>
                <Field.Label color="whiteAlpha.700" fontSize="sm" fontWeight="500">
                  Usuário
                </Field.Label>
                <Input
                  {...register("username", { required: "Usuário obrigatório" })}
                  placeholder="Digite seu usuário"
                  style={inputStyle}
                  _placeholder={{ color: "whiteAlpha.300" }}
                  _focus={{ borderColor: "rgba(96,165,250,0.6)", boxShadow: "0 0 0 2px rgba(96,165,250,0.15)" }}
                />
                <Field.ErrorText color="red.300" fontSize="xs">
                  {errors.username?.message}
                </Field.ErrorText>
              </Field.Root>

              <Field.Root invalid={!!errors.password}>
                <Field.Label color="whiteAlpha.700" fontSize="sm" fontWeight="500">
                  Senha
                </Field.Label>
                <Input
                  {...register("password", { required: "Senha obrigatória" })}
                  type="password"
                  placeholder="Digite sua senha"
                  style={inputStyle}
                  _placeholder={{ color: "whiteAlpha.300" }}
                  _focus={{ borderColor: "rgba(96,165,250,0.6)", boxShadow: "0 0 0 2px rgba(96,165,250,0.15)" }}
                />
                <Field.ErrorText color="red.300" fontSize="xs">
                  {errors.password?.message}
                </Field.ErrorText>
              </Field.Root>

              <Button
                type="submit"
                w="100%"
                bgColor="green.600"
                color="white"
                borderRadius="12px"
                size="lg"
                fontWeight="600"
                mt="2"
                _hover={{ bgColor: "green.500", transform: "translateY(-1px)", boxShadow: "0 8px 20px rgba(22,163,74,0.35)" }}
                transition="all 0.2s ease"
              >
                Entrar
              </Button>
            </Stack>
          </form>

          <Text color="whiteAlpha.500" fontSize="sm">
            Não tem conta?{" "}
            <Link href="/signup" style={{ color: "#4ade80", fontWeight: "600" }}>
              Cadastre-se
            </Link>
          </Text>
        </VStack>
      </Box>
    </Flex>
  );
}
