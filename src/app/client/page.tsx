'use client'

import { Avatar, Box, Button, Card, Container, Flex, IconButton, Image, SimpleGrid } from "@chakra-ui/react";
import { useState } from 'react';
import { LuArrowDown } from "react-icons/lu";
import Images from "../../assets/images";



export default function Client() {
  const [elementVisibleId, setElementVisible] = useState(null);

  const toggleVisibility = (id) => {
    setElementVisible(prevId => ( prevId === id ? null : id ));
  };
  return (
    <div>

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

    <SimpleGrid gridAutoColumns="120px" columns={2} gap="40px">
      <Card.Root>
        <Card.Body>
          <Avatar.Root>
            <Avatar.Image src={Images.FlightTicket.src}/>
          </Avatar.Root>
          <Card.Title mt="4">Bilhete</Card.Title>
          <Flex justifyContent="flex-end">
          <IconButton onClick={() => toggleVisibility('item1')} rounded="full" size="xs">
            <LuArrowDown />
          </IconButton>
          </Flex>


        </Card.Body>
        <Card.Footer justifyContent="flex-end">
          {elementVisibleId === 'item1' && (
            <object data="https://s2.q4cdn.com/175719177/files/doc_presentations/Placeholder-PDF.pdf" type="application/pdf" width="100%" height="100%">
              <p>Alternative text - include a link <a href="https://s2.q4cdn.com/175719177/files/doc_presentations/Placeholder-PDF.pdf">to the PDF!</a></p>
            </object>
          )}
        </Card.Footer>
      </Card.Root>
      <Card.Root>
        <Card.Body>
          <Avatar.Root>
            <Avatar.Image aspectRatio={5} src={Images.Receipt.src}/>
          </Avatar.Root>
          <Card.Title mt="4">Recibo</Card.Title>
          <Flex justifyContent="flex-end">
            <IconButton onClick={() => toggleVisibility('item2')} rounded="full" size="xs">
              <LuArrowDown />
            </IconButton>
          </Flex>
        </Card.Body>
        <Card.Footer >
          {elementVisibleId === 'item2' && (
            <object data="https://s2.q4cdn.com/175719177/files/doc_presentations/Placeholder-PDF.pdf" type="application/pdf" width="100%" height="100%">
              <p>Alternative text - include a link <a href="https://s2.q4cdn.com/175719177/files/doc_presentations/Placeholder-PDF.pdf">to the PDF!</a></p>
            </object>
          )}
        </Card.Footer>
      </Card.Root>
      <Card.Root>
        <Card.Body>
          <Avatar.Root>
            <Avatar.Image src={Images.Travel.src}/>
          </Avatar.Root>
        <Card.Title mt="4">Plano de viagem</Card.Title>
        <Flex justifyContent="flex-end">
          <IconButton onClick={() => toggleVisibility('item3')} rounded="full" size="xs">
            <LuArrowDown />
          </IconButton>
        </Flex>
        </Card.Body>
        <Card.Footer justifyContent="flex-end">
          {elementVisibleId == 'item3' && (
            <object data="https://s2.q4cdn.com/175719177/files/doc_presentations/Placeholder-PDF.pdf" type="application/pdf" width="100%" height="100%">
              <p>Alternative text - include a link <a href="https://s2.q4cdn.com/175719177/files/doc_presentations/Placeholder-PDF.pdf">to the PDF!</a></p>
            </object>
          )}
        </Card.Footer>
      </Card.Root>      
    </SimpleGrid>
    </Container>
    <Box background="black" width="100%" padding="8" height="400px" color="white">
    </Box>


    </div>
        
  );
}
