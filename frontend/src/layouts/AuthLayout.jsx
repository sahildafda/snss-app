import { Box, Flex, Heading, Text, HStack, Icon, VStack, Image } from "@chakra-ui/react";
import { FiHeart } from "react-icons/fi";
import PageTransition from "../components/PageTransition";

const AuthLayout = ({ title, subtitle, children }) => {
    return (
        <Flex minH="100vh">
            {/* LEFT SIDE */}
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
                    <Image src="/sarthi-logo.png" width={"8vw"} />
                    <VStack align="end" spacing={0}>
                        <Text
                            fontSize="md"
                            fontFamily="Poppins"
                            letterSpacing="wide"
                            opacity={0.85}
                        >
                            Sambandho na Sangharsh no
                        </Text>

                        {/* Brand Name */}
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

                {/* Gujarati Emotional Line */}
                <Text
                    fontSize="xl"
                    fontFamily="Poppins"
                    opacity={0.9}
                    mb={6}
                >
                    સંબંધોમાં સમજૂતી, સંવાદ અને સહારો
                </Text>

                {/* Description */}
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
            <Flex flex="1" align="center" justify="flex-start" px={{ base: 4, md: 10 }} bg="gray.50">
                <Box
                    w="100%"
                    maxW="640px"
                    bg="white"
                    px={6}
                    py={12}
                    borderRadius="2xl"
                    height={"100%"}
                >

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
            </Flex>
        </Flex>
    );
};

export default AuthLayout;