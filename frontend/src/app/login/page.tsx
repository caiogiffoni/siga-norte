'use client'

import { Box, Button, Flex, Image, Text, VStack } from "@chakra-ui/react";
import Images from "@/assets/images";
import { Field, Input, Stack } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch, setToken } from "@/lib/api";
import { toaster } from "@/components/ui/toaster";

interface FormValues {
  email: string;
  password: string;
}

const inputStyle = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.15)",
  color: "white",
  borderRadius: "12px",
};

export default function Login() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const response = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      });
      const { access_token } = await response.json();
      setToken(access_token);

      const meResponse = await apiFetch("/api/auth/me");
      const me = await meResponse.json();

      toaster.create({
        title: "Login realizado",
        description: `Bem-vindo, ${me.name}!`,
        type: "success",
      });

      router.push(me.role === "ADMIN" ? "/admin" : "/client");
    } catch (error) {
      toaster.create({
        title: "Erro no login",
        description: error instanceof Error ? error.message : "Verifique suas credenciais.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  });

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
              <Field.Root invalid={!!errors.email}>
                <Field.Label color="whiteAlpha.700" fontSize="sm" fontWeight="500">
                  E-mail
                </Field.Label>
                <Input
                  {...register("email", { required: "E-mail obrigatório" })}
                  type="email"
                  placeholder="Digite seu e-mail"
                  style={inputStyle}
                  _placeholder={{ color: "whiteAlpha.300" }}
                  _focus={{ borderColor: "rgba(96,165,250,0.6)", boxShadow: "0 0 0 2px rgba(96,165,250,0.15)" }}
                />
                <Field.ErrorText color="red.300" fontSize="xs">
                  {errors.email?.message}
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
                loading={isLoading}
                _hover={{ bgColor: "green.500", transform: "translateY(-1px)", boxShadow: "0 8px 20px rgba(22,163,74,0.35)" }}
                transition="all 0.2s ease"
              >
                Entrar
              </Button>
            </Stack>
          </form>
        </VStack>
      </Box>
    </Flex>
  );
}
