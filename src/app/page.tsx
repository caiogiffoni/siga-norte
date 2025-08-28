import { Avatar, Button, Card, Flex, Image, VStack } from "@chakra-ui/react";
import Images from "../assets/images";
import { Grey_Qo } from "next/font/google";

export default function Home() {
  const hardcoded = ["Passagem Aérea", "Hotel", "Carro"];
  return (
    <Flex
      w="100vw"
      h="100%"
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
          w={"250px"}
          // FlexSize="150px"
        />
        {hardcoded.map((item) => (
          <Card.Root width="320px" key={item} bg="gray.200">
            <Card.Body gap="2">
              <Avatar.Root size="lg" shape="rounded">
                <Avatar.Image src="https://picsum.photos/200/300" />
                <Avatar.Fallback name="Nue Camp" />
              </Avatar.Root>
              <Card.Title mb="2" color="gray.900">
                {item}
              </Card.Title>
              <Card.Description color="gray.900">
                This is the card body. Lorem ipsum dolor sit amet, consectetur
                adipiscing elit.
              </Card.Description>
            </Card.Body>
            <Card.Footer justifyContent="flex-end">
              {/* <Button variant="outline">Ver</Button> */}
              <Button>Ver</Button>
            </Card.Footer>
          </Card.Root>
        ))}
      </VStack>
    </Flex>
  );
}
