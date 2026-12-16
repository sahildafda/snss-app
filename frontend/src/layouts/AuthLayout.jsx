import { Box, Flex, Heading, Text, HStack, VStack, Image } from "@chakra-ui/react";
import PageTransition from "../components/PageTransition";
import LanguageSwitcher from "../components/LanguageSwitcher";

const AuthLayout = ({ title, subtitle, children }) => {
    return (
        <Flex minH="100vh" bg="gray.50">

            {/* LEFT SIDE (DESKTOP ONLY) */}
            <Flex
                flex="1"
                bgGradient="linear(to-br, teal.400, teal.600)"
                color="white"
                px={16}
                py={12}
                direction="column"
                justify="center"
                display={{ base: "none", md: "flex" }}
            >
                {/* Tagline Row */}
                <HStack spacing={8} mb={4} align="center">
                    <Image src="/sarthi-logo-new.jpeg" width={"170px"} borderRadius={"md"} />
                    <VStack align="end" spacing={0}>
                        <Text
                            fontSize="md"
                            fontFamily="Poppins"
                            letterSpacing="wide"
                            opacity={0.85}
                        >
                            Sambandho na Sangharsh no
                        </Text>

                        <Heading
                            fontSize="90px"
                            lineHeight="1"
                            fontFamily="'Playfair Display', serif"
                            mb={3}
                        >
                            Sarthi
                        </Heading>
                    </VStack>
                </HStack>

                <Text
                    fontSize="xl"
                    fontFamily="Poppins"
                    opacity={0.9}
                    mb={6}
                >
                    સંબંધોમાં સમજૂતી, સંવાદ અને સહારો
                </Text>

                <Text
                    fontSize="md"
                    maxW="420px"
                    fontFamily="Poppins"
                    opacity={0.85}
                >
                    A trusted companion for relationship guidance and emotional well-being.
                </Text>
            </Flex>

            {/* RIGHT SIDE */}
            <Flex
                flex="1"
                align="stretch"
                justify="center"
                px={{ base: 0, md: 10 }}
            >
                <Box
                    w="100%"
                    maxW="640px"
                    bg="white"
                    minH="100vh"
                    borderRadius={{ base: "0", md: "2xl" }}
                    overflow="hidden"
                >

                    {/* ✅ MOBILE HEADER */}
                    <Box
                        display={{ base: "block", md: "none" }}
                        bgGradient="linear(to-br, teal.400, teal.600)"
                        color="white"
                        px={12}
                        py={10}
                    >
                        <HStack spacing={5} align="center">
                            <Image src="/sarthi-logo-new.jpeg" borderRadius={"md"} width={"120px"} />

                            <VStack align="start" spacing={0}>
                                <Text
                                    fontSize="9px"
                                    fontFamily="Poppins"
                                    letterSpacing="wide"
                                    opacity={0.9}
                                >
                                    Sambandho na Sangharsh no
                                </Text>

                                <Heading
                                    fontSize="50px"
                                    lineHeight="1"
                                    fontFamily="'Playfair Display', serif"
                                >
                                    Sarthi
                                </Heading>
                            </VStack>
                        </HStack>
                    </Box>

                    {/* FORM CONTENT WRAPPER */}
                    <Box px={{ base: 5, md: 6 }} py={{ base: 6, md: 10 }}>
                        <Flex justify="flex-end" mb={2}>
                            <LanguageSwitcher size="xs" />
                        </Flex>

                        <Heading size="lg" mb={2}>
                            {title}
                        </Heading>

                        <Text color="gray.500" mb={6}>
                            {subtitle}
                        </Text>

                        <PageTransition>
                            {children}
                        </PageTransition>

                    </Box>

                </Box>
            </Flex>
        </Flex>
    );
};

export default AuthLayout;