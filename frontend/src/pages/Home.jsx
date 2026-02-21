import {
    Box,
    Flex,
    VStack,
    HStack,
    Text,
    Button,
    Heading,
    Image,
    Container,
    SimpleGrid,
    Icon,
    Avatar,
    useBreakpointValue,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { FaHeart, FaUsers, FaHandshake, FaLeaf } from "react-icons/fa";

const brandColor = "#2C7A7B";
const lightBg = "#F4F9F9";

export default function Home() {
    const isMobile = useBreakpointValue({ base: true, md: false });

    return (
        <Box bg={lightBg} minH="100vh">

            {/* ================= NAVBAR ================= */}
            <Flex
                px={{ base: 4, md: 12 }}
                py={4}
                bg="white"
                boxShadow="sm"
                align="center"
                justify="space-between"
                position="sticky"
                top="0"
                zIndex="1000"
            >
                <HStack spacing={2}>
                    <Image src="/sarthi-logo.png" alt="Sarthi Logo" boxSize={8}></Image>
                    <Heading size="md" color={brandColor}>
                        Sarthi
                    </Heading>
                </HStack>

                <HStack spacing={4}>
                    <Button
                        as={Link}
                        to="/login"
                        variant="outline"
                        colorScheme="teal"
                        borderRadius="full"
                    >
                        Login
                    </Button>

                    <Button
                        as={Link}
                        to="/register"
                        bg={brandColor}
                        color="white"
                        _hover={{ bg: "#256D6E" }}
                        borderRadius="full"
                    >
                        Register
                    </Button>
                </HStack>
            </Flex>

            {/* ================= HERO SECTION ================= */}
            <Container maxW="7xl" py={{ base: 16, md: 24 }}>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={12} alignItems="center">

                    {/* Left Content */}
                    <VStack align="start" spacing={6}>
                        <Heading size="2xl" lineHeight="1.2">
                            Strengthening Relationships with
                            <Text as="span" color={brandColor}> Care & Guidance</Text>
                        </Heading>

                        <Text fontSize="lg" color="gray.600">
                            Sarthi is a professional relationship consultancy platform
                            dedicated to helping couples and individuals build stronger,
                            healthier, and more meaningful connections.
                        </Text>

                        <HStack spacing={4}>
                            <Button
                                as={Link}
                                to="/register"
                                size="lg"
                                bg={brandColor}
                                color="white"
                                borderRadius="full"
                                _hover={{ bg: "#256D6E" }}
                            >
                                Get Started
                            </Button>

                            <Button
                                as={Link}
                                to="/login"
                                size="lg"
                                variant="outline"
                                colorScheme="teal"
                                borderRadius="full"
                            >
                                Book Session
                            </Button>
                        </HStack>
                    </VStack>

                    {/* Right Image */}
                    <Box>
                        <Image
                            src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2"
                            alt="Happy Couple"
                            borderRadius="2xl"
                            boxShadow="xl"
                            objectFit="cover"
                            w="100%"
                            h={{ base: "300px", md: "450px" }}
                        />
                    </Box>
                </SimpleGrid>
            </Container>

            {/* ================= PURPOSE SECTION ================= */}
            <Box bg="white" py={20}>
                <Container maxW="6xl">
                    <VStack spacing={12} textAlign="center">
                        <Heading>Our Purpose</Heading>

                        <Text maxW="3xl" fontSize="lg" color="gray.600">
                            At Sarthi, we believe that every relationship deserves clarity,
                            understanding, and guidance. Our goal is to provide emotional
                            support, practical advice, and structured counseling sessions
                            that help individuals grow together rather than apart.
                        </Text>

                        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={10} mt={10}>
                            <Feature
                                icon={FaHeart}
                                title="Emotional Healing"
                                text="Helping couples overcome misunderstandings and emotional gaps."
                            />
                            <Feature
                                icon={FaHandshake}
                                title="Conflict Resolution"
                                text="Structured sessions to resolve conflicts respectfully."
                            />
                            <Feature
                                icon={FaUsers}
                                title="Pre & Post Marriage Guidance"
                                text="Guidance for couples at every stage of life."
                            />
                        </SimpleGrid>
                    </VStack>
                </Container>
            </Box>

            {/* ================= DIRECTOR SECTION ================= */}
            <Box bg={lightBg} py={20}>
                <Container maxW="5xl">
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={10} alignItems="center">

                        <Avatar
                            size="2xl"
                            name="Pareshkumar Vatvecha"
                            src="https://images.unsplash.com/photo-1560250097-0b93528c311a"
                        />

                        <VStack align="start" spacing={4}>
                            <Heading size="lg">Directed By</Heading>
                            <Heading size="xl" color={brandColor}>
                                Pareshkumar Vatvecha
                            </Heading>

                            <Text fontSize="lg" color="gray.600">
                                With years of experience in relationship consultancy and
                                emotional guidance, Pareshkumar Vatvecha has helped numerous
                                individuals and couples rediscover harmony and trust.
                            </Text>

                            <Text color="gray.500">
                                His vision behind Sarthi is to create a safe, supportive,
                                and confidential platform where people can openly discuss
                                their relationship challenges and receive meaningful advice.
                            </Text>
                        </VStack>
                    </SimpleGrid>
                </Container>
            </Box>

            {/* ================= CTA SECTION ================= */}
            <Box bg={brandColor} py={20} color="white" textAlign="center">
                <Container maxW="4xl">
                    <VStack spacing={6}>
                        <Heading>Ready to Transform Your Relationship?</Heading>
                        <Text fontSize="lg" opacity="0.9">
                            Join Sarthi today and take the first step towards a happier,
                            healthier relationship.
                        </Text>

                        <Button
                            as={Link}
                            to="/register"
                            size="lg"
                            bg="white"
                            color={brandColor}
                            borderRadius="full"
                            _hover={{ bg: "gray.100" }}
                        >
                            Register Now
                        </Button>
                    </VStack>
                </Container>
            </Box>

        </Box>
    );
}

/* ================= Feature Component ================= */

const Feature = ({ icon, title, text }) => {
    return (
        <VStack spacing={4}>
            <Box
                bg="teal.50"
                p={4}
                borderRadius="full"
            >
                <Icon as={icon} boxSize={6} color="teal.600" />
            </Box>
            <Heading size="md">{title}</Heading>
            <Text color="gray.600">{text}</Text>
        </VStack>
    );
};