import { Button, Center, Flex, Image, VStack } from "@chakra-ui/react";
import Images from "../assets/images";
import { Field, Input, Stack } from "@chakra-ui/react";
import { useForm } from "react-hook-form";

interface FormValues {
  firstName: string;
  lastName: string;
}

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
      bg="gray.100"
      align={"center"}
      justifyContent={"center"}
      padding={"20px 20px"}
    >
      <VStack>
        <Image
          src={Images.NorteLogo.src}
          alt="logo"
          borderRadius="50px"
          w={"300px"}
        />
        <form onSubmit={onSubmit}>
          <Stack gap="4" align="flex-start" maxW="sm">
            <Center fontSize="xl" color="gray.950" w="100%" fontWeight="bold" > 
              Entre no sistema
            </Center>
            <Field.Root invalid={!!errors.firstName}>
              <Field.Label color="gray.950">Usuário</Field.Label>
              <Input {...register("firstName")} />
              <Field.ErrorText>{errors.firstName?.message}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errors.lastName}>
              <Field.Label color="gray.950">Senha</Field.Label>
              <Input {...register("lastName")} />
              <Field.ErrorText>{errors.lastName?.message}</Field.ErrorText>
            </Field.Root>

            <Button type="submit" color="gray.100" bgColor="green.600" w="100%">
              Enviar
            </Button>
          </Stack>
        </form>
      </VStack>
    </Flex>
  );
}
