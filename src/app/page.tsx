import { Button, VStack, Flex, Image, Card, Avatar } from "@chakra-ui/react";
import NorteLogo from "../assets/norte-logo.jpeg";

export default function Home() {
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
          src={NorteLogo.src}
          alt="logo"
          borderRadius="50px"
          w={"250px"}
          // FlexSize="150px"
        />
        <Card.Root width="320px">
            <Card.Body gap="2">
              <Avatar.Root size="lg" shape="rounded">
                <Avatar.Image src="https://picsum.photos/200/300" />
                <Avatar.Fallback name="Nue Camp" />
              </Avatar.Root>
              <Card.Title mb="2">Passagem Aérea</Card.Title>
              <Card.Description>
                This is the card body. Lorem ipsum dolor sit amet, consectetur
                adipiscing elit.
              </Card.Description>
            </Card.Body>
            <Card.Footer justifyContent="flex-end">
              <Button variant="outline">View</Button>
              <Button>Join</Button>
            </Card.Footer>
          </Card.Root>
        <Button>Click me</Button>
        <Button>Click me</Button>
      </VStack>
    </Flex>
  );
}
