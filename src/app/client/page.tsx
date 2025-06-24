import { Avatar, Box, Button, Card, Container, Flex, IconButton, Image, SimpleGrid } from "@chakra-ui/react";
import { LuArrowDown } from "react-icons/lu";
import Images from "../../assets/images";



export default function Client() {
  return (
    <dir>

    <Box background="red.500" width="100%" padding="2" color="white">
      <Flex gap="8" align="center" justify="space-between">
        <Image
        src={Images.NorteLogo.src}
        boxSize="40px"
        borderRadius="full"
        background="white"
        fit="cover"
        alt="Siga Norte"
        />
        <Button>Login</Button>
      </Flex>
    
    </Box>
    <Container padding="8" maxW="1000px">

    <SimpleGrid columns={2} gap="40px">
      <Card.Root>
        <Card.Body>
          <Avatar.Root>
            <Avatar.Image src={Images.FlightTicket.src}/>
          </Avatar.Root>
        </Card.Body>
        <Card.Title mt="2" ml="4">Bilhete</Card.Title>
        <Card.Footer justifyContent="flex-end">
          <IconButton rounded="full" size="xs">
            <LuArrowDown />
          </IconButton>
        </Card.Footer>
      </Card.Root>
      <Card.Root>
        <Card.Body>
          <Avatar.Root>
            <Avatar.Image aspectRatio={5} src={Images.Receipt.src}/>
          </Avatar.Root>
        </Card.Body>
        <Card.Title mt="2" ml="4">Recibo</Card.Title>
        <Card.Footer justifyContent="flex-end">
          <IconButton rounded="full" size="xs">
            <LuArrowDown />
          </IconButton>
        </Card.Footer>
      </Card.Root>
      <Card.Root>
        <Card.Body>
          <Avatar.Root>
            <Avatar.Image src={Images.Travel.src}/>
          </Avatar.Root>
        </Card.Body>
        <Card.Title mt="2" ml="4">Plano de viagem</Card.Title>
        <Card.Footer justifyContent="flex-end">
          <IconButton rounded="full" size="xs">
            <LuArrowDown />
          </IconButton>
        </Card.Footer>
      </Card.Root>      
    </SimpleGrid>
    </Container>


    </dir>
        
  );
}
