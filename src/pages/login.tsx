import { Button, Flex, Image, VStack } from "@chakra-ui/react";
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
      bg="red.500"
      align={"center"}
      justifyContent={"center"}
      padding={"20px 20px"}
    >
      <VStack>
        <Image
          src={Images.NorteLogo.src}
          alt="logo"
          borderRadius="50px"
          w={"250px"}
          // FlexSize="150px"
        />
        <form onSubmit={onSubmit}>
          <Stack gap="4" align="flex-start" maxW="sm">
            <Field.Root invalid={!!errors.firstName}>
              <Field.Label>Usuário</Field.Label>
              <Input {...register("firstName")} />
              <Field.ErrorText>{errors.firstName?.message}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errors.lastName}>
              <Field.Label>Senha</Field.Label>
              <Input {...register("lastName")} />
              <Field.ErrorText>{errors.lastName?.message}</Field.ErrorText>
            </Field.Root>

            <Button type="submit">Submit</Button>
          </Stack>
        </form>
      </VStack>
    </Flex>
  );
}
