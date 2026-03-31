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
import Footer from "../components/Footer";

const brandColor = "#2C7A7B";
const lightBg = "#F4F9F9";

export default function Home() {
    const isMobile = useBreakpointValue({ base: true, md: false });

    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    const isLoggedIn = token && storedUser;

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
                    <Image src="/sarthi-logo-new.jpeg" alt="Sarthi Logo" width={"50px"}></Image>
                    <Heading size="md" color={brandColor}>
                        Sarthi
                    </Heading>
                </HStack>

                <HStack spacing={4}>
                    {isLoggedIn ? (
                        <Button
                            as={Link}
                            to="/dashboard"
                            bg={brandColor}
                            color="white"
                            borderRadius="full"
                            _hover={{ bg: "#256D6E" }}
                        >
                            Go to Dashboard
                        </Button>
                    ) : (
                        <>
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
                        </>
                    )}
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
                                title="Relationship Guidance"
                                text="Guidance for couples at every stage of life."
                            />
                        </SimpleGrid>
                    </VStack>
                </Container>
            </Box>

            {/* ================= FOUNDER ================= */}
            <Box bg={lightBg} py={20}>
                <Container maxW="5xl">
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={10} alignItems="center">

                        <Avatar
                            size="2xl"
                            name="Pareshkumar Vatvecha"
                            src="person-images/paresh-image.jpeg"
                        />

                        <VStack align="start" spacing={4}>
                            <Heading size="lg">Founder</Heading>
                            <VStack gap={0} align="start">
                                <Heading size="lg" color={brandColor}>
                                    Adv. Pareshkumar Vatvecha
                                </Heading>
                                <Text mt={0} fontSize={"md"} color={brandColor}>Relationship Counselor</Text>
                            </VStack>
                            <Text fontSize="lg" color="gray.600">
                                With a deep understanding of human emotions and years of dedicated experience in relationship counselling, Adv. Pareshkumar Vatvecha has guided countless individuals and couples toward clarity, healing, and emotional balance. His approach blends legal insight, psychological understanding, and compassionate listening - creating a rare combination of structure and empathy.
                            </Text>

                            <Text color="gray.500">
                                He believes that every relationship deserves a second chance when guided with wisdom and honesty. Through Sarthi, his mission is to provide a confidential, respectful, and solution-oriented space where individuals feel heard, understood, and empowered to rebuild trust and harmony in their lives.
                            </Text>
                        </VStack>
                    </SimpleGrid>
                </Container>
            </Box>

            {/* ================= OWNER ================= */}
            <Box bg={lightBg} py={20}>
                <Container maxW="5xl">
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={10} alignItems="center">

                        <Avatar
                            size="2xl"
                            name="Vaishali Vatvecha"
                            src="person-images/vaishali-image.jpeg"
                        />

                        <VStack align="start" spacing={4}>
                            <Heading size="lg">Owner</Heading>
                            <VStack gap={0} align="start">
                                <Heading size="lg" color={brandColor}>
                                    Vaishali Vatvecha
                                </Heading>
                            </VStack>
                            <Text fontSize="lg" color="gray.600">
                                Vaishali Vatvecha brings warmth, vision, and nurturing leadership to Sarthi. With a natural ability to connect with people on an emotional level, she ensures that every individual who approaches the platform feels welcomed, valued, and supported throughout their journey.
                            </Text>

                            <Text color="gray.500">
                                Her dedication lies in creating a safe and compassionate environment where healing begins with understanding. She strongly believes that guidance must be delivered not just with expertise, but with empathy - and her presence ensures that Sarthi remains a place of comfort, trust, and emotional strength.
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

            {/* Footer */}
            <Footer />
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