import {
    Box,
    Container,
    SimpleGrid,
    Stack,
    Text,
    Heading,
    HStack,
    Icon,
    Link as ChakraLink,
    Divider,
} from "@chakra-ui/react";
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";

const brandColor = "#2C7A7B";

export default function Footer() {
    return (
        <Box bg="gray.900" color="gray.300" pt={16} pb={8}>
            <Container maxW="7xl">

                {/* Top Section */}
                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={10}>

                    {/* About */}
                    <Stack spacing={4}>
                        <Heading size="md" color="white">Sarthi</Heading>
                        <Text fontSize="sm" color="gray.400">
                            Supporting relationships with care, empathy, and professional guidance.
                            Helping individuals and couples build stronger emotional connections.
                        </Text>
                    </Stack>

                    {/* Quick Links */}
                    <Stack spacing={4}>
                        <Heading size="sm" color="white">Quick Links</Heading>

                        <ChakraLink as={Link} to="/">Home</ChakraLink>
                        <ChakraLink as={Link} to="/user/dashboard">Dashboard</ChakraLink>
                        <ChakraLink as={Link} to="/user/book-slot">Book Slot</ChakraLink>
                    </Stack>

                    {/* Contact Info */}
                    <Stack spacing={4}>
                        <Heading size="sm" color="white">Contact Us</Heading>

                        <HStack>
                            <Icon as={FaMapMarkerAlt} />
                            <Text fontSize="sm">32, Sundarvan Shopping centre, Mafat mill road, nr. Raily station, Navsari Di - Navsari, Gujarat</Text>
                        </HStack>

                        <HStack>
                            <Icon as={FaPhone} />
                            <Text fontSize="sm">+91 98985 37396</Text>
                        </HStack>

                        <HStack>
                            <Icon as={FaEnvelope} />
                            <Text fontSize="sm">sambandhonasangharshnosarthi@gmail.com</Text>
                        </HStack>

                        {/* Social Icons */}
                        {/* <HStack spacing={4} pt={2}>
                            <Icon as={FaFacebook} cursor="pointer" _hover={{ color: "white" }} />
                            <Icon as={FaInstagram} cursor="pointer" _hover={{ color: "white" }} />
                            <Icon as={FaLinkedin} cursor="pointer" _hover={{ color: "white" }} />
                        </HStack> */}
                    </Stack>
                </SimpleGrid>

                {/* Divider */}
                <Divider my={8} borderColor="gray.700" />

                {/* Bottom Section */}
                <Text textAlign="center" fontSize="sm" color="gray.500">
                    © {new Date().getFullYear()} Sarthi. All rights reserved.
                </Text>

            </Container>
        </Box>
    );
}