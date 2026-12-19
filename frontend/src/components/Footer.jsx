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
    Image,
} from "@chakra-ui/react";
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaWhatsapp } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
    const { t } = useLanguage();
    return (
        <Box bg="#0F172A" color="gray.300" pt={{ base: 12, md: 16 }} pb={{ base: 20, md: 8 }}>
            <Container maxW="7xl" px={{ base: 5, md: 8 }}>
                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={10}>
                    {/* About */}
                    <Stack spacing={4}>
                        <HStack spacing={3}>
                            <Image
                                src="/sarthi-logo-new.jpeg"
                                alt="Sarthi"
                                boxSize="44px"
                                rounded="xl"
                                objectFit="cover"
                            />
                            <Box>
                                <Heading size="md" color="white" fontFamily="'Playfair Display', serif">
                                    {t("brandName")}
                                </Heading>
                                <Text fontSize="xs" color="teal.300">
                                    {t("gujTagline")}
                                </Text>
                            </Box>
                        </HStack>
                        <Text fontSize="sm" color="gray.400" lineHeight="1.7">
                            {t("footerAbout")}
                        </Text>
                    </Stack>

                    {/* Quick Links */}
                    <Stack spacing={3}>
                        <Heading size="sm" color="white" mb={1}>
                            {t("quickLinks")}
                        </Heading>
                        <ChakraLink as={Link} to="/home" fontSize="sm" _hover={{ color: "teal.300" }}>
                            {t("home")}
                        </ChakraLink>
                        <ChakraLink as={Link} to="/blogs" fontSize="sm" _hover={{ color: "teal.300" }}>
                            {t("blogsNav")}
                        </ChakraLink>
                        <ChakraLink as={Link} to="/user/dashboard" fontSize="sm" _hover={{ color: "teal.300" }}>
                            {t("dashboard")}
                        </ChakraLink>
                        <ChakraLink as={Link} to="/user/book-slot" fontSize="sm" _hover={{ color: "teal.300" }}>
                            {t("bookSession")}
                        </ChakraLink>
                        <ChakraLink as={Link} to="/login" fontSize="sm" _hover={{ color: "teal.300" }}>
                            {t("login")}
                        </ChakraLink>
                    </Stack>

                    {/* Contact Info */}
                    <Stack spacing={3.5}>
                        <Heading size="sm" color="white" mb={1}>
                            {t("contactUs")}
                        </Heading>

                        <HStack align="start" spacing={3}>
                            <Icon as={FaMapMarkerAlt} color="teal.300" mt={1} flexShrink={0} />
                            <Text fontSize="sm" color="gray.400">
                                32, Sundarvan Shopping Centre, Mafatlaal Mill Road, near Railway Station, Navsari, Gujarat
                            </Text>
                        </HStack>

                        <HStack spacing={3}>
                            <Icon as={FaPhone} color="teal.300" flexShrink={0} />
                            <ChakraLink href="tel:+919898537396" fontSize="sm" _hover={{ color: "teal.300" }}>
                                +91 98985 37396
                            </ChakraLink>
                        </HStack>

                        <HStack spacing={3}>
                            <Icon as={FaWhatsapp} color="#25D366" flexShrink={0} />
                            <ChakraLink
                                href="https://wa.me/919898537396"
                                isExternal
                                fontSize="sm"
                                _hover={{ color: "#25D366" }}
                            >
                                {t("whatsappDesk")}
                            </ChakraLink>
                        </HStack>

                        <HStack spacing={3}>
                            <Icon as={FaEnvelope} color="teal.300" flexShrink={0} />
                            <ChakraLink
                                href="mailto:sambandhonasangharshnosarthi@gmail.com"
                                fontSize="sm"
                                wordBreak="break-word"
                                _hover={{ color: "teal.300" }}
                            >
                                sambandhonasangharshnosarthi@gmail.com
                            </ChakraLink>
                        </HStack>
                    </Stack>
                </SimpleGrid>

                <Divider my={8} borderColor="gray.800" />

                <Text textAlign="center" fontSize="xs" color="gray.500">
                    © {new Date().getFullYear()} Sambandho na Sangharsh no Sarthi. All rights reserved.
                </Text>
            </Container>
        </Box>
    );
}
